// Validates data/cruise-lines.json without dependencies.
// Run: node scripts/validate-data.mjs   (exit code 1 on any error)
import { readFileSync } from "node:fs";

const file = new URL("../data/cruise-lines.json", import.meta.url);
const doc = JSON.parse(readFileSync(file, "utf8"));
const errors = [];
const err = (id, msg) => errors.push(`${id}: ${msg}`);

const UNITS = ["days", "months", "years"];
const STATUSES = ["verified", "verified-undated", "verified-partial", "unverified-secondary"];
const SEVERITIES = ["info", "warn", "block"];
const FETCH_MODES = ["curl", "browser", "manual"];
const ANCHORS = Object.keys(doc.meta?.anchors ?? {});
const isIso = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
const isUrl = (s) => typeof s === "string" && /^https:\/\/[^\s]+$/.test(s);

if (doc.schemaVersion !== 1) err("root", "schemaVersion must be 1");
if (!Array.isArray(doc.lines) || doc.lines.length === 0) err("root", "lines[] missing");

const seen = new Set();
for (const line of doc.lines ?? []) {
  const id = line.id ?? "(no id)";
  if (seen.has(id)) err(id, "duplicate id");
  seen.add(id);
  for (const k of ["id", "name", "slug", "verificationStatus", "source", "flags", "rules"]) {
    if (line[k] === undefined) err(id, `missing ${k}`);
  }
  if (!STATUSES.includes(line.verificationStatus)) err(id, `bad verificationStatus ${line.verificationStatus}`);

  const s = line.source ?? {};
  if (!isUrl(s.url)) err(id, "source.url must be an https URL");
  if (!FETCH_MODES.includes(s.fetchMode)) err(id, "source.fetchMode invalid");
  if (!s.versionLabel) err(id, "source.versionLabel required");
  if (s.versionDate !== null && !isIso(s.versionDate)) err(id, "source.versionDate must be YYYY-MM-DD or null");
  if (line.verificationStatus !== "unverified-secondary" && !isIso(s.verifiedAt)) err(id, "source.verifiedAt required (YYYY-MM-DD)");
  if (line.verificationStatus === "unverified-secondary" && !(line.secondarySources?.length)) err(id, "secondary-only entries need secondarySources[]");

  for (const f of line.flags ?? []) {
    if (!f.code || !f.message) err(id, "flag needs code and message");
    if (!f.publicMessage) err(id, `flag ${f.code} needs publicMessage`);
    if (!SEVERITIES.includes(f.severity)) err(id, `flag ${f.code} bad severity`);
    const publicLow = String(f.publicMessage).toLowerCase();
    for (const bad of ["hash", "watcher", "curl", "fetch", "re-verify", "launch"]) {
      if (publicLow.includes(bad)) {
        err(id, `flag ${f.code} publicMessage must not contain '${bad}'`);
      }
    }
  }
  if (line.verificationStatus !== "verified" && !(line.flags ?? []).some((f) => f.severity !== "info")) {
    err(id, "non-'verified' entries must carry at least one warn/block flag explaining why");
  }

  for (const [kind, rule] of Object.entries(line.rules ?? {})) {
    if (rule === null) continue;
    const rid = `${id}.${kind}`;
    for (const part of ["notice", "suit"]) {
      const t = rule[part];
      if (t === null) continue;
      if (!UNITS.includes(t.unit)) err(rid, `${part}.unit invalid`);
      if (!Number.isInteger(t.value) || t.value <= 0) err(rid, `${part}.value must be a positive integer`);
      if (!ANCHORS.includes(t.anchor)) err(rid, `${part}.anchor '${t.anchor}' not in meta.anchors`);
    }
    if (rule.serviceDays !== null && !Number.isInteger(rule.serviceDays)) err(rid, "serviceDays must be integer or null");
    if (!rule.forum?.summary) err(rid, "forum.summary required");
    if (!rule.clauseRef) err(rid, "clauseRef required");
    const hasNumbers = rule.notice || rule.suit;
    if (line.verificationStatus !== "unverified-secondary" && hasNumbers && !rule.quote) {
      err(rid, "rule with deadlines must include the verbatim clause quote");
    }
    if (rule.quote && rule.quote.length < 40) err(rid, "quote suspiciously short");
    for (const field of ["quote", "forumQuote"]) {
      const q = rule[field];
      if (typeof q !== "string" || !q.trim()) continue;
      const trimmed = q.trimEnd();
      const end = trimmed[trimmed.length - 1];
      if (![".", ";", ")"].includes(end)) {
        err(rid, `${field} must end with '.', ';', or ')' (got '${end}')`);
      }
    }
  }
  if (!line.rules?.injury) err(id, "rules.injury is required");
}

if (errors.length) {
  console.error(`✗ ${errors.length} problem(s):\n- ` + errors.join("\n- "));
  process.exit(1);
}
console.log(`✓ ${doc.lines.length} lines valid`);

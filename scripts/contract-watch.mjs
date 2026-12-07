// Weekly contract watcher. Node 20+, no dependencies. Needs `pdftotext` (poppler-utils) for PDFs.
// For each line with source.fetchMode === "curl": fetch -> extract claim-related sentences ("digest")
// -> sha256 -> compare with data/snapshots/hashes.json. Writes data/snapshots/<id>.txt (digest text)
// and a machine-readable report at data/snapshots/report.json plus a markdown body at report.md.
// It NEVER edits data/cruise-lines.json. A human reviews every change.
import { readFileSync, writeFileSync, mkdirSync, existsSync, appendFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = new URL("../", import.meta.url);
const p = (rel) => new URL(rel, ROOT);
const SNAP_DIR = p("data/snapshots/");
const HASHES = p("data/snapshots/hashes.json");
const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36 CruiseDeadlineCheckerWatcher";
const FAIL_ISSUE_AFTER = 2; // consecutive failures before we ask a human to look

mkdirSync(SNAP_DIR, { recursive: true });
const doc = JSON.parse(readFileSync(p("data/cruise-lines.json"), "utf8"));
const hashes = existsSync(HASHES) ? JSON.parse(readFileSync(HASHES, "utf8")) : {};
const today = new Date().toISOString().slice(0, 10);

const KEYWORDS = /(notice|written|suit|lawsuit|litigat|district court|forum|venue|arbitrat|barred|forfeit|within (?:\w+ ){0,2}\(?\d*\)?\s*(?:days?|months?|years?)|served|service of process|jurisdiction)/i;

function htmlToText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi, " ")
    .replace(/<(br|\/p|\/div|\/li|\/h\d|\/tr)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&rsquo;|&lsquo;/g, "'")
    .replace(/\u00a0/g, " ");
}

// Optional: restrict to the contract region of a page that also carries privacy notices, nav, etc.
function sliceWatch(text, watch) {
  if (!watch?.startMarker) return text;
  const flat = text.replace(/\s+/g, " ");
  const i = flat.toLowerCase().indexOf(watch.startMarker.toLowerCase());
  if (i < 0) throw new Error(`watch.startMarker not found: "${watch.startMarker}" (page layout changed?)`);
  const j = watch.endMarker ? flat.toLowerCase().indexOf(watch.endMarker.toLowerCase(), i + 1) : -1;
  return flat.slice(i, j > 0 ? j : undefined);
}

function digest(text) {
  const flat = text.replace(/\s+/g, " ");
  const sentences = flat.split(/(?<=[.;:])\s+(?=[A-Z(0-9])/);
  const kept = sentences.map((s) => s.trim()).filter((s) => s.length > 30 && s.length < 2500 && KEYWORDS.test(s));
  return [...new Set(kept)].join("\n");
}

async function fetchText(url) {
  const res = await fetch(url, { headers: { "user-agent": UA, accept: "text/html,application/pdf,*/*" }, redirect: "follow", signal: AbortSignal.timeout(45000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const ct = res.headers.get("content-type") ?? "";
  const buf = Buffer.from(await res.arrayBuffer());
  if (ct.includes("pdf") || url.toLowerCase().endsWith(".pdf") || buf.subarray(0, 4).toString() === "%PDF") {
    const f = join(tmpdir(), `cw-${Date.now()}-${Math.random().toString(16).slice(2)}.pdf`);
    writeFileSync(f, buf);
    try { return { text: execFileSync("pdftotext", ["-layout", f, "-"], { maxBuffer: 64 * 1024 * 1024 }).toString("utf8"), finalUrl: res.url }; }
    catch { throw new Error("pdftotext failed or missing"); }
  }
  return { text: htmlToText(buf.toString("utf8")), finalUrl: res.url };
}

const report = { runAt: new Date().toISOString(), changed: [], failed: [], unchanged: [], baselined: [], skipped: [] };

for (const line of doc.lines) {
  const id = line.id;
  const src = line.source;
  if (src.fetchMode !== "curl") { report.skipped.push({ id, reason: `fetchMode=${src.fetchMode} (manual or browser check needed)`, url: src.url }); continue; }
  const prev = hashes[id] ?? { hash: null, failures: 0 };
  try {
    const { text, finalUrl } = await fetchText(src.url);
    const d = digest(sliceWatch(text, src.watch));
    if (d.length < 500) throw new Error(`digest too small (${d.length} chars): page may be a bot-check or shell page`);
    const hash = createHash("sha256").update(d).digest("hex");
    const snapFile = new URL(`${id}.txt`, SNAP_DIR);
    const before = existsSync(snapFile) ? readFileSync(snapFile, "utf8") : null;
    if (!prev.hash) {
      report.baselined.push({ id, url: src.url, finalUrl });
    } else if (prev.hash !== hash) {
      report.changed.push({ id, name: line.name, url: src.url, finalUrl, version: src.versionLabel, diff: simpleDiff(before ?? "", d) });
    } else {
      report.unchanged.push(id);
    }
    writeFileSync(snapFile, d + "\n");
    hashes[id] = { hash, checkedAt: today, failures: 0, redirectedTo: finalUrl !== src.url ? finalUrl : undefined };
  } catch (e) {
    const failures = (prev.failures ?? 0) + 1;
    hashes[id] = { ...prev, failures, lastError: String(e.message ?? e), checkedAt: today };
    report.failed.push({ id, url: src.url, error: String(e.message ?? e), failures, notify: failures === FAIL_ISSUE_AFTER });
  }
}

function simpleDiff(a, b) {
  const A = new Set(a.split("\n")), B = new Set(b.split("\n"));
  const removed = [...A].filter((x) => x && !B.has(x));
  const added = [...B].filter((x) => x && !A.has(x));
  const clip = (s) => (s.length > 600 ? s.slice(0, 600) + " [...]" : s);
  return [...removed.map((x) => `- ${clip(x)}`), ...added.map((x) => `+ ${clip(x)}`)].join("\n").slice(0, 20000);
}

writeFileSync(HASHES, JSON.stringify(hashes, null, 2) + "\n");
writeFileSync(new URL("report.json", SNAP_DIR), JSON.stringify(report, null, 2) + "\n");

const md = [];
md.push(`# Contract watch report ${today}`);
if (report.changed.length) {
  md.push(`\n## Changed (${report.changed.length}) - human review required\n`);
  for (const c of report.changed) {
    md.push(`### ${c.name} (${c.id})\nSource: ${c.url}\nCurrent recorded version: ${c.version}\n\nChecklist:\n- [ ] Open the contract and read the notice, suit, service and forum clauses\n- [ ] Update data/cruise-lines.json (quote, numbers, version, verifiedAt) or confirm no rule change\n- [ ] Add an entry to data/changelog.json\n- [ ] Run node scripts/validate-data.mjs and redeploy\n\n\`\`\`diff\n${c.diff}\n\`\`\`\n`);
  }
}
const notify = report.failed.filter((f) => f.notify);
if (notify.length) {
  md.push(`\n## Fetch failures needing a look\n`);
  for (const f of notify) md.push(`- ${f.id}: ${f.error} (${f.failures} runs in a row) ${f.url}`);
}
if (report.skipped.length) {
  md.push(`\n## Manual / browser checks due (not fetched by curl)\n`);
  for (const s of report.skipped) md.push(`- ${s.id}: ${s.reason} ${s.url}`);
}
writeFileSync(new URL("report.md", SNAP_DIR), md.join("\n") + "\n");

const needsIssue = report.changed.length > 0 || notify.length > 0;
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `needs_issue=${needsIssue}\nchanged_count=${report.changed.length}\n`);
console.log(JSON.stringify({ changed: report.changed.map((c) => c.id), failed: report.failed.map((f) => `${f.id}: ${f.error}`), baselined: report.baselined.map((b) => b.id), unchanged: report.unchanged, skipped: report.skipped.map((s) => s.id) }, null, 2));

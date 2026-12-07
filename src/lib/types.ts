export type VerificationStatus =
  | "verified"
  | "verified-undated"
  | "verified-partial"
  | "unverified-secondary";

export type Unit = "days" | "months" | "years";

export type Anchor =
  | "incident"
  | "disembarkation"
  | "cruise-termination"
  | "scheduled-termination"
  | "claim-arose"
  | "cause-arose"
  | "voyage-termination"
  | "cruise-tour-termination";

export type Resolution =
  | "court"
  | "arbitration"
  | "court-or-arbitration"
  | "unknown";

export type Severity = "info" | "warn" | "block";

export type FetchMode = "curl" | "browser" | "manual";

export type Timing = {
  unit: Unit;
  value: number;
  anchor: Anchor;
  delivery?: string;
};

export type Forum = {
  summary: string;
  courts: string[];
  fallback?: string | null;
  conditions?: string | null;
};

export type Flag = {
  code: string;
  severity: Severity;
  /** Internal note for editors / reviewers. Never render to visitors. */
  message: string;
  /** Plain-English warning or note shown on the site. */
  publicMessage: string;
};

export type SourceWatch = {
  startMarker: string;
  endMarker: string;
};

export type Source = {
  title: string;
  url: string;
  pdfUrl?: string | null;
  versionLabel: string;
  versionDate: string | null;
  verifiedAt: string | null;
  fetchMode: FetchMode;
  contentHint?: string;
  watch?: SourceWatch;
};

export type SecondarySource = {
  title: string;
  url: string;
  retrievedAt?: string;
};

export type Rule = {
  scope: string | null;
  notice: Timing | null;
  suit: Timing | null;
  serviceDays: number | null;
  resolution: Resolution;
  forum: Forum;
  clauseRef: string;
  quote: string | null;
  forumClauseRef?: string | null;
  forumQuote?: string | null;
  notes?: string[];
};

export type Line = {
  id: string;
  name: string;
  slug: string;
  carrier: string;
  verificationStatus: VerificationStatus;
  source: Source;
  secondarySources?: SecondarySource[];
  flags: Flag[];
  rules: {
    injury: Rule;
    other: Rule | null;
  };
};

export type CruiseLinesMeta = {
  dataVersion: string;
  lastFullReview: string;
  attorneyReviewed: boolean;
  description?: string;
  federalFloor?: string;
  units: Record<string, string>;
  anchors: Record<string, string>;
  verificationStatusValues: Record<string, string>;
};

export type CruiseLinesData = {
  schemaVersion: 1;
  meta: CruiseLinesMeta;
  lines: Line[];
};

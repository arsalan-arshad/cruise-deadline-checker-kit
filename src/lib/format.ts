import type { Anchor, Line } from "./types";

export function todayLocalIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isIncidentFamilyAnchor(anchor: Anchor): boolean {
  return (
    anchor === "incident" ||
    anchor === "claim-arose" ||
    anchor === "cause-arose"
  );
}

export function primaryAnchorForRule(
  rule: NonNullable<Line["rules"]["injury"]>,
): Anchor | null {
  return rule.notice?.anchor ?? rule.suit?.anchor ?? null;
}

export function dateFieldLabel(anchor: Anchor | null): string {
  if (!anchor || isIncidentFamilyAnchor(anchor)) {
    return "Incident date";
  }
  return "Last day of your cruise";
}

export function claimTypeLabel(claimType: "injury" | "other"): string {
  return claimType === "injury"
    ? "Injury, illness or death"
    : "Something else (lost luggage, refund, service, discrimination, etc.)";
}

export function bookingVersionWarning(
  bookingDate: string,
  versionDate: string | null,
): string | null {
  if (!bookingDate) return null;
  if (versionDate === null || bookingDate < versionDate) {
    return "This contract version may not be the one that applies to your booking.";
  }
  return null;
}

import { getMeta } from "@/lib/data";

/** Verbatim from docs/LEGAL.md section 2. Do not rewrite. */

export const SHORT_DISCLAIMER =
  "This tool shows what each cruise line's published ticket contract says and does date arithmetic. It is information only, not legal advice. Your own ticket contract controls, and it may differ from the version shown here. We cannot tell whether a deadline applies to your situation. If you were hurt or have a claim, talk to a licensed maritime attorney as soon as possible.";

export const DATE_PASSED_LINE =
  "This date has passed according to the contract text. Speak to a licensed maritime attorney promptly; some situations may change how deadlines apply.";

const FOOTER_BASE =
  "Cruise Claim Deadline Checker is an information service, not a law firm or a lawyer referral service, and is not endorsed by any bar association. Use of this site does not create an attorney-client relationship. Contract text is copied from public sources; check the source link and your own ticket.";

/** Includes the attorney-review sentence only while meta.attorneyReviewed is false. */
export function getFooterDisclaimer(): string {
  if (getMeta().attorneyReviewed) {
    return FOOTER_BASE;
  }
  return `${FOOTER_BASE} Not yet reviewed by an attorney.`;
}

export const FOOTER_DISCLAIMER = getFooterDisclaimer();

export const UNVERIFIED_LABEL =
  "Not confirmed in the contract. These figures come from secondary sources, not from the cruise line's own contract text. Check your ticket contract before relying on them.";

/** Email-alert sentence omitted until that form exists (docs/LEGAL.md §2). */
export const PRIVACY_STATEMENT =
  "The dates you enter are used only in your browser to show the result. They are not sent to us, not stored, and not put in the web address. We do not use advertising or tracking cookies.";

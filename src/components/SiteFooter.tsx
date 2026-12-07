import Link from "next/link";
import { FOOTER_DISCLAIMER } from "@/content/disclaimer";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 px-6 py-8 text-xs leading-5 text-slate-600">
        <p>{FOOTER_DISCLAIMER}</p>
        <p>
          Cruise line names are used only to identify the contracts. Not
          affiliated with any cruise line.
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-3">
          <Link href="/about/" className="underline">
            About
          </Link>
          <Link href="/legal/" className="underline">
            Legal
          </Link>
          <Link href="/changes/" className="underline">
            Changes
          </Link>
          <Link href="/guides/why-6-months-and-1-year/" className="underline">
            Guides
          </Link>
        </nav>
      </div>
    </footer>
  );
}

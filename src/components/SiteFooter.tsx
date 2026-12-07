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
        <p>
          Built by{" "}
          <a
            href="https://arsalandev.studio"
            className="font-medium text-slate-800 underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
            rel="noopener noreferrer"
          >
            ArsalanDev
          </a>{" "}
          (
          <a
            href="https://arsalandev.studio"
            className="underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
            rel="noopener noreferrer"
          >
            arsalandev.studio
          </a>
          ). Contact:{" "}
          <a
            href="mailto:contact@arsalandev.studio"
            className="underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
          >
            contact@arsalandev.studio
          </a>
          .
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-3">
          <Link
            href="/about/"
            className="underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
          >
            About
          </Link>
          <Link
            href="/legal/"
            className="underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
          >
            Legal
          </Link>
          <Link
            href="/changes/"
            className="underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
          >
            Changes
          </Link>
          <Link
            href="/guides/why-6-months-and-1-year/"
            className="underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
          >
            Guides
          </Link>
        </nav>
      </div>
    </footer>
  );
}

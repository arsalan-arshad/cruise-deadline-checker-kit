import { Checker } from "@/components/Checker";
import { Disclaimer } from "@/components/Disclaimer";
import { FOOTER_DISCLAIMER } from "@/content/disclaimer";
import { getLines } from "@/lib/data";

export default function Home() {
  const lines = getLines();

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-10 px-6 py-12">
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          Cruise Claim Deadline Checker
        </h1>
        <p className="text-base leading-7 text-slate-700">
          Pick a cruise line, a claim type, and a date to see the written-notice
          and suit-filing deadlines stated in that line&apos;s published ticket
          contract.
        </p>
        <Disclaimer />
      </header>

      <Checker />

      <section className="space-y-3" aria-labelledby="how-heading">
        <h2 id="how-heading" className="text-lg font-semibold text-slate-900">
          How this works
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
          <li>
            We quote each cruise line&apos;s published ticket contract and do
            date arithmetic in your browser.
          </li>
          <li>
            The dates you enter stay in memory on this page. They are not stored
            and not put in the web address.
          </li>
          <li>
            Your own ticket controls. Read the source contract and speak to a
            licensed maritime attorney quickly if you have a claim.
          </li>
        </ul>
      </section>

      <section className="space-y-3" aria-labelledby="lines-heading">
        <h2 id="lines-heading" className="text-lg font-semibold text-slate-900">
          Cruise lines
        </h2>
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
          {lines.map((line) => (
            <li key={line.id}>{line.name}</li>
          ))}
        </ul>
      </section>

      <footer className="border-t border-slate-200 pt-6 text-xs leading-5 text-slate-600">
        {FOOTER_DISCLAIMER}
      </footer>
    </main>
  );
}

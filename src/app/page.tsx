export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
        Cruise Claim Deadline Checker
      </h1>
      <p className="text-base leading-7 text-slate-700">
        Pick a cruise line, a claim type, and a date to see the written-notice
        and suit-filing deadlines stated in that line&apos;s published ticket
        contract. This page is not legal advice and is not reviewed by an
        attorney yet.
      </p>
      <p className="text-sm leading-6 text-slate-600">
        The interactive checker lands in a later build step. Contract rules
        already load from <code>data/cruise-lines.json</code>.
      </p>
    </main>
  );
}

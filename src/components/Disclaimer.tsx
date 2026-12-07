import { SHORT_DISCLAIMER } from "@/content/disclaimer";

export function Disclaimer() {
  return (
    <aside
      role="note"
      className="rounded-md border border-slate-300 bg-slate-50 p-4 text-sm leading-6 text-slate-800"
    >
      {SHORT_DISCLAIMER}
    </aside>
  );
}

import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Disclaimer } from "@/components/Disclaimer";

type GuideLayoutProps = {
  title: string;
  children: React.ReactNode;
};

export function GuideLayout({ title, children }: GuideLayoutProps) {
  return (
    <main id="main-content" className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-12">
      <Breadcrumbs
        items={[
          { href: "/", label: "Home" },
          { href: "/guides/why-6-months-and-1-year/", label: "Guides" },
          { label: title },
        ]}
      />
      <h1 className="text-3xl font-semibold text-slate-900">{title}</h1>
      <div className="space-y-4 text-sm leading-6 text-slate-800">{children}</div>
      <Disclaimer />
      <p className="text-sm text-slate-700">
        <Link
          href="/"
          className="underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
        >
          Open the deadline checker
        </Link>
      </p>
    </main>
  );
}

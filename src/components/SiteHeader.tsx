import Image from "next/image";
import Link from "next/link";

const NAV = [
  { href: "/", label: "Checker" },
  { href: "/guides/why-6-months-and-1-year/", label: "Guides" },
  { href: "/changes/", label: "Changes" },
  { href: "/about/", label: "About" },
  { href: "/legal/", label: "Legal" },
] as const;

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-3 px-6 py-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-semibold text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
        >
          <Image
            src="/icons/mark-32.png"
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 rounded-sm"
            unoptimized
          />
          <span>Cruise Claim Deadline Checker</span>
        </Link>
        <nav aria-label="Primary" className="flex flex-wrap gap-3 text-sm">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-slate-700 underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

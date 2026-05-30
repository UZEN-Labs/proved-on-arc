"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Nav() {
  const pathname = usePathname();
  const linkClass = (href: string) =>
    `font-mono text-sm font-medium pb-1 transition-colors no-underline ${
      pathname === href
        ? "text-primary border-b-2 border-primary"
        : "text-on-surface-variant hover:text-primary"
    }`;

  return (
    <header className="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-md border-b border-outline-variant/10">
      <div className="flex justify-between items-center px-6 max-w-[1440px] mx-auto h-14">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-lg font-bold text-on-surface no-underline">
            Proved on Arc
          </Link>
          <nav className="hidden md:flex gap-6">
            <Link href="/" className={linkClass("/")}>Scores</Link>
            <Link href="/leaderboard" className={linkClass("/leaderboard")}>Leaderboard</Link>
            <Link href="/ecosystem" className={linkClass("/ecosystem")}>Ecosystem</Link>
          </nav>
        </div>
        <Link
          href="https://testnet.arcscan.app"
          target="_blank"
          rel="noopener"
          className="font-mono text-xs text-primary hover:text-primary-container transition-colors no-underline"
        >
          ArcScan ↗
        </Link>
      </div>
    </header>
  );
}

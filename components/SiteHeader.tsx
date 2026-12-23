"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { readTheme, setTheme, subscribeTheme } from "@/lib/theme";

const links = [
  { href: "/", label: "Home" },
  { href: "/projects/", label: "Projects" },
  { href: "/clicks/", label: "My Clicks" },
];

function normalise(path: string | null): string {
  if (!path) return "/";
  const trimmed = path.replace(/\/+$/, "");
  return trimmed === "" ? "/" : `${trimmed}/`;
}

export default function SiteHeader() {
  const current = normalise(usePathname());
  // Server render assumes dark (the default); the client reads the class the
  // inline script in layout.tsx set from localStorage.
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => "dark" as const);
  const next = theme === "dark" ? "light" : "dark";

  return (
    <header className="site-header">
      <Link href="/" className="brand">Shahin Sheikh</Link>
      <nav className="nav" aria-label="Main">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="pill" aria-current={current === l.href ? "page" : undefined}>
            {l.label}
          </Link>
        ))}
        <button type="button" className="pill filled" onClick={() => setTheme(next)} aria-label={`Switch to ${next} mode`}>
          {next === "light" ? "Light mode" : "Dark mode"}
        </button>
      </nav>
    </header>
  );
}

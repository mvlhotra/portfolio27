"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeFlip from "@/components/ThemeFlip";

const links = [
  { href: "/", label: "Home" },
  { href: "/work", label: "Work" },
  { href: "/cv", label: "CV" },
  { href: "/contact", label: "Contact" },
] as const;

export default function SiteNav() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="wrap">
        <Link className="name" href="/">
          Nik Malhotra
        </Link>
        <nav className="nav" aria-label="Main">
          {links.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <ThemeFlip />
      </div>
    </header>
  );
}

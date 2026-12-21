import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found | Nik Malhotra",
};

export default function NotFound() {
  return (
    <section className="wrap page-top" aria-labelledby="not-found-title">
      <h1 className="h1" id="not-found-title">
        Page not found<span className="dot">.</span>
      </h1>
      <div className="not-found-line" aria-hidden="true">
        <svg focusable="false">
          <line x1="0" y1="6" x2="100%" y2="6" />
        </svg>
        <svg focusable="false">
          <line x1="0" y1="18" x2="100%" y2="18" />
        </svg>
      </div>
      <p className="lead-text not-found-copy">
        This address doesn&apos;t lead anywhere.
      </p>
      <div className="not-found-links">
        <Link className="link" href="/">
          Home
        </Link>
        <Link className="link" href="/work">
          Work
        </Link>
        <Link className="link" href="/cv">
          CV
        </Link>
      </div>
    </section>
  );
}

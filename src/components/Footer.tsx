import Link from "next/link";
import { DOMAINS } from "@/data/curriculum";
import { SITE_META } from "@/data/tracks";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="app-container footer-inner">
        <p>
          <strong>CDA Hub</strong> · {SITE_META.fullTitle}
        </p>
        <div className="footer-links">
          <Link href="/" className="footer-top-link">
            Dashboard
          </Link>
          {DOMAINS.map((domain) => (
            <Link key={domain.id} href={domain.href} className="footer-top-link">
              {domain.number}. {domain.shortLabel}
            </Link>
          ))}
          <a href="#top" className="footer-top-link">
            Top &uarr;
          </a>
        </div>
      </div>
    </footer>
  );
}

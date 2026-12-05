import Link from "next/link";
import { SITE_META, TECHNOLOGY_TRACKS } from "@/data/tracks";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="app-container footer-inner">
        <p>
          <strong>{SITE_META.brandName}</strong> · {SITE_META.fullTitle}
        </p>
        <div className="footer-links">
          <Link href="/" className="footer-top-link">
            Overview
          </Link>
          {TECHNOLOGY_TRACKS.map((track) => (
            <Link key={track.id} href={track.href} className="footer-top-link">
              {track.shortLabel}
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

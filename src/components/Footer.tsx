import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="app-container footer-inner">
        <p>
          AI Engineering Field Guide &amp; Study Roadmap · Built with Next.js App Router · Press{" "}
          <kbd>/</kbd> on the Field Guide to search.
        </p>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <Link href="/cheatsheet" className="footer-top-link">
            Cheat Sheet
          </Link>
          <a href="#top" className="footer-top-link">
            Back to top &uarr;
          </a>
        </div>
      </div>
    </footer>
  );
}

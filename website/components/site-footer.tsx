"use client";

import Link from "next/link";
import { PaceMark } from "./pace-mark";
import { useSitePreferences } from "./site-preferences";

export function SiteFooter() {
  const { copy } = useSitePreferences();

  return (
    <footer className="site-footer">
      <div className="footer-standard">
        <div className="footer-standard-top">
          <div className="footer-minimal-brand">
            <PaceMark className="minimal-brand-mark" />
            <span>Pace</span>
          </div>

          <nav className="footer-links" aria-label={copy.footer.legal}>
            <Link href="/privacy">{copy.footer.privacy}</Link>
            <Link href="/terms">{copy.footer.terms}</Link>
            <Link href="/contact">{copy.footer.contact}</Link>
          </nav>
        </div>

        <div className="footer-standard-bottom">
          <span>{copy.footer.copyright}</span>
          <a href="mailto:hello@pace.app">hello@pace.app</a>
        </div>
      </div>
    </footer>
  );
}

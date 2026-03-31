"use client";

import Link from "next/link";
import { type LegalPageKey } from "@/lib/site-content";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { useSitePreferences } from "./site-preferences";

type LegalPageProps = {
  pageKey: LegalPageKey;
};

export function LegalPage({ pageKey }: LegalPageProps) {
  const { copy } = useSitePreferences();
  const page = copy.legal[pageKey];

  return (
    <>
      <SiteHeader />

      <main className="page-shell legal-shell">
        <div className="legal-card glass-panel strong">
          <Link className="legal-back" href="/">
            {copy.legal.backHome}
          </Link>

          <div className="legal-meta">{page.updated}</div>
          <h1 className="section-title">{page.title}</h1>
          <p className="legal-copy">{page.intro}</p>

          <div className="legal-sections">
            {page.sections.map((section) => (
              <section key={section.title} className="legal-section">
                <h2 className="legal-section-title">{section.title}</h2>
                <div className="legal-section-body">
                  {section.body.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {page.ctaHref && page.ctaLabel ? (
            <a className="button primary legal-cta" href={page.ctaHref}>
              {page.ctaLabel}
            </a>
          ) : null}
        </div>
      </main>

      <div className="page-shell">
        <SiteFooter />
      </div>
    </>
  );
}

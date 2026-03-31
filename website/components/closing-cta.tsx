"use client";

import Link from "next/link";
import { Reveal } from "./reveal";
import { useSitePreferences } from "./site-preferences";

export function ClosingCta() {
  const { copy } = useSitePreferences();

  return (
    <section className="minimal-section section" id="launch">
      <Reveal className="minimal-cta-panel glass-panel strong">
        <div className="minimal-cta-copy">
          <span className="section-label">{copy.cta.label}</span>
          <h2 className="section-title">{copy.cta.title}</h2>
          <p>{copy.cta.description}</p>
        </div>

        <div className="button-row">
          <Link className="button primary" href="/contact">
            {copy.cta.button}
          </Link>
        </div>
      </Reveal>
    </section>
  );
}

"use client";

import { Reveal } from "./reveal";
import { useSitePreferences } from "./site-preferences";

export function PrinciplesSection() {
  const { copy } = useSitePreferences();
  const toneSummary = copy.review.tones.map((tone) => tone.label).join(" / ");

  return (
    <section className="minimal-section section" id="review">
      <Reveal className="simple-section-intro">
        <span className="section-label">{copy.review.label}</span>
        <h2 className="section-title">{copy.review.title}</h2>
        <p className="minimal-section-copy">{copy.review.description}</p>
      </Reveal>

      <Reveal className="simple-card glass-panel strong" delay={0.06}>
        <div className="simple-list">
          {copy.review.points.map((point) => (
            <div key={point.title} className="simple-row review-row-compact">
              <div className="simple-content">
                <h3 className="simple-title">{point.title}</h3>
                <p className="simple-copy">{point.copy}</p>
              </div>
              <div className="simple-value">{point.value}</div>
            </div>
          ))}
        </div>

        <div className="simple-note">
          <span className="simple-note-label">{copy.review.toneLabel}</span>
          <p className="simple-note-text">
            {toneSummary}. {copy.review.toneDescription}
          </p>
        </div>
      </Reveal>
    </section>
  );
}

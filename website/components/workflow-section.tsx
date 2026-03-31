"use client";

import { Reveal } from "./reveal";
import { useSitePreferences } from "./site-preferences";

export function WorkflowSection() {
  const { copy } = useSitePreferences();

  return (
    <section className="minimal-section section" id="system">
      <Reveal className="simple-section-intro">
        <span className="section-label">{copy.workflow.label}</span>
        <h2 className="section-title">{copy.workflow.title}</h2>
        <p className="minimal-section-copy">{copy.workflow.description}</p>
      </Reveal>

      <Reveal className="simple-card glass-panel strong" delay={0.06}>
        <div className="simple-list">
          {copy.workflow.steps.map((step) => (
            <div key={step.title} className="simple-row">
              <div className="simple-index">{step.number}</div>
              <div className="simple-content">
                <h3 className="simple-title">{step.title}</h3>
                <p className="simple-copy">{step.copy}</p>
              </div>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

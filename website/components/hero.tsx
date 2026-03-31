"use client";

import { useSitePreferences } from "./site-preferences";
import { motion } from "framer-motion";
import { DevicePreview } from "./device-preview";

export function Hero() {
  const { copy } = useSitePreferences();
  const compactPoints = [
    copy.workflow.steps[0]?.title,
    copy.workflow.steps[1]?.title,
    copy.review.points[2]?.title
  ].filter(Boolean);

  return (
    <section className="minimal-hero section" id="top">
      <div className="minimal-copy">
        <motion.span
          className="section-label"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          {copy.hero.label}
        </motion.span>

        <motion.h1
          className="minimal-title"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          {copy.hero.title[0]}
          <br />
          {copy.hero.title[1]}
        </motion.h1>

        <motion.p
          className="minimal-text"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.78, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          {copy.hero.description}
        </motion.p>

        <motion.div
          className="compact-list"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.68, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          {compactPoints.map((point) => (
            <div key={point} className="compact-row">
              <span className="compact-dot" />
              <span>{point}</span>
            </div>
          ))}
        </motion.div>
      </div>

      <div className="minimal-preview-wrap">
        <DevicePreview />
      </div>
    </section>
  );
}

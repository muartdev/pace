"use client";

import { motion } from "framer-motion";
import { useSitePreferences } from "./site-preferences";

export function DevicePreview() {
  const { copy } = useSitePreferences();

  return (
    <motion.div
      className="preview-card glass-panel strong"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="preview-meta">
        <span>{copy.preview.day}</span>
        <span className="preview-score">{copy.preview.focus}</span>
      </div>

      <h3 className="preview-title">{copy.preview.title}</h3>
      <p className="preview-subtitle">{copy.preview.subtitle}</p>

      <div className="preview-list">
        {copy.preview.tasks.map((task) => (
          <div key={`${task.title}-${task.time}`} className="preview-row">
            <div className="preview-main">
              <span
                className={
                  task.tone === "accent"
                    ? "preview-dot accent"
                    : task.tone === "muted"
                      ? "preview-dot muted"
                      : "preview-dot"
                }
              />
              <div className="preview-details">
                <strong>{task.title}</strong>
                <span>{task.meta}</span>
              </div>
            </div>
            <span className="preview-time">{task.time}</span>
          </div>
        ))}
      </div>

      <div className="preview-footer">
        <span className="preview-footer-label">{copy.preview.footerLabel}</span>
        <p className="preview-footer-text">{copy.preview.footerText}</p>
      </div>
    </motion.div>
  );
}

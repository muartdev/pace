"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import type { ReactNode } from "react";
import { themeOptions, type ThemeName } from "@/lib/site-content";
import { PaceMark } from "./pace-mark";
import { useSiteAuth } from "./site-auth";
import { useSitePreferences } from "./site-preferences";

function SystemIcon() {
  return (
    <svg aria-hidden="true" className="theme-toggle-icon" viewBox="0 0 24 24" fill="none">
      <rect x="4" y="5" width="16" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M9 19h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M12 16.5V19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg aria-hidden="true" className="theme-toggle-icon" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 3.5V6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M12 18V20.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M3.5 12H6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M18 12h2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M6.2 6.2l1.7 1.7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M16.1 16.1l1.7 1.7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M17.8 6.2l-1.7 1.7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M7.9 16.1l-1.7 1.7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg aria-hidden="true" className="theme-toggle-icon" viewBox="0 0 24 24" fill="none">
      <path
        d="M15.4 3.6a8.7 8.7 0 1 0 5 15.8 7.4 7.4 0 1 1-5-15.8Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ThemeToggleButton({
  active,
  icon,
  label,
  onClick
}: {
  active: boolean;
  icon: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-label={label}
      aria-pressed={active}
      className={active ? "theme-toggle-button active" : "theme-toggle-button"}
      onClick={onClick}
      type="button"
    >
      {icon}
      <span className="sr-only">{label}</span>
    </button>
  );
}

export function SiteHeader() {
  const { copy, locale, setLocale, setTheme, theme } = useSitePreferences();
  const { isReady, user } = useSiteAuth();

  const themeLabels: Record<ThemeName, string> = {
    system: copy.nav.systemTheme,
    sand: copy.nav.sand,
    midnight: copy.nav.midnight
  };

  const authLabels =
    locale === "tr"
      ? {
          signIn: "Log in",
          signUp: "Hesap oluştur",
          account: "Hesap"
        }
      : {
          signIn: "Log in",
          signUp: "Create account",
          account: "Account"
        };

  return (
    <motion.header
      className="site-header"
      initial={{ opacity: 0, y: -18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="minimal-nav glass-panel strong">
        <Link className="minimal-brand" href="/">
          <PaceMark className="minimal-brand-mark" />
          <span>Pace</span>
        </Link>

        <div className="nav-actions">
          <div className="control-cluster" aria-label="Header controls">
            <div className="theme-toggle" aria-label={copy.nav.theme} role="group">
              {themeOptions.map((option) => (
                <ThemeToggleButton
                  key={option}
                  active={theme === option}
                  icon={
                    option === "system" ? (
                      <SystemIcon />
                    ) : option === "sand" ? (
                      <SunIcon />
                    ) : (
                      <MoonIcon />
                    )
                  }
                  label={themeLabels[option]}
                  onClick={() => setTheme(option)}
                />
              ))}
            </div>

            <div className="control-group" aria-label={copy.nav.language}>
              <button
                className={locale === "en" ? "control-button active" : "control-button"}
                onClick={() => setLocale("en")}
                type="button"
              >
                {copy.nav.english}
              </button>
              <button
                className={locale === "tr" ? "control-button active" : "control-button"}
                onClick={() => setLocale("tr")}
                type="button"
              >
                {copy.nav.turkish}
              </button>
            </div>

            <div className="nav-auth" aria-label="Account">
              {isReady && user ? (
                <Link className="nav-auth-button" href="/login">
                  {authLabels.account}
                </Link>
              ) : (
                <>
                  <Link className="nav-auth-button" href="/login">
                    {authLabels.signIn}
                  </Link>
                  <Link className="nav-auth-button primary" href="/login?mode=sign_up">
                    {authLabels.signUp}
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.header>
  );
}

"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import {
  localeOptions,
  siteCopy,
  themeOptions,
  type Locale,
  type SiteCopy,
  type ThemeName
} from "@/lib/site-content";

const THEME_STORAGE_KEY = "nightly-site-theme";
const LOCALE_STORAGE_KEY = "nightly-site-locale";

type SitePreferencesContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
  copy: SiteCopy;
};

const SitePreferencesContext = createContext<SitePreferencesContextValue | null>(null);

function isThemeName(value: string | null): value is ThemeName {
  return value === "system" || value === "sand" || value === "midnight";
}

function isLocale(value: string | null): value is Locale {
  return value === "en" || value === "tr";
}

export function SitePreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeName>("system");
  const [locale, setLocale] = useState<Locale>("en");
  const [systemTheme, setSystemTheme] = useState<Exclude<ThemeName, "system">>("sand");

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const applySystemTheme = (matches: boolean) => {
      setSystemTheme(matches ? "midnight" : "sand");
    };

    applySystemTheme(mediaQuery.matches);

    const handleThemeChange = (event: MediaQueryListEvent) => {
      applySystemTheme(event.matches);
    };

    mediaQuery.addEventListener("change", handleThemeChange);

    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    const storedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY);

    if (isThemeName(storedTheme)) {
      setTheme(storedTheme);
    }

    if (isLocale(storedLocale)) {
      setLocale(storedLocale);
    }

    return () => {
      mediaQuery.removeEventListener("change", handleThemeChange);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme === "system" ? systemTheme : theme;
    document.documentElement.dataset.themeMode = theme;
    document.documentElement.lang = locale;
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  }, [locale, systemTheme, theme]);

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      theme,
      setTheme,
      copy: siteCopy[locale]
    }),
    [locale, theme]
  );

  return (
    <SitePreferencesContext.Provider value={value}>
      {children}
    </SitePreferencesContext.Provider>
  );
}

export function useSitePreferences() {
  const context = useContext(SitePreferencesContext);

  if (!context) {
    throw new Error("useSitePreferences must be used within SitePreferencesProvider.");
  }

  return context;
}

export { localeOptions, themeOptions };

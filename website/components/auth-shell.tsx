"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { type FormEvent, useEffect, useState } from "react";
import { PaceMark } from "@/components/pace-mark";
import { hasSupabaseEnv, supabase } from "@/lib/supabase";
import { useSiteAuth } from "./site-auth";
import { useSitePreferences } from "./site-preferences";

type AuthMode = "sign_in" | "sign_up";

const authCopy = {
  en: {
    backHome: "Back home",
    eyebrow: "Account",
    title: "Use the same Pace account on web and mobile.",
    subtitle:
      "Sign in to manage your account now. The web planner can grow on top of the same account later without changing your flow.",
    signIn: "Log in",
    signUp: "Create account",
    email: "Email",
    password: "Password",
    emailPlaceholder: "you@example.com",
    passwordPlaceholder: "Minimum 6 characters",
    signInSubmit: "Continue",
    signUpSubmit: "Create account",
    confirmation:
      "Account created. If email confirmation is enabled in Supabase, check your inbox before signing in.",
    envTitle: "Web auth env required",
    envBody:
      "Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to the website environment before using auth here.",
    loading: "Loading account...",
    accountTitle: "You're signed in.",
    accountBody:
      "Your Pace account is ready. The same login can support both the website and the mobile app.",
    signedInAs: "Signed in as",
    signOut: "Sign out",
    authFailed: "Auth failed. Please try again.",
  },
  tr: {
    backHome: "Ana sayfa",
    eyebrow: "Hesap",
    title: "Aynı Pace hesabını web ve mobilde kullan.",
    subtitle:
      "Şimdilik hesabını burada yönet. Web planner tarafı büyüdüğünde aynı hesap üstünden devam edebilsin, akışın bölünmesin.",
    signIn: "Log in",
    signUp: "Hesap oluştur",
    email: "E-posta",
    password: "Şifre",
    emailPlaceholder: "you@example.com",
    passwordPlaceholder: "En az 6 karakter",
    signInSubmit: "Devam et",
    signUpSubmit: "Hesap oluştur",
    confirmation:
      "Hesap oluşturuldu. Supabase üzerinde e-posta doğrulaması açıksa giriş yapmadan önce kutunu kontrol et.",
    envTitle: "Web auth env gerekli",
    envBody:
      "Burada auth kullanmak için website ortamına NEXT_PUBLIC_SUPABASE_URL ve NEXT_PUBLIC_SUPABASE_ANON_KEY ekle.",
    loading: "Hesap yükleniyor...",
    accountTitle: "Giriş yapıldı.",
    accountBody:
      "Pace hesabın hazır. Aynı giriş hem website hem mobil tarafında kullanılabilir.",
    signedInAs: "Giriş yapan hesap",
    signOut: "Çıkış yap",
    authFailed: "Giriş işlemi tamamlanamadı. Tekrar dene.",
  },
} as const;

type AuthShellProps = {
  initialMode?: AuthMode;
};

export function AuthShell({ initialMode = "sign_in" }: AuthShellProps) {
  const { locale } = useSitePreferences();
  const { hasConfiguredAuth, isReady, user } = useSiteAuth();
  const copy = authCopy[locale];

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
  }, [mode]);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!hasSupabaseEnv) {
      setError(copy.envBody);
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      setNotice(null);

      if (mode === "sign_in") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (signInError) {
          throw signInError;
        }
      } else {
        const { error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });

        if (signUpError) {
          throw signUpError;
        }

        setNotice(copy.confirmation);
        setMode("sign_in");
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : copy.authFailed,
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSignOut() {
    setIsSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      const { error: signOutError } = await supabase.auth.signOut();

      if (signOutError) {
        throw signOutError;
      }
    } catch (signOutError) {
      setError(
        signOutError instanceof Error ? signOutError.message : copy.authFailed,
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="page-shell auth-shell">
      <motion.section
        className="auth-wrap"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <Link className="auth-back" href="/">
          {copy.backHome}
        </Link>

        <div className="auth-head">
          <div className="auth-brand">
            <PaceMark className="auth-brand-mark" />
            <span>Pace</span>
          </div>
          <span className="section-label">{copy.eyebrow}</span>
          <h1 className="auth-title">
            {user ? copy.accountTitle : copy.title}
          </h1>
          <p className="auth-subtitle">
            {user ? copy.accountBody : copy.subtitle}
          </p>
        </div>

        <div className="auth-card glass-panel strong">
          {!hasConfiguredAuth ? (
            <div className="auth-message">
              <strong>{copy.envTitle}</strong>
              <p>{copy.envBody}</p>
            </div>
          ) : null}

          {!isReady ? (
            <div className="auth-message">
              <strong>Pace</strong>
              <p>{copy.loading}</p>
            </div>
          ) : user ? (
            <>
              <div className="auth-account">
                <span className="auth-account-label">{copy.signedInAs}</span>
                <strong className="auth-account-value">
                  {user.email ?? "Unknown email"}
                </strong>
              </div>

              {error ? (
                <div className="auth-message error">
                  <p>{error}</p>
                </div>
              ) : null}

              <div className="auth-actions">
                <Link className="button secondary" href="/">
                  {copy.backHome}
                </Link>
                <button
                  className="button primary"
                  onClick={() => void handleSignOut()}
                  type="button"
                  disabled={isSubmitting}
                >
                  {copy.signOut}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="auth-tabs" role="tablist" aria-label={copy.eyebrow}>
                <button
                  aria-pressed={mode === "sign_in"}
                  className={mode === "sign_in" ? "auth-tab active" : "auth-tab"}
                  onClick={() => setMode("sign_in")}
                  type="button"
                >
                  {copy.signIn}
                </button>
                <button
                  aria-pressed={mode === "sign_up"}
                  className={mode === "sign_up" ? "auth-tab active" : "auth-tab"}
                  onClick={() => setMode("sign_up")}
                  type="button"
                >
                  {copy.signUp}
                </button>
              </div>

              <form className="auth-form" onSubmit={(event) => void handleSubmit(event)}>
                <label className="auth-field">
                  <span>{copy.email}</span>
                  <input
                    autoCapitalize="none"
                    autoComplete="email"
                    className="auth-input"
                    inputMode="email"
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder={copy.emailPlaceholder}
                    type="email"
                    value={email}
                  />
                </label>

                <label className="auth-field">
                  <span>{copy.password}</span>
                  <input
                    autoComplete={mode === "sign_in" ? "current-password" : "new-password"}
                    className="auth-input"
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={copy.passwordPlaceholder}
                    type="password"
                    value={password}
                  />
                </label>

                {error ? (
                  <div className="auth-message error">
                    <p>{error}</p>
                  </div>
                ) : null}

                {notice ? (
                  <div className="auth-message success">
                    <p>{notice}</p>
                  </div>
                ) : null}

                <button
                  className="button primary auth-submit"
                  disabled={!hasConfiguredAuth || isSubmitting}
                  type="submit"
                >
                  {mode === "sign_in" ? copy.signInSubmit : copy.signUpSubmit}
                </button>
              </form>
            </>
          )}
        </div>
      </motion.section>
    </main>
  );
}

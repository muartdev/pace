"use client";

import { type Session, type User } from "@supabase/supabase-js";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { hasSupabaseEnv, supabase } from "@/lib/supabase";

type SiteAuthContextValue = {
  session: Session | null;
  user: User | null;
  isReady: boolean;
  hasConfiguredAuth: boolean;
};

const SiteAuthContext = createContext<SiteAuthContextValue | null>(null);

export function SiteAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!hasSupabaseEnv) {
      setIsReady(true);
      return;
    }

    let isMounted = true;

    void supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) {
        return;
      }

      setSession(data.session);
      setIsReady(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setIsReady(true);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <SiteAuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        isReady,
        hasConfiguredAuth: hasSupabaseEnv,
      }}
    >
      {children}
    </SiteAuthContext.Provider>
  );
}

export function useSiteAuth() {
  const context = useContext(SiteAuthContext);

  if (!context) {
    throw new Error("useSiteAuth must be used within SiteAuthProvider.");
  }

  return context;
}

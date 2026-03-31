import { AuthShell } from "@/components/auth-shell";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

type LoginPageProps = {
  searchParams: Promise<{
    mode?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const initialMode = params.mode === "sign_up" ? "sign_up" : "sign_in";

  return (
    <>
      <SiteHeader />
      <AuthShell initialMode={initialMode} />
      <div className="page-shell">
        <SiteFooter />
      </div>
    </>
  );
}

"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminLoginPage() {
  const t = useTranslations("admin");
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setPending(false);

    if (!result || result.error) {
      setError(t("signInFailed"));
      return;
    }

    router.replace("/admin");
    router.refresh();
  }

  return (
    <section className="bjp-bg flex flex-1 items-center justify-center px-4 py-16">
      {/* BJP 70/30 bar at top */}
      <div className="w-full max-w-md">
        <div className="mb-6 overflow-hidden rounded-2xl">
          <div className="flex h-1.5 w-full">
            <span className="h-full bg-saffron" style={{ width: "70%" }} />
            <span className="h-full bg-bjpgreen" style={{ width: "30%" }} />
          </div>
        </div>

        <form
          onSubmit={onSubmit}
          className="glass-card w-full space-y-5 rounded-2xl"
        >
          {/* Logo area */}
          <div className="text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-saffron/15 ring-2 ring-saffron/40">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7 text-saffron">
                <path fillRule="evenodd" d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3c0-2.9-2.35-5.25-5.25-5.25zm3.75 8.25v-3a3.75 3.75 0 10-7.5 0v3h7.5z" clipRule="evenodd" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">{t("loginTitle")}</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{t("loginSubtitle")}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="admin-email">{t("email")}</Label>
            <Input
              id="admin-email"
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@example.com"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="admin-password">{t("password")}</Label>
            <Input
              id="admin-password"
              type="password"
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
            />
          </div>

          {error ? (
            <div className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-2 text-sm text-red-500">
              ❌ {error}
            </div>
          ) : null}

          <Button
            type="submit"
            className="w-full saffron-gradient text-white font-semibold py-3"
            disabled={pending}
          >
            {pending ? "⏳ " + t("signingIn") : "🔐 " + t("signIn")}
          </Button>
        </form>
      </div>
    </section>
  );
}

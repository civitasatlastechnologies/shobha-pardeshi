"use client";

import { useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import FloatingBackground from "@/components/FloatingBackground";

const USERS_HINT = [
  { label: "Sushant", user: "sushant" },
  { label: "Om", user: "om" },
  { label: "Tanmay 1", user: "tanmay1" },
  { label: "Tanmay 2", user: "tanmay2" },
  { label: "Shobha", user: "shobha" },
];

export default function AdminLoginPage() {
  const router = useRouter();
  const params = useParams();
  const locale = (params?.locale as string) ?? "en";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const passRef = useRef<HTMLInputElement>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Please enter both username and password.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim().toLowerCase(),
          password: password,
        }),
      });

      const data = await res.json() as {
        ok?: boolean;
        error?: string;
        code?: string;
        remaining?: number;
        username?: string;
        role?: string;
      };

      if (res.ok && data.ok) {
        // Logged in — navigate to admin dashboard
        router.push(`/${locale}/admin`);
        router.refresh();
        return;
      }

      // Handle errors
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);

      if (data.code === "RATE_LIMITED") {
        setError(data.error ?? "Too many attempts. Please wait.");
      } else if (data.code === "INVALID_CREDENTIALS") {
        const rem = data.remaining ?? (5 - newAttempts);
        if (rem <= 0) {
          setError("Account locked due to too many failed attempts. Try again in 30 minutes.");
        } else {
          setError(`Invalid username or password. ${rem} attempt${rem !== 1 ? "s" : ""} remaining before lockout.`);
        }
        setPassword("");
        passRef.current?.focus();
      } else {
        setError(data.error ?? "Login failed. Please try again.");
      }
    } catch {
      setError("Could not reach server. Check your connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-bg fixed inset-0 flex items-center justify-center overflow-hidden">
      {/* Royal navy background with floating saffron/green circles */}
      <FloatingBackground />

      {/* Login card */}
      <div className="relative z-10 w-full max-w-md px-4">

        {/* BJP bar above card */}
        <div className="mb-5 flex h-1.5 overflow-hidden rounded-full shadow-sm">
          <span className="h-full bg-saffron" style={{ width: "70%" }} />
          <span className="h-full bg-bjpgreen" style={{ width: "30%" }} />
        </div>

        <div className="glass-card gold-glow relative rounded-3xl px-8 pt-8 pb-6">

          {/* Card header */}
          <div className="border-b border-white/10 pb-6 text-center">
            {/* Lock icon */}
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl saffron-gradient shadow-lg shadow-saffron/40 ring-2 ring-gold/40">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="h-8 w-8">
                <path fillRule="evenodd" d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3c0-2.9-2.35-5.25-5.25-5.25zm3.75 8.25v-3a3.75 3.75 0 10-7.5 0v3h7.5z" clipRule="evenodd" />
              </svg>
            </div>
            <h1 className="text-xl font-black tracking-tight text-[var(--text-primary)]">Admin Access</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Shobha Pardeshi · Ward 13 · Talegaon Dabhade
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="pt-7 space-y-5">

            {/* Username */}
            <div className="space-y-1.5">
              <label htmlFor="username" className="block text-sm font-semibold text-[var(--text-primary)]">
                Username
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] pointer-events-none">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                    <path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 00-13.074.003z" />
                  </svg>
                </span>
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  autoFocus
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] outline-none transition focus:border-saffron focus:bg-white/10 focus:ring-2 focus:ring-saffron/30"
                />
              </div>

              {/* Quick user buttons */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {USERS_HINT.map(({ label, user }) => (
                  <button
                    key={user}
                    type="button"
                    onClick={() => { setUsername(user); passRef.current?.focus(); }}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-all ${
                      username === user
                        ? "border-saffron bg-saffron text-white shadow-sm"
                        : "border-saffron/30 bg-saffron/10 text-saffron hover:border-saffron/60 hover:bg-saffron/20"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-sm font-semibold text-[var(--text-primary)]">
                Password
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] pointer-events-none">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                    <path fillRule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clipRule="evenodd" />
                  </svg>
                </span>
                <input
                  id="password"
                  ref={passRef}
                  type={showPass ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-11 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] outline-none transition focus:border-saffron focus:bg-white/10 focus:ring-2 focus:ring-saffron/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-saffron transition-colors"
                  tabIndex={-1}
                >
                  {showPass ? (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                      <path fillRule="evenodd" d="M3.28 2.22a.75.75 0 00-1.06 1.06l14.5 14.5a.75.75 0 101.06-1.06l-1.745-1.745a10.029 10.029 0 003.3-4.38 1.651 1.651 0 000-1.185A10.004 10.004 0 009.999 3a9.956 9.956 0 00-4.744 1.194L3.28 2.22zM7.752 6.69l1.092 1.092a2.5 2.5 0 013.374 3.373l1.091 1.092a4 4 0 00-5.557-5.557z" clipRule="evenodd" />
                      <path d="M10.748 13.93l2.523 2.523a9.987 9.987 0 01-3.27.547c-4.258 0-7.894-2.66-9.337-6.41a1.651 1.651 0 010-1.186A10.007 10.007 0 012.839 6.02L6.07 9.252a4 4 0 004.678 4.678z" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                      <path d="M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" />
                      <path fillRule="evenodd" d="M.664 10.59a1.651 1.651 0 010-1.186A10.004 10.004 0 0110 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0110 17c-4.257 0-7.893-2.66-9.336-6.41z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="mt-0.5 h-4 w-4 shrink-0 text-red-400">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading || !username || !password}
              className="relative w-full overflow-hidden rounded-xl saffron-gradient py-3.5 text-sm font-bold text-white shadow-lg shadow-saffron/30 transition-all hover:shadow-saffron/50 hover:scale-[1.01] disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4" />
                    <path className="opacity-75" fill="white" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Signing in…
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                    <path fillRule="evenodd" d="M3 4.25A2.25 2.25 0 015.25 2h5.5A2.25 2.25 0 0113 4.25v2a.75.75 0 01-1.5 0v-2a.75.75 0 00-.75-.75h-5.5a.75.75 0 00-.75.75v11.5c0 .414.336.75.75.75h5.5a.75.75 0 00.75-.75v-2a.75.75 0 011.5 0v2A2.25 2.25 0 0110.75 18h-5.5A2.25 2.25 0 013 15.75V4.25z" clipRule="evenodd" />
                    <path fillRule="evenodd" d="M6 10a.75.75 0 01.75-.75h9.546l-1.048-.943a.75.75 0 111.004-1.114l2.5 2.25a.75.75 0 010 1.114l-2.5 2.25a.75.75 0 11-1.004-1.114l1.048-.943H6.75A.75.75 0 016 10z" clipRule="evenodd" />
                  </svg>
                  Sign In to Admin Panel
                </span>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-6 border-t border-white/10 pt-4">
            <p className="text-center text-xs text-[var(--text-secondary)]">
              🔒 Secured with JWT · Rate limited · Session expires in 8 hours
            </p>
          </div>
        </div>

        {/* Bottom BJP bar */}
        <div className="mt-5 flex h-1 overflow-hidden rounded-full opacity-40">
          <span className="h-full bg-saffron" style={{ width: "70%" }} />
          <span className="h-full bg-bjpgreen" style={{ width: "30%" }} />
        </div>
      </div>
    </div>
  );
}

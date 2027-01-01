"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LogoutButton({ label }: { label: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <button
      onClick={logout}
      disabled={loading}
      className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm font-medium text-[var(--text-secondary)] transition-all hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
    >
      {loading ? "Signing out…" : label}
    </button>
  );
}

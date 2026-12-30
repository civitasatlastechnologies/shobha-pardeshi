"use client";

import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function LogoutButton({ label }: { label: string }) {
  const router = useRouter();

  async function logout() {
    await signOut({ redirect: false });
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <Button variant="secondary" className="mt-2 w-full" onClick={logout}>
      {label}
    </Button>
  );
}

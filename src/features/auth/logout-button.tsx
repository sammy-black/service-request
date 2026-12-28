"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogout = async () => {
    setIsSubmitting(true);

    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/login");
      router.refresh();
    }
  };

  return (
    <button
      className="min-h-10 rounded-md border border-[var(--border)] px-4 text-sm font-medium outline-none hover:bg-black/5 focus-visible:ring-2 focus-visible:ring-[var(--accent)] dark:hover:bg-white/5"
      disabled={isSubmitting}
      onClick={handleLogout}
      type="button"
    >
      {isSubmitting ? "Signing out…" : "Sign out"}
    </button>
  );
}

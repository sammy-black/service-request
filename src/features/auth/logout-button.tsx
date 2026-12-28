"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LogoutButton({
  compact = false,
}: {
  compact?: boolean;
}) {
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
    <Button
      disabled={isSubmitting}
      onClick={handleLogout}
      type="button"
      aria-label={compact ? "Sign out" : undefined}
      title={compact ? "Sign out" : undefined}
      variant="outline"
      className={compact ? "size-10 min-h-10 px-0" : ""}
    >
      {compact ? (
        <LogOut aria-hidden="true" className="size-4" />
      ) : isSubmitting ? (
        "Signing out…"
      ) : (
        "Sign out"
      )}
    </Button>
  );
}

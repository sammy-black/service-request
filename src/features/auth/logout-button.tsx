"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function LogoutButton({
  className = "",
}: {
  className?: string;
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
      aria-label="Sign out"
      variant="outline"
      className={className}
    >
      {isSubmitting ? "Signing out…" : "Sign out"}
    </Button>
  );
}

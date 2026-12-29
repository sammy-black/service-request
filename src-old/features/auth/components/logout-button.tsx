"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";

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
    <ConfirmationDialog
      cancelLabel="Stay signed in"
      confirmLabel="Sign out"
      confirmVariant="destructive"
      description="You will be signed out of your account on this device."
      onConfirm={handleLogout}
      pending={isSubmitting}
      pendingLabel="Signing out…"
      title="Sign out?"
      trigger={
        <Button
          aria-label="Sign out"
          className={className}
          type="button"
          variant="outline"
        >
          Sign out
        </Button>
      }
    />
  );
}

"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  useEffect(() => {
    const dark = localStorage.getItem("dashboard-theme") === "dark";
    document.documentElement.classList.toggle("dark", dark);
  }, []);

  const toggleTheme = () => {
    const nextDark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", nextDark);
    localStorage.setItem("dashboard-theme", nextDark ? "dark" : "light");
  };

  return (
    <Button
      aria-label="Toggle light and dark mode"
      className="size-10 min-h-10 px-0"
      onClick={toggleTheme}
      type="button"
      variant="outline"
      title="Toggle light and dark mode"
    >
      <Moon aria-hidden="true" className="dark:hidden" size={18} />
      <Sun aria-hidden="true" className="hidden dark:block" size={18} />
    </Button>
  );
}

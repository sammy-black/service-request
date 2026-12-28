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
      aria-label="Toggle color theme"
      onClick={toggleTheme}
      type="button"
      variant="outline"
    >
      <Moon aria-hidden="true" className="dark:hidden" size={16} />
      <Sun aria-hidden="true" className="hidden dark:block" size={16} />
      <span className="ml-2">Theme</span>
    </Button>
  );
}

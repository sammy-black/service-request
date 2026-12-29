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
      className="size-11 min-h-11 rounded-full px-0 [&_svg]:size-5 [&_svg]:shrink-0"
      onClick={toggleTheme}
      type="button"
      variant="ghost"
      title="Toggle light and dark mode"
    >
      <Moon
        aria-hidden="true"
        className="theme-icon-light"
        size={20}
        strokeWidth={1.8}
      />
      <Sun
        aria-hidden="true"
        className="theme-icon-dark"
        size={20}
        strokeWidth={1.8}
      />
    </Button>
  );
}

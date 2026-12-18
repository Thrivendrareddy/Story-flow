"use client";

import { useTheme } from "@/components/theme-provider";
import type { Theme } from "@/lib/theme";

function ThemeIcon({ theme }: { theme: Theme }) {
  if (theme === "dark") {
    return (
      <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4">
        <path
          d="M12.8 2.6a.8.8 0 0 1 .94 1 6.1 6.1 0 1 0 2.66 7.92.8.8 0 0 1 1.47.63A7.7 7.7 0 1 1 12.8 2.6Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4">
      <path
        d="M10 4.2a.8.8 0 0 1 .8.8v.74a.8.8 0 0 1-1.6 0V5a.8.8 0 0 1 .8-.8Zm0 9.25a.8.8 0 0 1 .8.8V15a.8.8 0 0 1-1.6 0v-.75a.8.8 0 0 1 .8-.8Zm5-4.25a.8.8 0 0 1 .8.8.8.8 0 0 1-.8.8h-.75a.8.8 0 0 1 0-1.6H15Zm-9.25 0a.8.8 0 0 1 .8.8.8.8 0 0 1-.8.8H5a.8.8 0 0 1 0-1.6h.75Zm6.19-3.44a.8.8 0 0 1 1.13 0l.53.53a.8.8 0 1 1-1.13 1.13l-.53-.53a.8.8 0 0 1 0-1.13ZM6.4 11.93a.8.8 0 0 1 1.13 0l.54.53a.8.8 0 0 1-1.13 1.14l-.54-.54a.8.8 0 0 1 0-1.13Zm6.67 1.14a.8.8 0 0 1-1.13-1.14l.53-.53a.8.8 0 1 1 1.13 1.13l-.53.54ZM7.53 8.07A.8.8 0 0 1 6.4 6.94l.54-.53a.8.8 0 1 1 1.13 1.13l-.54.53ZM10 7a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { mounted, theme, setTheme } = useTheme();

  return (
    <div className={`theme-toggle ${compact ? "theme-toggle--compact" : ""}`} role="group" aria-label="Color theme">
      {(["light", "dark"] as const).map((option) => {
        const active = mounted && theme === option;
        return (
          <button
            key={option}
            type="button"
            onClick={() => setTheme(option)}
            className={`theme-toggle__button ${active ? "theme-toggle__button--active" : ""}`}
            aria-pressed={active}
            aria-label={`Switch to ${option} mode`}
            disabled={!mounted}
          >
            <ThemeIcon theme={option} />
            <span>{option === "light" ? "Light" : "Dark"}</span>
          </button>
        );
      })}
    </div>
  );
}

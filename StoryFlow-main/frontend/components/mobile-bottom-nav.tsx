"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { useAuth } from "@/components/auth-provider";

type NavItem = {
  href: string;
  label: string;
  activePaths?: string[];
  accent?: boolean;
  icon: ReactNode;
};

function HomeIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4">
      <path
        d="M10 3.5 4.2 8.1a1 1 0 0 0-.37.79v6.35a1 1 0 0 0 1 1H8.3v-4.2a1 1 0 0 1 1-1h1.4a1 1 0 0 1 1 1v4.2h3.5a1 1 0 0 0 1-1V8.9a1 1 0 0 0-.37-.79L10 3.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

function ReadIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4">
      <path
        d="M5.1 4.2h7.4A2.3 2.3 0 0 1 14.8 6.5v8.2a.6.6 0 0 1-.89.53 4.2 4.2 0 0 0-4.02 0 .6.6 0 0 1-.58 0 4.2 4.2 0 0 0-4.02 0 .6.6 0 0 1-.88-.53V6.5a2.3 2.3 0 0 1 2.3-2.3Zm.3 2a.6.6 0 0 0 0 1.2h5.2a.6.6 0 1 0 0-1.2H5.4Zm0 2.5a.6.6 0 0 0 0 1.2h5.9a.6.6 0 1 0 0-1.2H5.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

function ProgressIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4">
      <path
        d="M5.3 14.9a.9.9 0 0 1-.9-.9V9.7a.9.9 0 0 1 1.8 0V14a.9.9 0 0 1-.9.9Zm4.7 0a.9.9 0 0 1-.9-.9V6.4a.9.9 0 1 1 1.8 0V14a.9.9 0 0 1-.9.9Zm4.7 0a.9.9 0 0 1-.9-.9V4.8a.9.9 0 1 1 1.8 0V14a.9.9 0 0 1-.9.9Z"
        fill="currentColor"
      />
    </svg>
  );
}

function AccountIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4">
      <path
        d="M10 10a3.1 3.1 0 1 0 0-6.2A3.1 3.1 0 0 0 10 10Zm0 1.7c-3.15 0-5.7 1.7-5.7 3.8 0 .4.32.7.7.7h10c.38 0 .7-.3.7-.7 0-2.1-2.55-3.8-5.7-3.8Z"
        fill="currentColor"
      />
    </svg>
  );
}

const SHELL_ROUTES = new Set(["/", "/learn", "/dashboard"]);

export function MobileBottomNav() {
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();

  if (!SHELL_ROUTES.has(pathname)) {
    return null;
  }

  const items: NavItem[] = isAuthenticated
    ? [
        { href: "/", label: "Home", icon: <HomeIcon /> },
        { href: "/learn", label: "Read", icon: <ReadIcon />, accent: true },
        { href: "/dashboard", label: "Progress", icon: <ProgressIcon /> },
      ]
    : [
        { href: "/", label: "Home", icon: <HomeIcon /> },
        { href: "/learn", label: "Start", icon: <ReadIcon />, accent: true, activePaths: ["/learn"] },
        { href: "/auth", label: "Account", icon: <AccountIcon />, activePaths: ["/auth"] },
      ];

  return (
    <nav
      aria-label="Mobile app navigation"
      className="mobile-bottom-nav fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom,0px)+0.6rem)] z-40 sm:hidden"
    >
      <div className="mobile-bottom-nav__shell mx-auto flex max-w-md items-center gap-2 rounded-[1.4rem] border p-2 backdrop-blur-2xl">
        {items.map((item) => {
          const active = (item.activePaths ?? [item.href]).some((path) =>
            path === "/" ? pathname === "/" : pathname.startsWith(path),
          );
          return (
            <Link
              key={`${item.href}-${item.label}`}
              href={item.href}
              className={`mobile-bottom-nav__item ${active ? "mobile-bottom-nav__item--active" : ""} ${
                item.accent ? "mobile-bottom-nav__item--accent" : ""
              }`}
              aria-current={active ? "page" : undefined}
            >
              <span className="mobile-bottom-nav__icon">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

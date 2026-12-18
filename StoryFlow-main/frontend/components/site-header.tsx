"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "@/components/auth-provider";
import { ThemeToggle } from "@/components/theme-toggle";

const navItems = [
  { href: "/", label: "Home", requiresAuth: false },
  { href: "/learn", label: "Read", requiresAuth: true },
  { href: "/dashboard", label: "Progress", requiresAuth: true },
];

function mobileScreenLabel(pathname: string, isAuthenticated: boolean) {
  if (pathname === "/learn") {
    return "Reader";
  }
  if (pathname === "/dashboard") {
    return "Progress";
  }
  if (pathname.startsWith("/auth")) {
    return "Account";
  }
  return isAuthenticated ? "Today" : "StoryFlow";
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout, loading } = useAuth();
  const visibleNavItems = navItems.filter((item) => (item.requiresAuth ? isAuthenticated : true));
  const mobileLabel = mobileScreenLabel(pathname, isAuthenticated);

  const onLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <header className="site-header-shell sticky top-0 z-40 border-b border-white/40 bg-[rgba(255,252,247,0.78)] backdrop-blur-2xl">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center justify-between gap-3 sm:flex-1">
          <Link href="/" className="group flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[1rem] border border-white/70 bg-[linear-gradient(160deg,#274f6c_0%,#4f8099_55%,#8eb7c8_100%)] text-sm font-semibold text-white shadow-[0_14px_30px_rgba(47,92,125,0.2)] transition group-hover:scale-[1.03] sm:h-11 sm:w-11">
              SF
            </span>
            <span className="min-w-0">
              <span className="block truncate text-base font-semibold tracking-[0.02em] text-skyglass-700 sm:text-lg">
                StoryFlow
              </span>
              <span className="text-[10px] uppercase tracking-[0.24em] text-skyglass-700/60 sm:hidden">
                {mobileLabel}
              </span>
              <span className="hidden text-[10px] uppercase tracking-[0.28em] text-skyglass-700/60 sm:block">
                Cinematic English Lab
              </span>
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:hidden">
          <ThemeToggle compact />
          {!loading && isAuthenticated ? (
            <button
              onClick={onLogout}
              className="mobile-header-icon-button inline-flex h-11 w-11 items-center justify-center rounded-full border border-skyglass-300 bg-white/70 text-skyglass-700 transition hover:bg-skyglass-100"
              type="button"
              aria-label="Logout"
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4">
                <path
                  d="M8.3 4.4a.8.8 0 0 1 .8.8.8.8 0 0 1-.8.8H6.1v8.1h2.2a.8.8 0 0 1 0 1.6H5.7a1.2 1.2 0 0 1-1.2-1.2V5.6c0-.66.54-1.2 1.2-1.2h2.6Zm5.62 1.24a.8.8 0 0 1 1.13 0l3.02 3.02a.8.8 0 0 1 0 1.13l-3.02 3.02a.8.8 0 1 1-1.13-1.13l1.66-1.65H9.38a.8.8 0 0 1 0-1.6h6.23l-1.66-1.66a.8.8 0 0 1-.03-1.13Z"
                  fill="currentColor"
                />
              </svg>
            </button>
          ) : (
            <Link
              href="/auth"
              className="inline-flex h-11 items-center justify-center rounded-full bg-[linear-gradient(135deg,#4f604a_0%,#799173_100%)] px-4 text-sm font-medium text-white shadow-[0_10px_24px_rgba(79,96,74,0.18)] transition hover:brightness-105"
            >
              Join
            </Link>
          )}
        </div>

        <nav
          aria-label="Primary navigation"
          className="site-nav-shell hidden items-center justify-center gap-1 rounded-full border border-white/70 bg-white/72 p-1 shadow-[0_12px_28px_rgba(47,92,125,0.08)] sm:flex"
        >
          {visibleNavItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex-1 rounded-full px-3 py-1.5 text-center text-sm transition sm:flex-none ${
                    active
                      ? "bg-[linear-gradient(135deg,#2f5c7d_0%,#6ea7ce_100%)] text-white shadow-[0_10px_22px_rgba(47,92,125,0.18)]"
                      : "text-skyglass-700 hover:bg-skyglass-100/80"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          <ThemeToggle />
          {!loading && isAuthenticated ? (
            <>
              <span className="site-user-chip hidden rounded-full border border-white/70 bg-white/72 px-3 py-1.5 text-sm text-skyglass-700 md:inline">
                {user?.name}
              </span>
              <button
                onClick={onLogout}
                className="rounded-full border border-skyglass-300 bg-white/70 px-3 py-1.5 text-sm text-skyglass-700 transition hover:bg-skyglass-100"
                type="button"
                aria-label="Logout"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              href="/auth"
              className="rounded-full bg-[linear-gradient(135deg,#4f604a_0%,#799173_100%)] px-4 py-1.5 text-sm text-white shadow-[0_10px_24px_rgba(79,96,74,0.18)] transition hover:brightness-105"
            >
              Get Started
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

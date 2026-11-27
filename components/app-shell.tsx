"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BriefcaseBusiness,
  LayoutDashboard,
  LogOut,
  Settings,
} from "lucide-react";
import { Avatar, Badge, Button } from "@/components/ui";
import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/logo";
import { useData } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/applications", label: "Applications", icon: BriefcaseBusiness },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { currentUser, signOut, mode } = useData();
  const profile = currentUser?.profile;

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[236px] flex-col border-r border-line bg-surface/70 backdrop-blur-xl lg:flex">
        <div className="px-5 pb-5 pt-6">
          <Link href="/dashboard" aria-label="Offerly dashboard">
            <Wordmark />
          </Link>
        </div>

        <nav className="flex-1 px-3">
          <p className="mb-2 px-3 font-mono text-[9px] uppercase tracking-[0.16em] text-faint">
            Workspace
          </p>
          <div className="space-y-1">
            {NAV.map((item) => {
              const active = isActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group flex items-center gap-3 rounded-full px-3.5 py-2.5 text-[13px] font-bold transition-colors",
                    active
                      ? "bg-ink text-bg shadow-sm"
                      : "text-muted hover:bg-surface-2 hover:text-ink",
                  )}
                >
                  <Icon
                    size={16}
                    strokeWidth={active ? 2 : 1.7}
                    className={cn(active ? "text-bg" : "text-faint group-hover:text-muted")}
                  />
                  {item.label}
                  {active ? (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue" />
                  ) : null}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="p-3">
          <div className="mb-3 rounded-2xl border border-line bg-surface-2/60 p-3">
            <div className="flex items-center gap-2">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue opacity-40" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-blue" />
              </span>
              <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                {mode === "cloud" ? "Cloud sync" : "Local preview"}
              </p>
            </div>
            <p className="mt-1.5 text-[10px] leading-relaxed text-faint">
              {mode === "cloud"
                ? "Supabase connected. Each account only sees its own applications."
                : "Stored in this browser. Add Supabase keys to switch to cloud sync."}
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-2.5">
            <div className="flex items-center gap-2">
              <Avatar
                name={profile?.full_name ?? "Offerly"}
                className="h-8 w-8 rounded-full"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold leading-tight text-ink">
                  {profile?.full_name ?? "Loading"}
                </p>
                <p className="mt-0.5 truncate text-[9px] text-faint">
                  {profile?.branch ?? "—"} ·{" "}
                  {profile?.role === "admin" ? "Admin" : "Member"}
                </p>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-line pt-1.5">
              <span className="text-[9px] uppercase tracking-[0.1em] text-faint">
                Theme
              </span>
              <div className="flex items-center gap-0.5">
                <ThemeToggle />
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  aria-label="Sign out"
                  title="Sign out"
                  onClick={() => void signOut()}
                >
                  <LogOut size={14} />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-line bg-bg/80 backdrop-blur-xl lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Link href="/dashboard" aria-label="Offerly dashboard">
            <Wordmark />
          </Link>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              aria-label="Sign out"
              onClick={() => void signOut()}
            >
              <LogOut size={16} />
            </Button>
          </div>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-2">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition",
                  active ? "bg-ink text-bg" : "text-muted hover:bg-surface-2",
                )}
              >
                <Icon size={13} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="lg:pl-[236px]">
        <div className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10 lg:py-9">
          {children}
        </div>
      </main>
    </div>
  );
}

export function PreviewBadge() {
  return (
    <Badge tone="blue" dot>
      Preview data
    </Badge>
  );
}

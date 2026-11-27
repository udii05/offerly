"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { Skeleton } from "@/components/ui";
import { useData } from "@/lib/store";

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-bg p-6">
      <div className="mx-auto flex max-w-[1280px] gap-6">
        <Skeleton className="hidden h-[calc(100vh-48px)] w-[236px] lg:block" />
        <div className="flex-1 space-y-5">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-4 w-96 max-w-full" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((item) => (
              <Skeleton key={item} className="h-28" />
            ))}
          </div>
          <Skeleton className="h-[320px]" />
        </div>
      </div>
    </div>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { hydrated, sessionEmail, currentUser } = useData();

  useEffect(() => {
    if (hydrated && !sessionEmail) router.replace("/login");
  }, [hydrated, sessionEmail, router]);

  if (!hydrated) return <LoadingScreen />;
  if (!sessionEmail || !currentUser) return <LoadingScreen />;

  return <AppShell>{children}</AppShell>;
}

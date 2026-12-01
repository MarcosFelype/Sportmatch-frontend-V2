"use client";

import { Suspense, useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";

import { Sidebar } from "@/components/ui/Sidebar";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <Suspense fallback={children}>
      <PathnameShell>{children}</PathnameShell>
    </Suspense>
  );
}

function PathnameShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const previousPathname = useRef(pathname);

  useEffect(() => {
    if (previousPathname.current === pathname) {
      return;
    }

    previousPathname.current = pathname;

    const heading = document.querySelector<HTMLElement>("main h1");
    if (!heading) {
      return;
    }

    heading.tabIndex = -1;
    heading.focus();
  }, [pathname]);

  if (pathname === "/") {
    return children;
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-[1500px] flex-col bg-[#f4f5f7] shadow-[0_0_0_1px_rgba(15,23,42,0.04)] md:flex-row">
      <Sidebar />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

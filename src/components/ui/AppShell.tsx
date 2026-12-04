"use client";

import { Suspense, useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";

import { Sidebar } from "@/components/ui/Sidebar";
import { PerfilUsuarioAtualProvider } from "@/features/usuario/hooks/usePerfilUsuarioAtual";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <PerfilUsuarioAtualProvider>
      <Suspense fallback={children}>
        <PathnameShell>{children}</PathnameShell>
      </Suspense>
    </PerfilUsuarioAtualProvider>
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
    <div className="flex min-h-screen w-full flex-col bg-[#f4f5f7] md:flex-row">
      <Sidebar />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

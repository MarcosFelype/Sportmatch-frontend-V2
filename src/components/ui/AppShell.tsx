"use client";

import { Suspense, type ReactNode } from "react";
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

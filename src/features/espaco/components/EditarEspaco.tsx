"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useTipoUsuarioAtual } from "@/features/usuario/hooks/useTipoUsuarioAtual";
import { EspacoForm } from "./EspacoForm";

export function EditarEspaco({ espacoId }: { espacoId: string }) {
  const router = useRouter();
  const { tipoUsuario, carregando } = useTipoUsuarioAtual();
  const perfilPermitido = tipoUsuario === "locador";

  useEffect(() => {
    if (carregando) return;
    if (!perfilPermitido) router.replace(tipoUsuario ? "/dashboard" : "/login");
  }, [carregando, perfilPermitido, router, tipoUsuario]);

  if (carregando || !perfilPermitido) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#edf1f4] p-6">
        <p role="status" aria-live="polite" className="text-sm text-slate-600">
          Verificando permissões...
        </p>
      </main>
    );
  }

  return <EspacoForm key={espacoId} espacoId={espacoId} />;
}

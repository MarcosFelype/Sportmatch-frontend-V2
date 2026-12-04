"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useTipoUsuarioAtual } from "@/features/usuario/hooks/useTipoUsuarioAtual";
import { EspacoForm } from "./EspacoForm";

export function NovoEspaco() {
  const router = useRouter();
  const { tipoUsuario, carregando } = useTipoUsuarioAtual();
  const perfilPermitido = tipoUsuario === "locador" || tipoUsuario === "organizador";

  useEffect(() => {
    if (carregando) return;
    if (!perfilPermitido) router.replace(tipoUsuario ? "/dashboard" : "/login");
  }, [carregando, perfilPermitido, router, tipoUsuario]);

  if (carregando || !perfilPermitido) {
    return <p className="p-10 text-sm text-slate-600">Carregando...</p>;
  }

  return <EspacoForm />;
}

"use client";

import { useEffect, useState } from "react";

import type { TipoUsuario } from "@/features/usuario/types/usuario";

export const USUARIO_CHANGE_EVENT = "sportmatch-user-changed";

function ehTipoUsuario(valor: unknown): valor is TipoUsuario {
  return valor === "atleta" || valor === "organizador" || valor === "locador";
}

function obterTipoUsuarioArmazenado(): TipoUsuario | null {
  const usuarioArmazenado = window.localStorage.getItem("sportmatch-user");
  if (!usuarioArmazenado) return null;

  try {
    const usuario: unknown = JSON.parse(usuarioArmazenado);
    if (
      typeof usuario === "object" &&
      usuario !== null &&
      "tipoUsuario" in usuario &&
      ehTipoUsuario(usuario.tipoUsuario)
    ) {
      return usuario.tipoUsuario;
    }
  } catch {
    return null;
  }

  return null;
}

export function useTipoUsuarioAtual(): {
  tipoUsuario: TipoUsuario | null;
  carregando: boolean;
} {
  const [tipoUsuario, setTipoUsuario] = useState<TipoUsuario | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    function atualizarTipoUsuario() {
      setTipoUsuario(obterTipoUsuarioArmazenado());
      setCarregando(false);
    }

    atualizarTipoUsuario();
    window.addEventListener("storage", atualizarTipoUsuario);
    window.addEventListener(USUARIO_CHANGE_EVENT, atualizarTipoUsuario);

    return () => {
      window.removeEventListener("storage", atualizarTipoUsuario);
      window.removeEventListener(USUARIO_CHANGE_EVENT, atualizarTipoUsuario);
    };
  }, []);

  return { tipoUsuario, carregando };
}

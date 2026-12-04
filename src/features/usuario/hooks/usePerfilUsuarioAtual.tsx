"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

import {
  USUARIO_CHANGE_EVENT,
} from "@/features/usuario/hooks/useTipoUsuarioAtual";
import {
  obterFotoPerfilArmazenada,
  obterPerfilArmazenado,
  type PerfilArmazenado,
} from "@/features/usuario/services/perfilUsuario.service";

type PerfilUsuarioAtualContextValue = {
  perfil: PerfilArmazenado | null;
  fotoPerfilUrl: string | null;
  carregando: boolean;
  erro: string | null;
};

const PerfilUsuarioAtualContext = createContext<PerfilUsuarioAtualContextValue | null>(null);

export function PerfilUsuarioAtualProvider({ children }: { children: ReactNode }) {
  const [perfil, setPerfil] = useState<PerfilArmazenado | null>(null);
  const [fotoPerfilUrl, setFotoPerfilUrl] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const fotoAtualRef = useRef<string | null>(null);

  useEffect(() => {
    let ativo = true;
    let requestId = 0;

    function definirFotoPerfil(blob: Blob | null) {
      if (fotoAtualRef.current) {
        URL.revokeObjectURL(fotoAtualRef.current);
      }
      const novaUrl = blob ? URL.createObjectURL(blob) : null;
      fotoAtualRef.current = novaUrl;
      setFotoPerfilUrl(novaUrl);
    }

    async function carregarPerfil() {
      const idAtual = ++requestId;
      if (!window.localStorage.getItem("sportmatch-user")) {
        setPerfil(null);
        definirFotoPerfil(null);
        setErro(null);
        setCarregando(false);
        return;
      }

      setCarregando(true);
      setErro(null);
      try {
        const [perfilCarregado, foto] = await Promise.all([
          obterPerfilArmazenado(),
          obterFotoPerfilArmazenada(),
        ]);
        if (!ativo || idAtual !== requestId) return;
        setPerfil(perfilCarregado);
        definirFotoPerfil(foto);
      } catch (error) {
        if (!ativo || idAtual !== requestId) return;
        setErro(error instanceof Error ? error.message : "Não foi possível carregar o perfil.");
      } finally {
        if (ativo && idAtual === requestId) {
          setCarregando(false);
        }
      }
    }

    void carregarPerfil();
    window.addEventListener(USUARIO_CHANGE_EVENT, carregarPerfil);
    window.addEventListener("storage", carregarPerfil);

    return () => {
      ativo = false;
      requestId += 1;
      window.removeEventListener(USUARIO_CHANGE_EVENT, carregarPerfil);
      window.removeEventListener("storage", carregarPerfil);
      if (fotoAtualRef.current) {
        URL.revokeObjectURL(fotoAtualRef.current);
      }
    };
  }, []);

  return (
    <PerfilUsuarioAtualContext.Provider value={{ perfil, fotoPerfilUrl, carregando, erro }}>
      {children}
    </PerfilUsuarioAtualContext.Provider>
  );
}

export function usePerfilUsuarioAtual() {
  const context = useContext(PerfilUsuarioAtualContext);
  if (!context) {
    throw new Error("usePerfilUsuarioAtual deve ser usado dentro do PerfilUsuarioAtualProvider.");
  }
  return context;
}

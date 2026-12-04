"use client";

import { createContext, useContext } from "react";

import type { CompeticaoDetalhe } from "@/features/competicao/types/competicaoDetalhe";
import type { DadosInscricao } from "@/features/competicao/types/inscricao";

export type InscricoesContextValue = {
  competicoes: CompeticaoDetalhe[];
  inscricoesAtleta: string[];
  carregando: boolean;
  erroCarregamento: string;
  inscrever: (competicaoId: string, dados: DadosInscricao) => Promise<boolean>;
  cancelarInscricao: (competicaoId: string) => Promise<boolean>;
  removerCompeticao: (competicaoId: string) => Promise<boolean>;
  recarregarCompeticoes: () => Promise<void>;
};

export const InscricoesContext = createContext<InscricoesContextValue | null>(null);

export function useInscricoes(): InscricoesContextValue {
  const context = useContext(InscricoesContext);

  if (!context) {
    throw new Error("useInscricoes deve ser usado dentro de InscricoesProvider.");
  }

  return context;
}

"use client";

import { useInscricoes } from "@/features/competicao/hooks/useInscricoes";

export function useCompeticoesAtivas() {
  return useInscricoes().competicoes;
}

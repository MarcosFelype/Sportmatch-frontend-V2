"use client";

import { useMemo, useState } from "react";

import { useInscricoes } from "@/features/competicao/hooks/useInscricoes";
import type { CompeticaoDetalhe } from "@/features/competicao/types/competicaoDetalhe";

export type SituacaoCompeticao = "abertas" | "andamento" | "encerradas";
export type AbaPesquisa = "competicoes" | "pessoas";

function obterCidade(cidadeCompleta: string): string {
  return cidadeCompleta.split(",").at(-1)?.replace(" - AL", "").trim() ?? cidadeCompleta;
}

function correspondeBusca(competicao: CompeticaoDetalhe, termo: string): boolean {
  const texto = [
    competicao.nome,
    competicao.esporte,
    competicao.modalidade,
    competicao.categoria,
    competicao.espacoEsportivo,
    competicao.cidade,
  ]
    .join(" ")
    .toLocaleLowerCase("pt-BR");

  return texto.includes(termo.toLocaleLowerCase("pt-BR"));
}

export function usePesquisaCompeticoes() {
  const { competicoes: competicoesAtivas, carregando, erroCarregamento } = useInscricoes();
  const [busca, setBusca] = useState("");
  const [cidade, setCidade] = useState("Todas");
  const [esporte, setEsporte] = useState("Todos");
  const [tipoAcessibilidade, setTipoAcessibilidade] = useState("Todas");
  const [aba, setAba] = useState<AbaPesquisa>("competicoes");

  const opcoes = useMemo(() => ({
    cidades: ["Todas", ...new Set(competicoesAtivas.map((competicao) => obterCidade(competicao.cidade)))],
    esportes: ["Todos", ...new Set(competicoesAtivas.map((competicao) => competicao.esporte))],
    tiposAcessibilidade: [
      "Todas",
      ...new Set(competicoesAtivas.flatMap((competicao) => competicao.tiposAcessibilidade)),
    ],
  }), [competicoesAtivas]);

  const competicoes = useMemo(() => {
    return competicoesAtivas.filter((competicao) =>
      correspondeBusca(competicao, busca.trim()) &&
      (cidade === "Todas" || obterCidade(competicao.cidade) === cidade) &&
      (esporte === "Todos" || competicao.esporte === esporte) &&
      (tipoAcessibilidade === "Todas" || competicao.tiposAcessibilidade.includes(tipoAcessibilidade)),
    );
  }, [busca, cidade, esporte, competicoesAtivas, tipoAcessibilidade]);

  const porSituacao = useMemo(() => {
    return {
      abertas: competicoes.filter((competicao) => competicao.situacao === "abertas"),
      andamento: competicoes.filter((competicao) => competicao.situacao === "andamento"),
      encerradas: competicoes.filter((competicao) => competicao.situacao === "encerradas"),
    };
  }, [competicoes]);

  return {
    busca,
    setBusca,
    cidade,
    setCidade,
    esporte,
    setEsporte,
    tipoAcessibilidade,
    setTipoAcessibilidade,
    aba,
    setAba,
    opcoes,
    porSituacao,
    total: competicoes.length,
    carregando,
    erroCarregamento,
  };
}

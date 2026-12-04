"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import {
  InscricoesContext,
  type InscricoesContextValue,
} from "@/features/competicao/hooks/useInscricoes";
import { ToastInscricao } from "@/features/competicao/components/ToastInscricao";
import {
  listarCompeticoes,
  removerCompeticao as removerCompeticaoApi,
} from "@/features/competicao/services/competicao.service";
import {
  cancelarInscricaoNaCompeticao,
  inscreverNaCompeticao,
  listarInscricoesDoUsuario,
} from "@/features/competicao/services/inscricao.service";
import type { CompeticaoDetalhe } from "@/features/competicao/types/competicaoDetalhe";
import type { DadosInscricao } from "@/features/competicao/types/inscricao";
import { USUARIO_CHANGE_EVENT } from "@/features/usuario/hooks/useTipoUsuarioAtual";

type InscricoesProviderProps = {
  children: ReactNode;
};

function obterEmailDaSessao(): string | null {
  const conteudo = window.localStorage.getItem("sportmatch-user");
  if (!conteudo) return null;

  const usuario: unknown = JSON.parse(conteudo);
  if (
    typeof usuario !== "object" ||
    usuario === null ||
    !("email" in usuario) ||
    typeof usuario.email !== "string"
  ) {
    throw new Error("Os dados da sessão estão em um formato inválido.");
  }
  return usuario.email;
}

export function InscricoesProvider({ children }: InscricoesProviderProps) {
  const [competicoes, setCompeticoes] = useState<CompeticaoDetalhe[]>([]);
  const [inscricoesAtleta, setInscricoesAtleta] = useState<string[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroCarregamento, setErroCarregamento] = useState("");
  const [toastKey, setToastKey] = useState(0);
  const [toastMensagem, setToastMensagem] = useState("");
  const competicoesRef = useRef<CompeticaoDetalhe[]>([]);
  const inscricoesRef = useRef(new Set<string>());
  const participantesPorInscricaoRef = useRef(new Map<string, number>());

  const recarregarCompeticoes = useCallback(async () => {
    setCarregando(true);
    setErroCarregamento("");
    try {
      const lista = await listarCompeticoes();
      competicoesRef.current = lista;
      setCompeticoes(lista);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Não foi possível carregar as competições.";
      setErroCarregamento(message);
      throw error;
    } finally {
      setCarregando(false);
    }
  }, []);

  const recarregarInscricoes = useCallback(async () => {
    const email = obterEmailDaSessao();
    if (!email) {
      inscricoesRef.current = new Set();
      participantesPorInscricaoRef.current = new Map();
      setInscricoesAtleta([]);
      return;
    }
    const inscricoes = await listarInscricoesDoUsuario(email);
    const ids = inscricoes.map(({ competicaoId }) => competicaoId);
    inscricoesRef.current = new Set(ids);
    participantesPorInscricaoRef.current = new Map(
      inscricoes.map(({ competicaoId, integrantes }) => [
        competicaoId,
        integrantes?.length ?? 1,
      ]),
    );
    setInscricoesAtleta(ids);
  }, []);

  useEffect(() => {
    let ativo = true;
    async function carregarDados() {
      try {
        const lista = await listarCompeticoes();
        if (ativo) {
          competicoesRef.current = lista;
          setCompeticoes(lista);
          setErroCarregamento("");
        }
        try {
          await recarregarInscricoes();
        } catch (error: unknown) {
          if (ativo) {
            setErroCarregamento(
              error instanceof Error ? error.message : "Não foi possível carregar suas inscrições.",
            );
          }
        }
      } catch (error: unknown) {
        if (ativo) {
          setErroCarregamento(
            error instanceof Error ? error.message : "Não foi possível carregar os dados.",
          );
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    }
    void carregarDados();

    function atualizarSessao() {
      void recarregarInscricoes().catch((error: unknown) => {
        setErroCarregamento(
          error instanceof Error ? error.message : "Não foi possível carregar suas inscrições.",
        );
      });
    }
    window.addEventListener("storage", atualizarSessao);
    window.addEventListener(USUARIO_CHANGE_EVENT, atualizarSessao);
    return () => {
      ativo = false;
      window.removeEventListener("storage", atualizarSessao);
      window.removeEventListener(USUARIO_CHANGE_EVENT, atualizarSessao);
    };
  }, [recarregarInscricoes]);

  const inscrever = useCallback(async (
    competicaoId: string,
    dados: DadosInscricao,
  ): Promise<boolean> => {
    const competicao = competicoesRef.current.find(({ id }) => id === competicaoId);
    if (
      !competicao ||
      inscricoesRef.current.has(competicaoId) ||
      competicao.atletasInscritos >= competicao.limiteAtletas
      || (competicao.tipoCompeticao === "coletivo"
        && competicao.equipesInscritas >= competicao.limiteEquipes)
    ) {
      return false;
    }

    try {
      const email = obterEmailDaSessao();
      if (!email) throw new Error("Faça login para se inscrever em uma competição.");
      if (competicao.atletasInscritos + dados.integrantes.length > competicao.limiteAtletas) {
        throw new Error("Não há vagas suficientes para todos os integrantes da equipe.");
      }
      await inscreverNaCompeticao(competicaoId, email, competicao.valorInscricao, dados);
      inscricoesRef.current.add(competicaoId);
      participantesPorInscricaoRef.current.set(competicaoId, dados.integrantes.length);
      setInscricoesAtleta([...inscricoesRef.current]);
      const atualizadas = competicoesRef.current.map((item) =>
        item.id === competicaoId
          ? {
              ...item,
              atletasInscritos: item.atletasInscritos + dados.integrantes.length,
              equipesInscritas: item.tipoCompeticao === "coletivo"
                ? item.equipesInscritas + 1
                : item.equipesInscritas,
            }
          : item,
      );
      competicoesRef.current = atualizadas;
      setCompeticoes(atualizadas);
      setToastMensagem("Você se inscreveu com sucesso!");
      setToastKey((key) => key + 1);
      return true;
    } catch (error: unknown) {
      setToastMensagem(error instanceof Error ? error.message : "Não foi possível realizar a inscrição.");
      setToastKey((key) => key + 1);
      return false;
    }
  }, []);

  const cancelarInscricao = useCallback(async (competicaoId: string): Promise<boolean> => {
    if (!inscricoesRef.current.has(competicaoId)) return false;

    try {
      const email = obterEmailDaSessao();
      if (!email) throw new Error("Faça login para cancelar uma inscrição.");
      await cancelarInscricaoNaCompeticao(competicaoId, email);
      inscricoesRef.current.delete(competicaoId);
      const quantidadeIntegrantes =
        participantesPorInscricaoRef.current.get(competicaoId) ?? 1;
      participantesPorInscricaoRef.current.delete(competicaoId);
      setInscricoesAtleta([...inscricoesRef.current]);
      const atualizadas = competicoesRef.current.map((competicao) =>
        competicao.id === competicaoId
          ? {
              ...competicao,
              atletasInscritos: Math.max(
                0,
                competicao.atletasInscritos - quantidadeIntegrantes,
              ),
              equipesInscritas: competicao.tipoCompeticao === "coletivo"
                ? Math.max(0, competicao.equipesInscritas - 1)
                : competicao.equipesInscritas,
            }
          : competicao,
      );
      competicoesRef.current = atualizadas;
      setCompeticoes(atualizadas);
      setToastMensagem("Sua inscrição foi cancelada.");
      setToastKey((key) => key + 1);
      return true;
    } catch (error: unknown) {
      setToastMensagem(error instanceof Error ? error.message : "Não foi possível cancelar a inscrição.");
      setToastKey((key) => key + 1);
      return false;
    }
  }, []);

  const removerCompeticao = useCallback(async (competicaoId: string): Promise<boolean> => {
    try {
      await removerCompeticaoApi(competicaoId);
      const atualizadas = competicoesRef.current.filter(({ id }) => id !== competicaoId);
      competicoesRef.current = atualizadas;
      setCompeticoes(atualizadas);
      setToastMensagem("Competição removida com sucesso.");
      setToastKey((key) => key + 1);
      return true;
    } catch (error: unknown) {
      setToastMensagem(error instanceof Error ? error.message : "Não foi possível remover a competição.");
      setToastKey((key) => key + 1);
      return false;
    }
  }, []);

  useEffect(() => {
    if (toastKey === 0) return;
    const timeoutId = window.setTimeout(() => setToastKey(0), 4000);
    return () => window.clearTimeout(timeoutId);
  }, [toastKey]);

  const contextValue: InscricoesContextValue = {
    competicoes,
    inscricoesAtleta,
    carregando,
    erroCarregamento,
    inscrever,
    cancelarInscricao,
    removerCompeticao,
    recarregarCompeticoes,
  };

  return (
    <InscricoesContext.Provider value={contextValue}>
      {children}
      {toastKey > 0 && <ToastInscricao mensagem={toastMensagem} />}
    </InscricoesContext.Provider>
  );
}

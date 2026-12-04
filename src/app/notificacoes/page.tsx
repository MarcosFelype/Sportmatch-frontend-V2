"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  listarNotificacoes,
  marcarNotificacaoComoLida,
  marcarTodasNotificacoesComoLidas,
  type NotificacaoApiResponse,
} from "@/features/usuario/services/notificacao.service";

type Notificacao = {
  id: string;
  iniciais: string;
  remetente: string;
  mensagem: string;
  competicao: string;
  etiquetas: string[];
  horario: string;
  href: string;
  avatarClass: string;
  lida: boolean;
};

function formatarNotificacao(dados: NotificacaoApiResponse): Notificacao {
  const iniciais = dados.remetente
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toLocaleUpperCase("pt-BR"))
    .join("");
  const criadaEm = new Date(dados.criadaEm);
  const minutos = Math.max(0, Math.floor((Date.now() - criadaEm.getTime()) / 60_000));
  const horario = minutos < 60
    ? `${minutos} min atrás`
    : minutos < 1440
      ? `${Math.floor(minutos / 60)} hora(s) atrás`
      : `${Math.floor(minutos / 1440)} dia(s) atrás`;

  return {
    ...dados,
    iniciais: iniciais || "SM",
    horario,
    avatarClass: "bg-[#dce9ec] text-[#0b2f4f]",
  };
}

function IconeBusca() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="11" cy="11" r="6" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

function IconeNotificacao() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </svg>
  );
}

export default function NotificacoesPage() {
  const [busca, setBusca] = useState("");
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const todasLidas = notificacoes.length > 0 && notificacoes.every(({ lida }) => lida);

  useEffect(() => {
    let ativo = true;
    void listarNotificacoes()
      .then((dados) => {
        if (ativo) setNotificacoes(dados.map(formatarNotificacao));
      })
      .catch((error: unknown) => {
        if (ativo) setErro(error instanceof Error ? error.message : "Não foi possível carregar as notificações.");
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, []);

  async function marcarTodasComoLidas() {
    setErro("");
    try {
      await marcarTodasNotificacoesComoLidas();
      setNotificacoes((atuais) => atuais.map((item) => ({ ...item, lida: true })));
    } catch (error: unknown) {
      setErro(error instanceof Error ? error.message : "Não foi possível atualizar as notificações.");
    }
  }

  async function marcarComoLida(id: string) {
    const notificacao = notificacoes.find((item) => item.id === id);
    if (!notificacao || notificacao.lida) return;
    try {
      await marcarNotificacaoComoLida(id);
      setNotificacoes((atuais) =>
        atuais.map((item) => item.id === id ? { ...item, lida: true } : item),
      );
    } catch (error: unknown) {
      setErro(error instanceof Error ? error.message : "Não foi possível atualizar a notificação.");
    }
  }

  const notificacoesFiltradas = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");
    if (!termo) return notificacoes;

    return notificacoes.filter((notificacao) =>
      [
        notificacao.remetente,
        notificacao.mensagem,
        notificacao.competicao,
        ...notificacao.etiquetas,
      ]
        .join(" ")
        .toLocaleLowerCase("pt-BR")
        .includes(termo),
    );
  }, [busca, notificacoes]);

  return (
    <main className="min-h-screen bg-[#e5ebef] p-5 text-[#0b2f4f] sm:p-8 lg:p-10">
      <div className="w-full">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-xl font-bold sm:text-2xl">Notificações Recentes</h1>
          <div className="flex items-center gap-2">
            <label className="relative block">
              <span className="sr-only">Buscar notificações</span>
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[#64748b]">
                <IconeBusca />
              </span>
              <input
                type="search"
                value={busca}
                onChange={(event) => setBusca(event.target.value)}
                placeholder="Buscar rachas, campeonatos..."
                className="min-h-11 w-[min(60vw,270px)] rounded-xl border border-[#94a3b8] bg-white pl-9 pr-3 text-xs text-[#0b2f4f] placeholder:text-[#64748b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]"
              />
            </label>
            <Link
              href="/notificacoes"
              aria-label="Notificações"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[#d7e0e8] bg-white text-[#0b2f4f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]"
            >
              <IconeNotificacao />
            </Link>
          </div>
        </header>

        <section
          aria-labelledby="notificacoes-relevantes-titulo"
          className="rounded-2xl border border-[#d7e0e8] bg-white p-5 shadow-sm sm:p-7"
        >
          {erro ? (
            <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
              {erro}
            </p>
          ) : null}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2
              id="notificacoes-relevantes-titulo"
              className="text-base font-bold text-[#0b2f4f] sm:text-lg"
            >
              Notificações relevantes para você
            </h2>
            <button
              type="button"
              onClick={() => void marcarTodasComoLidas()}
              disabled={todasLidas || carregando || notificacoes.length === 0}
              className="min-h-11 rounded-lg px-2 text-sm font-semibold text-[#c2410c] hover:bg-[#fff7f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] disabled:cursor-default disabled:text-[#64748b]"
            >
              {todasLidas ? "Todas as notificações foram lidas" : "Marcar todas como lidas"}
            </button>
          </div>

          {carregando ? (
            <p role="status" className="py-5 text-sm text-[#475569]">Carregando notificações...</p>
          ) : notificacoesFiltradas.length > 0 ? (
            <ul aria-label="Lista de notificações" className="divide-y divide-[#e2e8f0]">
              {notificacoesFiltradas.map((notificacao) => (
                <li
                  key={notificacao.id}
                  className="py-4 first:pt-1 last:pb-1"
                >
                  <article className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start gap-3">
                        <div
                          aria-hidden="true"
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${notificacao.avatarClass}`}
                        >
                          {notificacao.iniciais}
                        </div>
                        <p className="pt-1 text-sm leading-5 text-[#64748b]">
                          <span className="font-semibold text-[#0b2f4f]">
                            {notificacao.remetente}
                          </span>{" "}
                          {notificacao.mensagem}
                        </p>
                      </div>

                      <div className="ml-[52px] mt-2">
                        <Link
                          href={notificacao.href}
                          onClick={() => void marcarComoLida(notificacao.id)}
                          className="text-xs font-semibold text-[#0b2f4f] hover:text-[#c2410c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]"
                        >
                          {notificacao.competicao}
                        </Link>
                        <ul aria-label="Detalhes" className="mt-1.5 flex flex-wrap gap-1.5">
                          {notificacao.etiquetas.map((etiqueta) => (
                            <li
                              key={etiqueta}
                              className="rounded-full bg-[#edf1f4] px-2 py-1 text-[10px] font-medium text-[#334155]"
                            >
                              {etiqueta}
                            </li>
                          ))}
                        </ul>
                        {notificacao.href !== "/dashboard" ? (
                          <Link
                            href={notificacao.href}
                            onClick={() => void marcarComoLida(notificacao.id)}
                            className="mt-1.5 inline-flex min-h-8 items-center gap-1 text-xs font-semibold text-[#0b2f4f] hover:text-[#c2410c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]"
                          >
                            Ver mais
                            <span aria-hidden="true" className="text-sm text-[#c2410c]">→</span>
                          </Link>
                        ) : null}
                      </div>
                    </div>
                    <time className="shrink-0 text-xs text-[#64748b] sm:pt-2">
                      {notificacao.horario}
                    </time>
                  </article>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl bg-[#f8fafc] px-4 py-5 text-sm text-[#475569]">
              Nenhuma notificação encontrada para essa busca.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

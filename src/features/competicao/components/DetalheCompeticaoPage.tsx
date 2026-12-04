/* eslint-disable jsx-a11y/no-noninteractive-tabindex -- Content headings and rows are focus stops for sequential screen-reader access. */
"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { useInscricoes } from "@/features/competicao/hooks/useInscricoes";
import { InscricaoCompeticaoForm } from "@/features/competicao/components/InscricaoCompeticaoForm";
import type { CompeticaoDetalhe } from "@/features/competicao/types/competicaoDetalhe";
import { espacoService, type EspacoApiResponse } from "@/features/espaco/services/espaco.service";
import { urlDaApi } from "@/lib/http";

type ResultadoEspaco = {
  id: string;
  espaco: EspacoApiResponse | null;
  erro: string | null;
};

function LinhaDetalhe({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div
      tabIndex={0}
      className="flex flex-wrap gap-x-2 gap-y-1 text-sm leading-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
    >
      <dt className="font-bold text-[#0b2f4f]">{rotulo}:</dt>
      <dd className="text-[#475569]">{valor}</dd>
    </div>
  );
}

function SecaoEspacoCompeticao({
  carregando,
  erro,
  espaco,
}: {
  carregando: boolean;
  erro: string | null;
  espaco: EspacoApiResponse | null;
}) {
  return (
    <section
      aria-labelledby="espaco-competicao-titulo"
      className="overflow-hidden rounded-2xl border border-[#d7e0e8] bg-white shadow-sm"
    >
      <h2 id="espaco-competicao-titulo" tabIndex={0} className="px-5 pt-5 text-lg font-bold text-[#0b2f4f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2">
        Espaço esportivo
      </h2>
      {carregando ? (
        <p role="status" className="p-5 text-sm text-[#475569]">
          Carregando dados do espaço...
        </p>
      ) : erro ? (
        <p role="alert" className="p-5 text-sm font-medium text-red-700">
          {erro}
        </p>
      ) : espaco ? (
        <>
          <div className="relative mt-3 h-36 bg-slate-100">
            <Image
              src={espaco.imagemUrl ? urlDaApi(espaco.imagemUrl) : "/volei_praia_imagem.svg"}
              alt={espaco.descricaoImagem || `Imagem de ${espaco.nome}`}
              fill
              sizes="(max-width: 640px) 100vw, 40vw"
              className="object-cover"
              unoptimized={Boolean(espaco.imagemUrl)}
            />
          </div>
          <div className="space-y-4 p-5">
            <div>
              <h3 tabIndex={0} className="text-base font-bold text-[#0b2f4f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]">
                {espaco.nome}
              </h3>
              <p className="mt-1 text-sm text-[#475569]">
                {espaco.tiposEspaco.join(", ") || "Tipo de espaço não informado"}
              </p>
            </div>
            <section aria-labelledby="acessibilidade-espaco-competicao">
              <h3 id="acessibilidade-espaco-competicao" className="mb-1 text-sm font-bold text-[#0b2f4f]">
                Recursos de acessibilidade
              </h3>
              {espaco.caracteristicasAcessibilidade.length > 0 ? (
                <ul className="list-inside list-disc space-y-1 text-sm leading-6 text-[#475569]">
                  {espaco.caracteristicasAcessibilidade.map((caracteristica) => (
                    <li key={caracteristica}>{caracteristica}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#475569]">Nenhum recurso de acessibilidade informado.</p>
              )}
            </section>
            <section aria-labelledby="endereco-espaco-competicao">
              <h3 id="endereco-espaco-competicao" className="mb-2 text-sm font-bold text-[#0b2f4f]">
                Endereço e localização
              </h3>
              <dl className="space-y-2">
                <LinhaDetalhe rotulo="Endereço" valor={espaco.endereco || "Não informado"} />
                <LinhaDetalhe rotulo="Bairro" valor={espaco.bairro || "Não informado"} />
                <LinhaDetalhe rotulo="Cidade" valor={espaco.cidade || "Não informado"} />
                <LinhaDetalhe rotulo="Estado" valor={espaco.estado || "Não informado"} />
                <LinhaDetalhe rotulo="CEP" valor={espaco.cep || "Não informado"} />
              </dl>
            </section>
          </div>
        </>
      ) : null}
    </section>
  );
}

function CardCronograma({ competicao }: { competicao: CompeticaoDetalhe }) {
  const etapas = [
    { titulo: "Início das inscrições", data: competicao.dataInicioInscricoes },
    { titulo: "Término das inscrições", data: competicao.dataFimInscricoes },
    {
      titulo: "Início da competição",
      data: `${competicao.dataInicio} · ${competicao.horarioInicio}`,
      destaque: true,
    },
    {
      titulo: "Término da competição",
      data: `${competicao.dataFim} · ${competicao.horarioFim}`,
    },
  ];

  return (
    <section
      aria-labelledby="cronograma-titulo"
      className="rounded-2xl border border-[#d7e0e8] bg-white p-5 shadow-sm"
    >
      <h2 id="cronograma-titulo" tabIndex={0} className="mb-5 text-lg font-bold text-[#0b2f4f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2">
        Cronograma
      </h2>
      <ol className="space-y-4">
        {etapas.map((etapa) => (
          <li
            key={etapa.titulo}
            aria-label={`${etapa.titulo}: ${etapa.data}`}
            tabIndex={0}
            className="flex items-start gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
          >
            <span
              aria-hidden="true"
              className={[
                "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                etapa.destaque
                  ? "bg-[#c2410c] text-white"
                  : "bg-[#e7edf1] text-[#0b2f4f]",
              ].join(" ")}
            >
              <span className="h-2.5 w-2.5 rounded-sm border-2 border-current" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#334155]">{etapa.titulo}</p>
              <p className="mt-0.5 text-sm text-[#475569]">{etapa.data}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function DetalheCompeticaoPage({ competicaoId }: { competicaoId: string }) {
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const {
    competicoes,
    inscricoesAtleta,
    inscrever,
    cancelarInscricao,
    carregando,
    erroCarregamento,
  } = useInscricoes();
  const competicao = useMemo(
    () => competicoes.find(({ id }) => id === competicaoId),
    [competicaoId, competicoes],
  );
  const [resultadoEspaco, setResultadoEspaco] = useState<ResultadoEspaco | null>(null);
  const espacoId = competicao?.espacoId;
  const fecharFormulario = useCallback(() => setMostrarFormulario(false), []);

  useEffect(() => {
    if (!espacoId) return;

    let ativo = true;
    espacoService
      .listar()
      .then((espacos) => {
        if (!ativo) return;
        const espaco = espacos.find(({ id }) => id === espacoId) ?? null;
        setResultadoEspaco({
          id: espacoId,
          espaco,
          erro: espaco ? null : "Não encontramos os dados do espaço esportivo desta competição.",
        });
      })
      .catch((error: unknown) => {
        if (!ativo) return;
        setResultadoEspaco({
          id: espacoId,
          espaco: null,
          erro: error instanceof Error
            ? error.message
            : "Não foi possível carregar os dados do espaço esportivo.",
        });
      });

    return () => {
      ativo = false;
    };
  }, [espacoId]);

  if (!competicao && carregando) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#e7edf1] p-6">
        <p role="status" className="text-sm text-[#475569]">Carregando competição...</p>
      </main>
    );
  }

  if (!competicao) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#e7edf1] p-6">
        <section className="max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-[#0b2f4f]">
            Competição não encontrada
          </h1>
          <p className="mt-3 text-[#475569]">
            {erroCarregamento || "Não encontramos esse evento. Volte à lista para escolher outra competição."}
          </p>
          <Link
            href="/dashboard"
            className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-[#c2410c] px-5 font-semibold text-white hover:bg-[#9a3412] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-200"
          >
            Voltar às competições
          </Link>
        </section>
      </main>
    );
  }

  const atletaInscrito = inscricoesAtleta.includes(competicao.id);
  const tipoCompeticao = competicao.tipoCompeticao
    ?? (competicao.atletasPorEquipe.minimo === 1 && competicao.atletasPorEquipe.maximo === 1
      ? "individual"
      : "coletivo");
  const competicaoColetiva = tipoCompeticao === "coletivo";
  const inscricoesEsgotadas =
    competicao.atletasInscritos >= competicao.limiteAtletas
    || (competicaoColetiva && competicao.equipesInscritas >= competicao.limiteEquipes);
  const resumoQuantidadeInscritos = competicaoColetiva
    ? `${competicao.equipesInscritas} de ${competicao.limiteEquipes} equipes inscritas`
    : `${competicao.atletasInscritos} de ${competicao.limiteAtletas} atletas inscritos`;
  const resultadoEspacoAtual = resultadoEspaco?.id === competicao.espacoId
    ? resultadoEspaco
    : null;
  const minimoEquipe = Math.max(1, competicao.atletasPorEquipe.minimo);
  const vagasInsuficientesParaEquipe =
    competicaoColetiva
    && competicao.limiteAtletas - competicao.atletasInscritos < minimoEquipe;

  return (
    <main className="min-h-screen bg-[#e7edf1] px-4 py-6 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="order-1 flex items-center gap-3">
            <Link
              href="/dashboard"
              aria-label="Voltar ao dashboard"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-xl text-[#0b2f4f] hover:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-200"
            >
              <span aria-hidden="true">←</span>
            </Link>
            <h1 className="text-2xl font-bold text-[#0b2f4f] sm:text-3xl">
              {competicao.nome}
            </h1>
          </div>
          <div className="order-2 flex flex-wrap items-center gap-2 sm:order-2 sm:ml-auto">
            <Link
              href={`/competicoes/${competicao.id}/editar`}
              aria-label={`Editar competição: ${competicao.nome}`}
              className="inline-flex min-h-11 items-center rounded-lg border border-[#c2410c] bg-white px-4 text-sm font-semibold text-[#9a3412] hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9a3412] focus-visible:ring-offset-2"
            >
              Editar
            </Link>
            <Link
              href={`/competicoes/${competicao.id}/remover`}
              aria-label={`Remover competição: ${competicao.nome}`}
              className="inline-flex min-h-11 items-center rounded-lg border border-red-700 bg-white px-4 text-sm font-semibold text-red-800 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-800 focus-visible:ring-offset-2"
            >
              Remover
            </Link>
          </div>
          <div
            role="group"
            tabIndex={0}
            aria-label={`Resumo da competição: ${resumoQuantidadeInscritos}. Valor: ${competicao.valorInscricao === 0 ? "gratuito" : `R$ ${competicao.valorInscricao.toFixed(2).replace(".", ",")}`}.`}
            className="order-2 flex items-center gap-3 text-sm font-semibold sm:order-2 sm:ml-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
          >
            <span className="rounded-full bg-[#fef3c7] px-3 py-2 text-[#713f12]">
              {competicaoColetiva
                ? `${competicao.equipesInscritas}/${competicao.limiteEquipes} equipes`
                : `${competicao.atletasInscritos}/${competicao.limiteAtletas} atletas`}
            </span>
            <span aria-hidden="true" className="text-[#166534]">
              {competicao.valorInscricao === 0
                ? "Gratuito"
                : `R$ ${competicao.valorInscricao.toFixed(2).replace(".", ",")}`}
            </span>
          </div>
        </header>

        <div className="relative mb-6 aspect-[1100/406] overflow-hidden rounded-2xl">
          <Image
            src={competicao.imagemUrl ? urlDaApi(competicao.imagemUrl) : "/volei_praia_imagem.svg"}
            alt={competicao.descricaoImagem || `Imagem da competição ${competicao.nome}`}
            fill
            tabIndex={0}
            priority
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 90vw, 1152px"
            className="object-cover focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#c2410c]"
            unoptimized={Boolean(competicao.imagemUrl)}
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b2f4f]/70 to-transparent px-6 pb-5 pt-12 text-white">
            <p className="text-sm font-semibold">{competicao.modalidade}</p>
            <p className="text-lg font-bold">{competicao.endereco + "," +competicao.cidade}</p>
          </div>
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_0.9fr]">
          <div className="grid gap-5">
            <section
              aria-labelledby="detalhes-evento"
              className="rounded-2xl border border-[#d7e0e8] bg-white p-5 shadow-sm sm:p-6"
            >
              <h2 id="detalhes-evento" tabIndex={0} className="mb-4 flex items-center gap-3 text-lg font-bold text-[#0b2f4f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2">
                <span aria-hidden="true" className="h-4 w-4 rounded-sm bg-[#c2410c]" />
                Detalhes do Evento
              </h2>
              <dl className="space-y-1.5">
                <LinhaDetalhe
                  rotulo="Tipo de competição"
                  valor={tipoCompeticao === "individual" ? "Individual" : "Coletivo"}
                />
                <LinhaDetalhe rotulo="Esporte" valor={competicao.esporte} />
                <LinhaDetalhe rotulo="Modalidade" valor={competicao.modalidade} />
                <LinhaDetalhe rotulo="Categoria" valor={competicao.categoria} />
                <LinhaDetalhe rotulo="Subcategoria" valor={competicao.subcategoria} />
                <LinhaDetalhe rotulo="Formato da competição" valor={competicao.formato} />
                <LinhaDetalhe
                  rotulo="Tipos de acessibilidade"
                  valor={competicao.tiposAcessibilidade.join(", ")}
                />
                {tipoCompeticao === "individual" ? (
                  <LinhaDetalhe rotulo="Quantidade de vagas" valor={String(competicao.limiteAtletas)} />
                ) : (
                  <>
                    <LinhaDetalhe rotulo="Máximo de atletas por equipe" valor={String(competicao.atletasPorEquipe.maximo)} />
                    <LinhaDetalhe rotulo="Mínimo de atletas por equipe" valor={String(competicao.atletasPorEquipe.minimo)} />
                  </>
                )}
              </dl>
            </section>
            <CardCronograma competicao={competicao} />
          </div>

          <SecaoEspacoCompeticao
            carregando={Boolean(competicao.espacoId) && !resultadoEspacoAtual}
            erro={resultadoEspacoAtual?.erro
              ?? (!competicao.espacoId ? "Esta competição não possui um espaço esportivo vinculado." : null)}
            espaco={resultadoEspacoAtual?.espaco ?? null}
          />
        </div>

        {inscricoesEsgotadas && !atletaInscrito && (
          <p role="status" className="mt-6 rounded-lg bg-[#fff1f2] px-4 py-3 text-center text-sm font-semibold text-[#9f1239]">
            Este evento já está com todas as inscrições preenchidas.
          </p>
        )}
        {!inscricoesEsgotadas && vagasInsuficientesParaEquipe && !atletaInscrito && (
          <p role="status" className="mt-6 rounded-lg bg-[#fff1f2] px-4 py-3 text-center text-sm font-semibold text-[#9f1239]">
            Não há vagas suficientes para uma equipe completa.
          </p>
        )}
        <button
          type="button"
          aria-label={`${atletaInscrito ? "Cancelar inscrição" : inscricoesEsgotadas || vagasInsuficientesParaEquipe ? "Vagas insuficientes" : "Inscrever-se"} na competição ${competicao.nome}`}
          disabled={!atletaInscrito && (inscricoesEsgotadas || vagasInsuficientesParaEquipe)}
          onClick={() =>
            atletaInscrito
              ? cancelarInscricao(competicao.id)
              : setMostrarFormulario(true)
          }
          className="mt-6 min-h-12 w-full rounded-lg bg-[#c2410c] px-5 font-semibold text-white hover:bg-[#9a3412] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-200 disabled:cursor-not-allowed disabled:bg-[#64748b] disabled:hover:bg-[#64748b]"
        >
          {atletaInscrito
            ? "Cancelar inscrição"
            : inscricoesEsgotadas
              ? "Inscrições esgotadas"
              : vagasInsuficientesParaEquipe
                ? "Vagas insuficientes"
              : "Inscreva-se na Competição"}
        </button>
        {mostrarFormulario && !atletaInscrito ? (
          <InscricaoCompeticaoForm
            competicao={competicao}
            onCancel={fecharFormulario}
            onSubmit={(dados) => inscrever(competicao.id, dados)}
          />
        ) : null}
      </div>
    </main>
  );
}

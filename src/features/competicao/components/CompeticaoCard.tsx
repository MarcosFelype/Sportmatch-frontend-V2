/* eslint-disable jsx-a11y/no-noninteractive-tabindex -- The card itself is a named focus stop for screen-reader users. */
import Image from "next/image";
import Link from "next/link";
import { useCallback, useId, useState } from "react";

import { useInscricoes } from "@/features/competicao/hooks/useInscricoes";
import { InscricaoCompeticaoForm } from "@/features/competicao/components/InscricaoCompeticaoForm";
import type { CompeticaoDetalhe } from "@/features/competicao/types/competicaoDetalhe";
import { urlDaApi } from "@/lib/http";

type CompeticaoCardProps = {
  competicao: CompeticaoDetalhe;
  compactoDashboard?: boolean;
};

function IconeInfo({ tipo }: { tipo: "participantes" | "calendario" | "horario" | "local" }) {
  const paths = {
    participantes: (
      <>
        <circle cx="9" cy="8" r="3" />
        <circle cx="17" cy="9" r="2" />
        <path d="M3 19a6 6 0 0 1 12 0M15 15a4 4 0 0 1 6 3" />
      </>
    ),
    calendario: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 3v4m10-4v4M3 10h18" />
      </>
    ),
    horario: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    local: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-3.5 w-3.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[tipo]}
    </svg>
  );
}

function formatarData(data: string): string {
  const [dia, mes, ano] = data.split("/");
  return dia && mes && ano ? `${dia}/${mes}/${ano}` : data;
}

export function CompeticaoCard({ competicao, compactoDashboard = false }: CompeticaoCardProps) {
  const nomeId = useId();
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const { inscricoesAtleta, inscrever, cancelarInscricao } = useInscricoes();
  const fecharFormulario = useCallback(() => setMostrarFormulario(false), []);
  const atletaInscrito = inscricoesAtleta.includes(competicao.id);
  const coletiva = competicao.tipoCompeticao
    ? competicao.tipoCompeticao === "coletivo"
    : competicao.atletasPorEquipe.minimo > 1 || competicao.atletasPorEquipe.maximo > 1;
  const inscricoesEsgotadas =
    competicao.atletasInscritos >= competicao.limiteAtletas
    || (coletiva && competicao.equipesInscritas >= competicao.limiteEquipes);
  const minimoEquipe = Math.max(1, competicao.atletasPorEquipe.minimo);
  const vagasRestantes = competicao.limiteAtletas - competicao.atletasInscritos;
  const vagasInsuficientesParaEquipe = coletiva && vagasRestantes < minimoEquipe;
  const tiposAcessibilidade = competicao.tiposAcessibilidade.filter(Boolean);
  const descricaoAcessibilidade = tiposAcessibilidade.length > 0
    ? `Tipos de acessibilidade: ${tiposAcessibilidade.join(", ")}`
    : "";
  const valor = competicao.valorInscricao === 0
    ? "Gratuito"
    : `R$ ${competicao.valorInscricao.toFixed(2).replace(".", ",")}`;

  return (
    <article
      aria-labelledby={nomeId}
      tabIndex={0}
      className="w-full max-w-[320px] rounded-lg bg-white p-2 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
    >
      <Link
        href={`/competicoes/${competicao.id}`}
        aria-label={[
          competicao.nome,
          competicao.imagemUrl ? competicao.descricaoImagem : "",
          descricaoAcessibilidade,
          `Ver detalhes da competição ${competicao.nome}`,
        ].filter(Boolean).join(". ")}
        className="group block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]"
      >
        <div className="relative aspect-[1100/406] overflow-hidden rounded-md">
          <Image
            src={competicao.imagemUrl ? urlDaApi(competicao.imagemUrl) : "/volei_praia_imagem.svg"}
            alt={competicao.imagemUrl
              ? competicao.descricaoImagem || `Imagem da competição ${competicao.nome}`
              : "Imagem ilustrativa da competição"}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1100px) 35vw, 25vw"
            className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
            unoptimized={Boolean(competicao.imagemUrl)}
          />
          <span
            aria-label={coletiva
              ? `${competicao.equipesInscritas} de ${competicao.limiteEquipes} equipes inscritas`
              : `${competicao.atletasInscritos} de ${competicao.limiteAtletas} atletas inscritos`}
            className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold text-[#0b2f4f]"
          >
            <IconeInfo tipo="participantes" />
            {coletiva
              ? `${competicao.equipesInscritas}/${competicao.limiteEquipes} equipes`
              : `${competicao.atletasInscritos}/${competicao.limiteAtletas} atletas`}
          </span>
        </div>

        <div className="mt-2 flex items-start justify-between gap-2">
          <h3 id={nomeId} className="line-clamp-1 text-sm font-semibold text-[#0b2f4f] group-hover:text-[#9a3412]">
            {competicao.nome}
          </h3>
          <span className="shrink-0 rounded-full bg-[#e8f0ea] px-2 py-1 text-[9px] font-medium text-[#24543b]">
            {valor}
          </span>
        </div>

        <ul aria-label="Modalidade e categoria" className="mt-2 flex flex-wrap gap-1.5">
          {Array.from(new Set([competicao.esporte, competicao.modalidade, competicao.categoria])).map((tag) => (
            <li
              key={tag}
              className="max-w-full truncate rounded-full bg-[#e8e8e8] px-2 py-1 text-[10px] font-medium text-[#334155]"
            >
              {tag}
            </li>
          ))}
        </ul>

        {descricaoAcessibilidade ? (
          <p
            aria-label={descricaoAcessibilidade}
            className="mt-2 rounded-md border border-[#c2410c]/30 bg-[#fff7ed] px-2 py-1.5 text-[11px] font-bold leading-4 text-[#7c2d12]"
          >
            {descricaoAcessibilidade}
          </p>
        ) : null}

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] leading-4 text-[#0b2f4f]">
          <span className="inline-flex items-center gap-1">
            <IconeInfo tipo="calendario" />
            {formatarData(competicao.dataInicio)}
          </span>
          <span className="inline-flex items-center gap-1">
            <IconeInfo tipo="horario" />
            {competicao.horarioInicio} - {competicao.horarioFim}
          </span>
        </div>

        <p className="mt-2 flex items-center gap-1 text-[10px] leading-4 text-[#0b2f4f]">
          <IconeInfo tipo="local" />
          <span className="line-clamp-1">{competicao.espacoEsportivo}</span>
        </p>

        <span className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#0b2f4f] transition hover:text-[#7c2d12] focus-visible:rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2">
          Ver mais
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-5 w-5 text-[#f39a4f]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 12h15M13 5l7 7-7 7" />
          </svg>
        </span>
      </Link>
      {!compactoDashboard && inscricoesEsgotadas && !atletaInscrito && (
        <p className="mt-1 text-xs font-semibold text-[#9f1239]">
          Todas as inscrições estão preenchidas.
        </p>
      )}
      {!compactoDashboard && !inscricoesEsgotadas && vagasInsuficientesParaEquipe && !atletaInscrito && (
        <p className="mt-1 text-xs font-semibold text-[#9f1239]">
          Não há vagas suficientes para uma equipe completa.
        </p>
      )}
      {!compactoDashboard && <button
        type="button"
        aria-label={`${atletaInscrito ? "Cancelar inscrição" : inscricoesEsgotadas || vagasInsuficientesParaEquipe ? "Vagas insuficientes" : "Inscrever-se"} na competição ${competicao.nome}`}
        disabled={!atletaInscrito && (inscricoesEsgotadas || vagasInsuficientesParaEquipe)}
        onClick={() =>
          atletaInscrito
            ? cancelarInscricao(competicao.id)
            : setMostrarFormulario(true)
        }
        className="mt-1 min-h-11 w-full rounded-md bg-[#c2410c] px-3 text-xs font-semibold text-white hover:bg-[#9a3412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#64748b] disabled:hover:bg-[#64748b]"
      >
        {atletaInscrito
          ? "Cancelar inscrição"
          : inscricoesEsgotadas
            ? "Inscrições esgotadas"
            : vagasInsuficientesParaEquipe
              ? "Vagas insuficientes"
            : "Inscrever-se"}
      </button>}
      {mostrarFormulario && !atletaInscrito ? (
        <InscricaoCompeticaoForm
          competicao={competicao}
          onCancel={fecharFormulario}
          onSubmit={(dados) => inscrever(competicao.id, dados)}
        />
      ) : null}
    </article>
  );
}

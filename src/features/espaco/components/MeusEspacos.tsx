/* eslint-disable jsx-a11y/no-noninteractive-tabindex -- Static card content is focusable so Windows Narrator can read it with Tab. */
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useTipoUsuarioAtual } from "@/features/usuario/hooks/useTipoUsuarioAtual";
import { urlDaApi } from "@/lib/http";
import {
  espacoService,
  type EspacoApiResponse,
} from "../services/espaco.service";

function resumoAcessivelEspaco(espaco: EspacoApiResponse): string {
  const acessibilidade = espaco.caracteristicasAcessibilidade.length > 0
    ? espaco.caracteristicasAcessibilidade.join(", ")
    : "não informada";

  return [
    `Espaço esportivo: ${espaco.nome}`,
    `Tipo de espaço: ${espaco.tiposEspaco.join(", ")}`,
    `Esportes disponíveis: ${espaco.esportesSuportados.join(", ")}`,
    `Descrição: ${espaco.descricao}`,
    `Endereço e bairro: ${espaco.endereco}, ${espaco.bairro}`,
    `Cidade e estado: ${espaco.cidade}, ${espaco.estado}`,
    `CEP: ${espaco.cep}`,
    `Acessibilidade: ${acessibilidade}`,
  ].join(". ");
}

export function MeusEspacos() {
  const router = useRouter();
  const { tipoUsuario, carregando } = useTipoUsuarioAtual();
  const [espacos, setEspacos] = useState<EspacoApiResponse[]>([]);
  const [carregandoEspacos, setCarregandoEspacos] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (carregando) return;

    if (tipoUsuario !== "locador") {
      router.replace(tipoUsuario ? "/dashboard" : "/login");
      return;
    }

    let ativo = true;
    espacoService
      .listarMeus()
      .then((resultado) => {
        if (ativo) setEspacos(resultado);
      })
      .catch((error: unknown) => {
        if (ativo) {
          setErro(
            error instanceof Error
              ? error.message
              : "Não foi possível carregar seus espaços esportivos.",
          );
        }
      })
      .finally(() => {
        if (ativo) setCarregandoEspacos(false);
      });

    return () => {
      ativo = false;
    };
  }, [carregando, tipoUsuario, router]);

  if (carregando || tipoUsuario !== "locador") {
    return <p className="p-10 text-sm text-slate-600">Carregando...</p>;
  }

  return (
    <main className="min-h-screen bg-[#edf1f4] p-6 text-[#1e2a36] md:p-10">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-[-0.06em]">Meus espaços</h1>
          <p className="mt-2 text-[#5d6875]">
            Gerencie os espaços esportivos cadastrados por você.
          </p>
        </div>
        <Link
          href="/espacos/novo"
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#f39a4f] px-5 font-semibold text-white transition hover:bg-[#e88c35] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f5cba7]/60"
        >
          Cadastrar espaço
        </Link>
      </header>

      {erro ? (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800"
        >
          {erro}
        </div>
      ) : null}

      {carregandoEspacos ? (
        <p className="text-sm text-[#5d6875]">Carregando seus espaços...</p>
      ) : espacos.length === 0 && !erro ? (
        <section className="rounded-2xl border border-[#e3e7eb] bg-white px-6 py-12 text-center shadow-sm">
          <h2 className="text-xl font-bold text-[#1e2a36]">
            Você ainda não cadastrou espaços
          </h2>
          <p className="mt-2 text-sm text-[#5d6875]">
            Cadastre seu primeiro espaço esportivo para começar.
          </p>
          <Link
            href="/espacos/novo"
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#f39a4f] px-5 font-semibold text-white transition hover:bg-[#e88c35]"
          >
            Cadastrar primeiro espaço
          </Link>
        </section>
      ) : (
        <section
          aria-label="Espaços esportivos cadastrados por você"
          className="grid gap-6 md:grid-cols-2 xl:grid-cols-3"
        >
          {espacos.map((espaco) => (
            <article
              key={espaco.id}
              tabIndex={0}
              aria-label={resumoAcessivelEspaco(espaco)}
              className="rounded-2xl border border-[#e3e7eb] bg-white p-6 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
            >
              {espaco.imagemUrl ? (
                <Image
                  src={urlDaApi(espaco.imagemUrl)}
                  alt={espaco.descricaoImagem || `Imagem de capa de ${espaco.nome}`}
                  width={720}
                  height={405}
                  tabIndex={0}
                  unoptimized
                  className="mb-5 h-44 w-full rounded-xl object-cover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
                />
              ) : null}
              <h2
                tabIndex={0}
                className="text-xl font-bold text-[#0b2f4f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
              >
                {espaco.nome}
              </h2>
              <p
                tabIndex={0}
                className="mt-3 text-sm text-[#5d6875] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
              >
                <span className="sr-only">Tipo de espaço: </span>
                {espaco.tiposEspaco.join(", ")}
              </p>
              <ul
                aria-label={`Esportes disponíveis no espaço ${espaco.nome}`}
                className="mt-3 flex flex-wrap gap-1.5"
              >
                {espaco.esportesSuportados.map((esporte) => (
                  <li
                    key={esporte}
                    tabIndex={0}
                    className="rounded-full bg-[#fff2e7] px-3 py-1 text-xs font-semibold text-[#9a3412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
                  >
                    <span className="sr-only">Esporte disponível: </span>
                    {esporte}
                  </li>
                ))}
              </ul>
              <section
                aria-labelledby={`descricao-${espaco.id}`}
                className="mt-4"
              >
                <h3 id={`descricao-${espaco.id}`} className="sr-only">
                  Descrição do espaço
                </h3>
                <p
                  tabIndex={0}
                  className="line-clamp-3 text-sm leading-6 text-[#475569] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
                >
                  <span className="sr-only">Descrição do espaço: </span>
                  {espaco.descricao}
                </p>
              </section>
              <section
                aria-labelledby={`endereco-${espaco.id}`}
                className="mt-5"
              >
                <h3 id={`endereco-${espaco.id}`} className="sr-only">
                  Endereço e localização
                </h3>
                <dl className="space-y-1 border-t border-[#e9edf1] pt-4 text-sm text-[#5d6875]">
                  <div
                    tabIndex={0}
                    className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
                  >
                    <dt className="sr-only">Endereço e bairro</dt>
                    <dd className="font-medium text-[#1e2a36]">
                      {espaco.endereco}, {espaco.bairro}
                    </dd>
                  </div>
                  <div
                    tabIndex={0}
                    className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
                  >
                    <dt className="sr-only">Cidade e estado</dt>
                    <dd>
                      {espaco.cidade}, {espaco.estado}
                    </dd>
                  </div>
                  <div
                    tabIndex={0}
                    className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
                  >
                    <dt className="sr-only">CEP</dt>
                    <dd>CEP {espaco.cep}</dd>
                  </div>
                </dl>
              </section>
              {espaco.caracteristicasAcessibilidade.length > 0 ? (
                <section
                  aria-labelledby={`acessibilidade-${espaco.id}`}
                  className="mt-4"
                >
                  <h3 id={`acessibilidade-${espaco.id}`} className="sr-only">
                    Recursos de acessibilidade
                  </h3>
                  <p
                    tabIndex={0}
                    className="text-base leading-6 text-[#334155] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
                  >
                    <span className="font-semibold text-[#163b2b]">Acessibilidade: </span>
                    {espaco.caracteristicasAcessibilidade.join(", ")}
                  </p>
                </section>
              ) : null}
              <Link
                href={`/espacos/${encodeURIComponent(espaco.id)}`}
                aria-label={`Ver mais sobre o espaço ${espaco.nome}`}
                className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#0b2f4f] transition hover:text-[#7c2d12] focus-visible:rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
              >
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
              </Link>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

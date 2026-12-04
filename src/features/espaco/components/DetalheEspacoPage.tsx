/* eslint-disable jsx-a11y/no-noninteractive-tabindex -- Static detail text and list items are keyboard focus stops, matching competition details. */
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useTipoUsuarioAtual } from "@/features/usuario/hooks/useTipoUsuarioAtual";
import { urlDaApi } from "@/lib/http";
import {
  espacoService,
  type EspacoApiResponse,
} from "../services/espaco.service";

function LinhaDetalhe({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div
      tabIndex={0}
      className="grid gap-1 border-b border-[#e9edf1] py-3 last:border-b-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2 sm:grid-cols-[11rem_1fr] sm:gap-4"
    >
      <dt className="text-sm font-bold text-[#0b2f4f]">{rotulo}</dt>
      <dd className="text-base leading-7 text-[#334155]">{valor}</dd>
    </div>
  );
}

function EstadoDetalhe({
  titulo,
  descricao,
}: {
  titulo: string;
  descricao: string;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#e7edf1] p-6">
      <section className="max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-[#0b2f4f]">{titulo}</h1>
        <p className="mt-3 text-[#475569]">{descricao}</p>
        <Link
          href="/espacos"
          className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-[#c2410c] px-5 font-semibold text-white hover:bg-[#9a3412] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-200"
        >
          Voltar aos meus espaços
        </Link>
      </section>
    </main>
  );
}

export function DetalheEspacoPage({ espacoId }: { espacoId: string }) {
  const { tipoUsuario, carregando: carregandoPerfil } = useTipoUsuarioAtual();
  const [espaco, setEspaco] = useState<EspacoApiResponse | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [espacoAutorizadoId, setEspacoAutorizadoId] = useState<string | null>(null);
  const [erroPermissao, setErroPermissao] = useState<{
    espacoId: string;
    mensagem: string;
  } | null>(null);
  const podeEditar = tipoUsuario === "locador" && espacoAutorizadoId === espacoId;

  useEffect(() => {
    let ativo = true;

    espacoService
      .listar()
      .then((espacos) => {
        if (!ativo) return;

        const encontrado = espacos.find(({ id }) => id === espacoId);
        if (encontrado) {
          setEspaco(encontrado);
        } else {
          setErro("Não encontramos esse espaço esportivo.");
        }
      })
      .catch((error: unknown) => {
        if (ativo) {
          setErro(
            error instanceof Error
              ? error.message
              : "Não foi possível carregar os detalhes do espaço esportivo.",
          );
        }
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [espacoId]);

  useEffect(() => {
    if (carregandoPerfil) return;
    if (tipoUsuario !== "locador") return;

    let ativo = true;
    espacoService
      .listarMeus()
      .then((espacos) => {
        if (ativo) {
          setEspacoAutorizadoId(
            espacos.some(({ id }) => id === espacoId) ? espacoId : null,
          );
        }
      })
      .catch((error: unknown) => {
        if (ativo) {
          setErroPermissao(
            {
              espacoId,
              mensagem: error instanceof Error
                ? error.message
                : "Não foi possível verificar a permissão de edição.",
            },
          );
        }
      });

    return () => {
      ativo = false;
    };
  }, [carregandoPerfil, espacoId, tipoUsuario]);

  if (carregando) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#e7edf1] p-6">
        <p role="status" className="text-sm text-[#475569]">
          Carregando espaço esportivo...
        </p>
      </main>
    );
  }

  if (!espaco) {
    return (
      <EstadoDetalhe
        titulo="Espaço não encontrado"
        descricao={erro || "Não encontramos esse espaço esportivo. Volte à lista para escolher outro."}
      />
    );
  }

  const imagem = espaco.imagemUrl ? urlDaApi(espaco.imagemUrl) : "/volei_praia_imagem.svg";

  return (
    <main className="min-h-screen bg-[#e7edf1] px-4 py-6 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/espacos"
              aria-label="Voltar aos meus espaços"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#0b2f4f] hover:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-200"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 12H5M12 19l-7-7 7-7" />
              </svg>
            </Link>
            <div className="min-w-0">
              <p
                tabIndex={0}
                className="text-sm font-semibold text-[#9a3412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
              >
                Espaço esportivo
              </p>
              <h1
                tabIndex={0}
                className="text-2xl font-bold text-[#0b2f4f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2 sm:text-3xl"
              >
                {espaco.nome}
              </h1>
            </div>
          </div>
          {podeEditar ? (
            <Link
              href={`/espacos/${encodeURIComponent(espacoId)}/editar`}
              className="inline-flex min-h-11 shrink-0 items-center rounded-xl bg-[#c2410c] px-4 text-sm font-semibold text-white hover:bg-[#9a3412] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-200"
            >
              Editar espaço
            </Link>
          ) : null}
        </header>

        {erroPermissao?.espacoId === espacoId ? (
          <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {erroPermissao.mensagem}
          </p>
        ) : null}

        <div className="relative mb-6 h-56 overflow-hidden rounded-2xl sm:h-72">
          <Image
            src={imagem}
            alt={espaco.descricaoImagem || `Imagem de capa de ${espaco.nome}`}
            fill
            priority
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 90vw, 1152px"
            className="object-cover"
            unoptimized={Boolean(espaco.imagemUrl)}
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b2f4f]/80 to-transparent px-6 pb-5 pt-12 text-white">
            <p
              tabIndex={0}
              className="text-base font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b2f4f]"
            >
              <span className="sr-only">Tipo de espaço: </span>
              {espaco.tiposEspaco.join(", ")}
            </p>
            <p
              tabIndex={0}
              className="text-lg font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b2f4f]"
            >
              <span className="sr-only">Localização: </span>
              {espaco.cidade}, {espaco.estado}
            </p>
          </div>
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_0.9fr]">
          <div className="space-y-5">
            <section
              aria-labelledby="sobre-espaco"
              className="rounded-2xl border border-[#d7e0e8] bg-white p-5 shadow-sm sm:p-6"
            >
              <h2
                id="sobre-espaco"
                tabIndex={0}
                className="mb-3 text-lg font-bold text-[#0b2f4f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
              >
                Sobre o espaço
              </h2>
              <p
                tabIndex={0}
                className="whitespace-pre-wrap text-base leading-7 text-[#334155] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
              >
                {espaco.descricao}
              </p>
            </section>

            <section
              aria-labelledby="esportes-espaco"
              className="rounded-2xl border border-[#d7e0e8] bg-white p-5 shadow-sm sm:p-6"
            >
              <h2
                id="esportes-espaco"
                tabIndex={0}
                className="mb-4 text-lg font-bold text-[#0b2f4f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
              >
                Esportes disponíveis
              </h2>
              <ul
                aria-label="Esportes disponíveis neste espaço"
                className="flex flex-wrap gap-2"
              >
                {espaco.esportesSuportados.map((esporte) => (
                  <li
                    key={esporte}
                    tabIndex={0}
                    className="rounded-full bg-[#fff2e7] px-3 py-2 text-base font-semibold text-[#7c2d12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
                  >
                    {esporte}
                  </li>
                ))}
              </ul>
            </section>

            <section
              aria-labelledby="acessibilidade-espaco"
              className="rounded-2xl border border-[#d7e0e8] bg-white p-5 shadow-sm sm:p-6"
            >
              <h2
                id="acessibilidade-espaco"
                tabIndex={0}
                className="mb-3 text-lg font-bold text-[#0b2f4f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
              >
                Acessibilidade
              </h2>
              {espaco.caracteristicasAcessibilidade.length > 0 ? (
                <ul
                  aria-label="Características de acessibilidade do espaço"
                  className="list-inside list-disc space-y-2 text-base leading-7 text-[#334155]"
                >
                  {espaco.caracteristicasAcessibilidade.map((caracteristica) => (
                    <li
                      key={caracteristica}
                      tabIndex={0}
                      className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
                    >
                      {caracteristica}
                    </li>
                  ))}
                </ul>
              ) : (
                  <p
                    tabIndex={0}
                    className="text-base leading-7 text-[#334155] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
                  >
                  Nenhuma característica de acessibilidade informada.
                </p>
              )}
            </section>
          </div>

          <section
            aria-labelledby="endereco-espaco"
            className="rounded-2xl border border-[#d7e0e8] bg-white p-5 shadow-sm sm:p-6"
          >
            <h2
              id="endereco-espaco"
              tabIndex={0}
              className="mb-2 text-lg font-bold text-[#0b2f4f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
            >
              Endereço e localização
            </h2>
            <dl>
              <LinhaDetalhe rotulo="Endereço" valor={espaco.endereco} />
              <LinhaDetalhe rotulo="Bairro" valor={espaco.bairro} />
              <LinhaDetalhe rotulo="Cidade" valor={espaco.cidade} />
              <LinhaDetalhe rotulo="Estado" valor={espaco.estado} />
              <LinhaDetalhe rotulo="CEP" valor={espaco.cep} />
            </dl>
          </section>
        </div>
      </div>
    </main>
  );
}

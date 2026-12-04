"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ESPORTES_DISPONIVEIS } from "@/features/usuario/constants/esportes";
import { urlDaApi } from "@/lib/http";
import { useCadastroEspaco } from "../hooks/useCadastroEspaco";

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg"]);
const ESPORTES_PARA_ESPACOS = [
  ...new Set([...ESPORTES_DISPONIVEIS, "Futebol Society"]),
].sort((a, b) => a.localeCompare(b, "pt-BR"));
const CARACTERISTICAS_ACESSIBILIDADE = [
  "Assentos reservados para pessoas com deficiência",
  "Banheiro Acessível",
  "Bebedouro acessível",
  "Corrimãos de apoio",
  "Elevador acessível",
  "Entrada acessível para cadeirantes",
  "Piso tátil",
  "Rampa de Acesso",
  "Sinalização em braile",
  "Vagas Reservadas",
  "Vestiário acessível",
].sort((a, b) => a.localeCompare(b, "pt-BR"));

function normalizarBusca(valor: string) {
  return valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

function Icon({ name }: { name: string }) {
  const size = 18;
  const icons: Record<string, React.ReactNode> = {
    search: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="5.5" />
        <path d="M16 16 21 21" />
      </svg>
    ),
    bell: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5" />
        <path d="M10 20a2 2 0 0 0 4 0" />
      </svg>
    ),
    trophy: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M8 4h8v2a4 4 0 0 1-8 0V4Z" />
        <path d="M8 4H5a1 1 0 0 0-1 1v1a4 4 0 0 0 4 4h1" />
        <path d="M16 4h3a1 1 0 0 1 1 1v1a4 4 0 0 1-4 4h-1" />
        <path d="M12 12v4" />
        <path d="M9 20h6" />
      </svg>
    ),
    location: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 21s6-5.4 6-11a6 6 0 1 0-12 0c0 5.6 6 11 6 11Z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
    ),
    upload: (
      <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 16V4" />
        <path d="m7 9 5-5 5 5" />
        <path d="M4 18.5v.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-.5" />
      </svg>
    ),
  };

  return icons[name] ?? null;
}

export function EspacoForm({ espacoId }: { espacoId?: string }) {
  const {
    form,
    onSubmit,
    isSubmitting,
    feedbackMessage,
    isLoadingEspaco,
    espacoCarregado,
    imagemAtualUrl,
  } = useCadastroEspaco(espacoId);
  const { register, setValue, setError, clearErrors, watch, formState: { errors } } = form;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imagePreviewUrlRef = useRef<string | null>(null);
  const esportesDropdownRef = useRef<HTMLDetailsElement>(null);
  const acessibilidadeDropdownRef = useRef<HTMLDetailsElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [buscaEsporte, setBuscaEsporte] = useState("");
  const [buscaAcessibilidade, setBuscaAcessibilidade] = useState("");
  const esportesSelecionados = watch("esportesSuportados");
  const esportesFiltrados = ESPORTES_PARA_ESPACOS.filter((esporte) =>
    normalizarBusca(esporte).includes(normalizarBusca(buscaEsporte)),
  );
  const caracteristicasSelecionadas = watch("caracteristicasAcessibilidade");
  const imagemCapaSelecionada = watch("imagemCapa");
  const caracteristicasFiltradas = CARACTERISTICAS_ACESSIBILIDADE.filter((caracteristica) =>
    normalizarBusca(caracteristica).includes(normalizarBusca(buscaAcessibilidade)),
  );
  const imagemExibida = imagePreviewUrl
    ?? (imagemAtualUrl ? urlDaApi(imagemAtualUrl) : null);

  const atualizarPreviaImagem = (file: File | null) => {
    if (imagePreviewUrlRef.current) {
      URL.revokeObjectURL(imagePreviewUrlRef.current);
    }

    const previewUrl = file ? URL.createObjectURL(file) : null;
    imagePreviewUrlRef.current = previewUrl;
    setImagePreviewUrl(previewUrl);
  };

  useEffect(() => {
    function fecharAoClicarFora(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;
      if (!esportesDropdownRef.current?.contains(event.target)) {
        if (esportesDropdownRef.current) esportesDropdownRef.current.open = false;
      }
      if (!acessibilidadeDropdownRef.current?.contains(event.target)) {
        if (acessibilidadeDropdownRef.current) acessibilidadeDropdownRef.current.open = false;
      }
    }

    document.addEventListener("pointerdown", fecharAoClicarFora);
    return () => {
      document.removeEventListener("pointerdown", fecharAoClicarFora);
      if (imagePreviewUrlRef.current) {
        URL.revokeObjectURL(imagePreviewUrlRef.current);
      }
    };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type && !ALLOWED_IMAGE_TYPES.has(file.type)) {
      setValue("imagemCapa", null);
      setFileName(null);
      atualizarPreviaImagem(null);
      setError("imagemCapa", {
        type: "manual",
        message: "Envie uma imagem PNG ou JPEG.",
      });
      e.currentTarget.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setValue("imagemCapa", null);
      setFileName(null);
      atualizarPreviaImagem(null);
      setError("imagemCapa", {
        type: "manual",
        message: "A imagem deve ter no máximo 5 MB.",
      });
      e.currentTarget.value = "";
      return;
    }

    clearErrors("imagemCapa");
    setValue("imagemCapa", file, { shouldDirty: true, shouldValidate: true });
    setFileName(file.name);
    atualizarPreviaImagem(file);
  };

  if (espacoId && isLoadingEspaco) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#edf1f4] p-6">
        <p role="status" className="text-sm text-[#475569]">
          Carregando espaço esportivo para edição...
        </p>
      </main>
    );
  }

  if (espacoId && !espacoCarregado) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#edf1f4] p-6">
        <section className="max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-[#0b2f4f]">
            Não foi possível abrir a edição
          </h1>
          <p role="alert" className="mt-3 text-[#475569]">
            {feedbackMessage || "O espaço esportivo não foi encontrado."}
          </p>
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

  return (
    <main className="min-h-screen bg-[#edf1f4] p-0 text-[#1e2a36]">
      <div className="min-h-screen p-8">
        <main className="flex-1">
          <header className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h1 id="page-title" className="text-[2.5rem] font-bold tracking-[-0.06em] text-[#1e2a36]">
                {espacoId ? "Editar espaço esportivo" : "Cadastro de Espaço"}
              </h1>
              <p className="mt-1 text-base text-[#5d6875]">
                {espacoId
                  ? "Atualize as informações do seu espaço esportivo."
                  : "Cadastre e gerencie seus espaços esportivos"}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <label className="relative block">
                <span className="sr-only">Buscar rachas, campeonatos</span>
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7c8795]">
                  <Icon name="search" />
                </span>
                <input
                  type="search"
                  placeholder="Buscar rachas, campeonatos..."
                  className="h-11 w-[280px] rounded-xl border border-[#dfe5eb] bg-white pl-11 pr-4 text-sm text-[#1f2937] placeholder:text-[#98a2af] focus:border-[#f39a4f] focus:outline-none focus:ring-4 focus:ring-[#f5cba7]/40"
                />
              </label>

              <button
                type="button"
                aria-label="Notificações"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#dfe5eb] bg-white text-[#62707a] transition hover:border-[#f39a4f] hover:text-[#f39a4f]"
              >
                <Icon name="bell" />
              </button>
            </div>
          </header>

          <form
            onSubmit={onSubmit}
            aria-labelledby="page-title"
            className="rounded-[24px] border border-[#e3e7eb] bg-white p-6 shadow-[0_8px_28px_rgba(17,24,39,0.04)]"
          >
            {feedbackMessage && (
              <div
                role="alert"
                aria-live="polite"
                className="mb-6 rounded-xl bg-orange-50 p-4 text-sm font-medium text-orange-900 border border-orange-200"
              >
                {feedbackMessage}
              </div>
            )}

            <div className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                {/* Coluna 1: Informações do Espaço */}
                <section aria-labelledby="sec-info" className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fff2e7] text-[#f39a4f]">
                      <Icon name="trophy" />
                    </span>
                    <h2 id="sec-info" className="text-[1.8rem] font-bold leading-none text-[#1f2937]">
                      Informações do espaço
                    </h2>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="nome" className="flex items-center gap-2 text-sm font-semibold text-[#1f2937]">
                      Nome do espaço esportivo
                    </label>
                    <input
                      id="nome"
                      type="text"
                      placeholder="Ex: Arena Soccer Arapiraca"
                      aria-invalid={!!errors.nome}
                      aria-describedby={errors.nome ? "nome-error" : undefined}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-3 text-sm text-[#0f172a] shadow-sm transition placeholder:text-slate-400 focus:border-[#f59e0b] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                      {...register("nome")}
                    />
                    {errors.nome && (
                      <p id="nome-error" role="alert" className="text-xs font-medium text-red-600">
                        {errors.nome.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="tiposEspaco" className="flex items-center gap-2 text-sm font-semibold text-[#1f2937]">
                      Tipo de espaço
                    </label>
                    <select
                      id="tiposEspaco"
                      value={watch("tiposEspaco")[0] ?? ""}
                      aria-invalid={Boolean(errors.tiposEspaco)}
                      aria-describedby={errors.tiposEspaco ? "tiposEspaco-error" : undefined}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-3 text-sm text-[#0f172a] shadow-sm transition focus:border-[#f59e0b] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                      onChange={(e) =>
                        setValue("tiposEspaco", [e.target.value], {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                    >
                      <option value="Quadra Poliesportiva">Quadra Poliesportiva</option>
                      <option value="Quadra de Futsal">Quadra de Futsal</option>
                      <option value="Quadra de Basquete">Quadra de Basquete</option>
                      <option value="Quadra de Vôlei">Quadra de Vôlei</option>
                      <option value="Quadra de Tênis">Quadra de Tênis</option>
                      <option value="Campo de Futebol">Campo de Futebol</option>
                      <option value="Campo Sintético">Campo Sintético</option>
                      <option value="Campo de Areia">Campo de Areia</option>
                      <option value="Arena de Beach Tennis">Arena de Beach Tennis</option>
                      <option value="Piscina Esportiva">Piscina Esportiva</option>
                      <option value="Pista de Atletismo">Pista de Atletismo</option>
                      <option value="Academia">Academia</option>
                      <option value="Ginásio Poliesportivo">Ginásio Poliesportivo</option>
                    </select>
                    {errors.tiposEspaco ? (
                      <p id="tiposEspaco-error" role="alert" className="text-xs font-medium text-red-600">
                        {errors.tiposEspaco.message}
                      </p>
                    ) : null}
                  </div>

                  <fieldset
                    className="space-y-2"
                    aria-describedby={errors.esportesSuportados ? "esportesSuportados-error" : undefined}
                  >
                    <legend className="text-sm font-semibold text-[#1f2937]">
                      Esportes que podem ser praticados no espaço
                    </legend>
                    <details ref={esportesDropdownRef} className="group relative">
                      <summary
                        aria-invalid={Boolean(errors.esportesSuportados)}
                        className="flex min-h-12 cursor-pointer list-none items-center justify-between rounded-xl border border-slate-200 bg-[#f8fafc] px-3 text-sm text-[#0f172a] shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#fcd7a5]"
                      >
                        <span className="truncate">
                          {esportesSelecionados.length > 0
                            ? `${esportesSelecionados.length} selecionado(s): ${esportesSelecionados.join(", ")}`
                            : "Selecione os esportes"}
                        </span>
                        <span aria-hidden="true" className="ml-2">⌄</span>
                      </summary>
                      <div className="absolute z-20 mt-1 w-full rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                        <input
                          type="search"
                          aria-label="Pesquisar esportes"
                          placeholder="Pesquisar esporte..."
                          value={buscaEsporte}
                          onChange={(event) => setBuscaEsporte(event.target.value)}
                          className="mb-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316]"
                        />
                        <div className="max-h-52 space-y-1 overflow-y-auto" role="group" aria-label="Esportes disponíveis">
                          {esportesFiltrados.length > 0 ? esportesFiltrados.map((esporte) => (
                            <label
                              key={esporte}
                              className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm text-[#0f172a] hover:bg-orange-50"
                            >
                              <input
                                type="checkbox"
                                checked={esportesSelecionados.includes(esporte)}
                                onChange={(event) => setValue(
                                  "esportesSuportados",
                                  event.target.checked
                                    ? [...esportesSelecionados, esporte]
                                    : esportesSelecionados.filter((item) => item !== esporte),
                                  { shouldDirty: true, shouldValidate: true },
                                )}
                                className="h-4 w-4 accent-[#f97316]"
                              />
                              {esporte}
                            </label>
                          )) : (
                            <p className="px-2 py-3 text-sm text-slate-500">
                              Nenhum esporte encontrado.
                            </p>
                          )}
                        </div>
                      </div>
                    </details>
                    {errors.esportesSuportados ? (
                      <p id="esportesSuportados-error" role="alert" className="text-xs font-medium text-red-600">
                        {errors.esportesSuportados.message}
                      </p>
                    ) : null}
                  </fieldset>

                  <div className="space-y-2">
                    <label htmlFor="descricao" className="flex items-center gap-2 text-sm font-semibold text-[#1f2937]">
                      Descrição do espaço
                    </label>
                    <textarea
                      id="descricao"
                      rows={4}
                      placeholder="Ex: Espaço coberto de alto padrão com vestiários novos e lanchonete anexa. Ótima localização..."
                      aria-invalid={!!errors.descricao}
                      aria-describedby={errors.descricao ? "descricao-error" : undefined}
                      className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] p-3 text-sm text-[#0f172a] shadow-sm transition placeholder:text-slate-400 focus:border-[#f59e0b] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#fcd7a5] resize-y"
                      {...register("descricao")}
                    />
                    {errors.descricao && (
                      <p id="descricao-error" role="alert" className="text-xs font-medium text-red-600">
                        {errors.descricao.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="acessibilidade" className="flex items-center gap-2 text-sm font-semibold text-[#1f2937]">
                      Características de acessibilidade
                    </label>
                    <details ref={acessibilidadeDropdownRef} className="group relative">
                      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between rounded-xl border border-slate-200 bg-[#f8fafc] px-3 text-sm text-[#0f172a] shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#fcd7a5]">
                        <span className="truncate">
                          {caracteristicasSelecionadas.length > 0
                            ? `${caracteristicasSelecionadas.length} selecionada(s): ${caracteristicasSelecionadas.join(", ")}`
                            : "Selecione as características"}
                        </span>
                        <span aria-hidden="true" className="ml-2">⌄</span>
                      </summary>
                      <div className="absolute z-20 mt-1 w-full rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                        <input
                          type="search"
                          aria-label="Pesquisar características de acessibilidade"
                          placeholder="Pesquisar característica..."
                          value={buscaAcessibilidade}
                          onChange={(event) => setBuscaAcessibilidade(event.target.value)}
                          className="mb-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316]"
                        />
                        <div className="max-h-52 space-y-1 overflow-y-auto" role="group" aria-label="Características de acessibilidade disponíveis">
                          {caracteristicasFiltradas.length > 0 ? caracteristicasFiltradas.map((caracteristica) => (
                            <label
                              key={caracteristica}
                              className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm text-[#0f172a] hover:bg-orange-50"
                            >
                              <input
                                type="checkbox"
                                checked={caracteristicasSelecionadas.includes(caracteristica)}
                                onChange={(event) => setValue(
                                  "caracteristicasAcessibilidade",
                                  event.target.checked
                                    ? [...caracteristicasSelecionadas, caracteristica]
                                    : caracteristicasSelecionadas.filter((item) => item !== caracteristica),
                                  { shouldDirty: true, shouldValidate: true },
                                )}
                                className="h-4 w-4 accent-[#f97316]"
                              />
                              {caracteristica}
                            </label>
                          )) : (
                            <p className="px-2 py-3 text-sm text-slate-500">
                              Nenhuma característica encontrada.
                            </p>
                          )}
                        </div>
                      </div>
                    </details>
                  </div>
                </section>

                {/* Coluna 2: Endereço & Imagem */}
                <div className="space-y-6">
                  <section aria-labelledby="sec-endereco" className="space-y-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fff2e7] text-[#f39a4f]">
                        <Icon name="location" />
                      </span>
                      <h2 id="sec-endereco" className="text-[1.8rem] font-bold leading-none text-[#1f2937]">
                        Endereço e localização
                      </h2>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label htmlFor="cep" className="flex items-center gap-2 text-sm font-semibold text-[#1f2937]">
                          CEP
                        </label>
                        <input
                          id="cep"
                          type="text"
                          placeholder="57300-000"
                          aria-invalid={!!errors.cep}
                          aria-describedby={errors.cep ? "cep-error" : undefined}
                          className="h-12 w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-3 text-sm text-[#0f172a] shadow-sm transition placeholder:text-slate-400 focus:border-[#f59e0b] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                          {...register("cep")}
                        />
                        {errors.cep ? (
                          <p id="cep-error" role="alert" className="text-xs font-medium text-red-600">
                            {errors.cep.message}
                          </p>
                        ) : null}
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="estado" className="flex items-center gap-2 text-sm font-semibold text-[#1f2937]">
                          Estado
                        </label>
                        <input
                          id="estado"
                          type="text"
                          placeholder="Alagoas"
                          aria-invalid={!!errors.estado}
                          aria-describedby={errors.estado ? "estado-error" : undefined}
                          className="h-12 w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-3 text-sm text-[#0f172a] shadow-sm transition placeholder:text-slate-400 focus:border-[#f59e0b] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                          {...register("estado")}
                        />
                        {errors.estado ? (
                          <p id="estado-error" role="alert" className="text-xs font-medium text-red-600">
                            {errors.estado.message}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label htmlFor="cidade" className="flex items-center gap-2 text-sm font-semibold text-[#1f2937]">
                          Cidade
                        </label>
                        <input
                          id="cidade"
                          type="text"
                          placeholder="Arapiraca"
                          aria-invalid={!!errors.cidade}
                          aria-describedby={errors.cidade ? "cidade-error" : undefined}
                          className="h-12 w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-3 text-sm text-[#0f172a] shadow-sm transition placeholder:text-slate-400 focus:border-[#f59e0b] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                          {...register("cidade")}
                        />
                        {errors.cidade ? (
                          <p id="cidade-error" role="alert" className="text-xs font-medium text-red-600">
                            {errors.cidade.message}
                          </p>
                        ) : null}
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="bairro" className="flex items-center gap-2 text-sm font-semibold text-[#1f2937]">
                          Bairro
                        </label>
                        <input
                          id="bairro"
                          type="text"
                          placeholder="Ex: Centro"
                          aria-invalid={!!errors.bairro}
                          aria-describedby={errors.bairro ? "bairro-error" : undefined}
                          className="h-12 w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-3 text-sm text-[#0f172a] shadow-sm transition placeholder:text-slate-400 focus:border-[#f59e0b] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                          {...register("bairro")}
                        />
                        {errors.bairro ? (
                          <p id="bairro-error" role="alert" className="text-xs font-medium text-red-600">
                            {errors.bairro.message}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="endereco" className="flex items-center gap-2 text-sm font-semibold text-[#1f2937]">
                        Endereço
                      </label>
                      <input
                        id="endereco"
                        type="text"
                        placeholder="Ex: Rua Principal, 123"
                        aria-invalid={!!errors.endereco}
                        aria-describedby={errors.endereco ? "endereco-error" : undefined}
                        className="h-12 w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-3 text-sm text-[#0f172a] shadow-sm transition placeholder:text-slate-400 focus:border-[#f59e0b] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                        {...register("endereco")}
                      />
                      {errors.endereco ? (
                        <p id="endereco-error" role="alert" className="text-xs font-medium text-red-600">
                          {errors.endereco.message}
                        </p>
                      ) : null}
                    </div>
                  </section>

                  <section aria-labelledby="sec-imagem" className="space-y-3">
                    <div className="flex items-center gap-3 text-[1.05rem] font-semibold text-[#1f2937]">
                      <span className="text-[#f39a4f]">
                        <Icon name="upload" />
                      </span>
                      <h3 id="sec-imagem" className="text-xl font-bold text-[#1f2937]">
                        Imagem de capa
                      </h3>
                    </div>
                    <p className="text-xs text-[#6b7280]">
                      Selecione um banner para destacar seu espaço esportivo
                    </p>

                    <input
                      ref={fileInputRef}
                      id="imagemCapa"
                      type="file"
                      accept="image/png, image/jpeg"
                      className="sr-only"
                      onChange={handleFileChange}
                    />

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          fileInputRef.current?.click();
                        }
                      }}
                      className="flex min-h-[170px] w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#efb77d] bg-[#fff8f1] px-6 py-8 text-center transition hover:border-[#f39a4f] hover:bg-[#fff3e6] focus:outline-none focus:ring-4 focus:ring-[#f5cba7]/60"
                    >
                      {imagemExibida ? (
                        <Image
                          src={imagemExibida}
                          alt={imagePreviewUrl
                            ? (watch("descricaoImagem") || "Prévia da nova imagem de capa")
                            : (watch("descricaoImagem") || "Imagem de capa atual do espaço esportivo")}
                          width={640}
                          height={360}
                          unoptimized
                          className="mb-3 max-h-48 w-full rounded-xl object-cover"
                        />
                      ) : (
                        <span className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-[#f5d7b3] text-[#b86a1f]">
                          <Icon name="upload" />
                        </span>
                      )}
                      <span className="text-lg font-semibold text-[#1f2937]">
                        {fileName
                          ? `Arquivo selecionado: ${fileName}`
                          : imagemAtualUrl
                            ? "Imagem atual. Clique para substituir"
                            : "Clique aqui para enviar uma imagem"}
                      </span>
                      <span className="mt-2 text-xs text-[#6b7280]">
                        PNG ou JPG, até 5 MB
                      </span>
                    </button>
                    <div className="space-y-1">
                      <label htmlFor="descricaoImagem" className="text-sm font-semibold text-[#1f2937]">
                        Descrição da imagem{imagemCapaSelecionada ? " *" : ""}
                      </label>
                      <p id="descricaoImagem-ajuda" className="text-xs text-[#6b7280]">
                        Obrigatória ao enviar uma imagem. Descreva o conteúdo visual da imagem.
                      </p>
                      <textarea
                        id="descricaoImagem"
                        rows={3}
                        maxLength={500}
                        required={Boolean(imagemCapaSelecionada)}
                        aria-required={Boolean(imagemCapaSelecionada)}
                        aria-invalid={Boolean(errors.descricaoImagem)}
                        aria-describedby={errors.descricaoImagem
                          ? "descricaoImagem-ajuda descricaoImagem-error"
                          : "descricaoImagem-ajuda"}
                        className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-3 py-2 text-sm text-[#0f172a] shadow-sm transition placeholder:text-slate-400 focus:border-[#f59e0b] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                        {...register("descricaoImagem")}
                      />
                      {errors.descricaoImagem?.message ? (
                        <p id="descricaoImagem-error" role="alert" className="text-xs font-medium text-red-600">
                          {errors.descricaoImagem.message}
                        </p>
                      ) : null}
                    </div>
                    {errors.imagemCapa?.message ? (
                      <p role="alert" className="text-xs font-medium text-red-600">
                        {errors.imagemCapa.message}
                      </p>
                    ) : null}
                  </section>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                {espacoId ? (
                  <Link
                    href={`/espacos/${encodeURIComponent(espacoId)}`}
                    className="inline-flex min-h-11 items-center rounded-xl border border-[#dfe5eb] bg-white px-5 text-sm font-semibold text-[#1f2937] hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]"
                  >
                    Cancelar
                  </Link>
                ) : null}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center rounded-xl bg-[#f39a4f] px-10 py-3 text-base font-semibold text-white shadow-[0_8px_18px_rgba(243,154,79,0.32)] transition hover:bg-[#e88c35] focus:outline-none focus:ring-4 focus:ring-[#f5cba7]/60 disabled:cursor-not-allowed disabled:bg-[#fdba74]"
                >
                  {isSubmitting
                    ? "Salvando..."
                    : espacoId
                      ? "Salvar alterações"
                      : "Próximo"}
                </button>
              </div>
            </div>
          </form>
        </main>
      </div>
    </main>
  );
}

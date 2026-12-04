"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useWatch } from "react-hook-form";
import Link from "next/link";

import { InputField } from "@/components/ui/InputField";
import { SelectField } from "@/components/ui/SelectField";
import { useCadastroCompeticao } from "@/features/competicao/hooks/useCadastroCompeticao";
import { espacoService, type EspacoApiResponse } from "@/features/espaco/services/espaco.service";
import { useTipoUsuarioAtual } from "@/features/usuario/hooks/useTipoUsuarioAtual";
import { urlDaApi } from "@/lib/http";

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg"]);
const esportes = [
  { value: "futebol", label: "Futebol" },
  { value: "volei", label: "Vôlei" },
  { value: "basquete", label: "Basquete" },
  { value: "atletismo", label: "Atletismo" },
  { value: "handebol", label: "Handebol" },
  { value: "futsal", label: "Futsal" },
];

const modalidades = [
  { value: "masculino", label: "Masculino" },
  { value: "feminino", label: "Feminino" },
  { value: "misto", label: "Misto" },
  { value: "junior", label: "Júnior" },
  { value: "adulto", label: "Adulto" },
];

const categorias = [
  { value: "amador", label: "Amador" },
  { value: "profissional", label: "Profissional" },
  { value: "universitario", label: "Universitário" },
  { value: "infantil", label: "Infantil" },
];

const formatos = [
  { value: "mata-mata", label: "Mata-mata" },
  { value: "grupos", label: "Fase de grupos" },
  { value: "todos-contra-todos", label: "Todos contra todos" },
  { value: "desafios", label: "Desafios" },
];

const tiposAcessibilidade = [
  { value: "deficiencia_fisica", label: "Deficiência física" },
  { value: "deficiencia_visual", label: "Deficiência visual" },
  { value: "deficiencia_auditiva", label: "Deficiência auditiva" },
  { value: "deficiencia_intelectual", label: "Deficiência intelectual" },
  { value: "deficiencia_psicossocial", label: "Deficiência psicossocial" },
  { value: "deficiencia_multipla", label: "Deficiência múltipla" },
  { value: "surdocegueira", label: "Surdocegueira" },
  { value: "tea", label: "Transtorno do espectro autista (TEA)" },
  { value: "mobilidade_reduzida", label: "Mobilidade reduzida" },
];

function normalizarBusca(valor: string) {
  return valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

function Icon({ name }: { name: string }) {
  const size = 18;
  const icons: Record<string, ReactNode> = {
    home: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V20h14V9.5" />
      </svg>
    ),
    search: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="5.5" />
        <path d="M16 16 21 21" />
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
    bell: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5" />
        <path d="M10 20a2 2 0 0 0 4 0" />
      </svg>
    ),
    user: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 21a8 8 0 1 0-16 0" />
        <circle cx="12" cy="8" r="4" />
      </svg>
    ),
    calendar: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="17" rx="2" />
        <path d="M8 2v4M16 2v4M3 10h18" />
      </svg>
    ),
    location: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 21s6-5.4 6-11a6 6 0 1 0-12 0c0 5.6 6 11 6 11Z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
    ),
    users: (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M16 19v-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v1" />
        <circle cx="10" cy="7" r="3" />
        <path d="M20 19v-1a4 4 0 0 0-3-3.87" />
        <path d="M16 4.13a4 4 0 0 1 0 7.75" />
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

type FormularioCompeticaoProps = {
  competicaoId?: string;
};

export function CompeticaoForm({ competicaoId }: FormularioCompeticaoProps) {
  const { tipoUsuario, carregando } = useTipoUsuarioAtual();

  if (!competicaoId && carregando) {
    return (
      <main className="min-h-screen bg-[#edf1f4] p-8 text-[#1e2a36]">
        <p role="status" aria-live="polite">Verificando permissões...</p>
      </main>
    );
  }

  if (!competicaoId && tipoUsuario !== "organizador") {
    return (
      <main className="min-h-screen bg-[#edf1f4] p-8 text-[#1e2a36]">
        <section className="mx-auto max-w-2xl rounded-2xl bg-white p-6">
          <h1 className="text-2xl font-bold">Acesso restrito</h1>
          <p className="mt-2 text-[#475569]">
            Somente usuários com perfil de organizador podem criar competições.
          </p>
          <Link
            href="/dashboard"
            className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-[#c2410c] px-4 font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9a3412] focus-visible:ring-offset-2"
          >
            Voltar ao início
          </Link>
        </section>
      </main>
    );
  }

  return <FormularioCompeticao competicaoId={competicaoId} />;
}

function incluirOpcaoAtual(
  opcoes: { value: string; label: string }[],
  valor: string,
): { value: string; label: string }[] {
  return valor && !opcoes.some((opcao) => opcao.value === valor)
    ? [...opcoes, { value: valor, label: valor }]
    : opcoes;
}

export function FormularioCompeticao({ competicaoId }: FormularioCompeticaoProps) {
  const { form, onSubmit, mensagemSucesso, imagemAtualUrl } = useCadastroCompeticao(competicaoId);
  const { register, setValue, setError, clearErrors, formState } = form;
  const { errors, isSubmitting } = formState;
  const valoresAtuais = useWatch({ control: form.control });
  const [imagemSelecionada, setImagemSelecionada] = useState<string | null>(null);
  const [imagemPreviewUrl, setImagemPreviewUrl] = useState<string | null>(null);
  const imagemPreviewUrlRef = useRef<string | null>(null);
  const [espacosCadastrados, setEspacosCadastrados] = useState<EspacoApiResponse[]>([]);
  const [carregandoEspacos, setCarregandoEspacos] = useState(true);
  const [erroEspacos, setErroEspacos] = useState<string | null>(null);
  const acessibilidadeDropdownRef = useRef<HTMLDetailsElement>(null);
  const [buscaAcessibilidade, setBuscaAcessibilidade] = useState("");
  const [detalhesEspacoAberto, setDetalhesEspacoAberto] = useState(false);
  const modalEspacoRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let ativo = true;
    espacoService
      .listar()
      .then((espacos) => {
        if (ativo) setEspacosCadastrados(espacos);
      })
      .catch((error: unknown) => {
        if (ativo) {
          setErroEspacos(
            error instanceof Error
              ? error.message
              : "Não foi possível carregar os espaços esportivos cadastrados.",
          );
        }
      })
      .finally(() => {
        if (ativo) setCarregandoEspacos(false);
      });

    return () => {
      ativo = false;
      if (imagemPreviewUrlRef.current) {
        URL.revokeObjectURL(imagemPreviewUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const dialog = modalEspacoRef.current;
    if (!dialog) return;

    if (detalhesEspacoAberto && !dialog.open) {
      dialog.showModal();
    } else if (!detalhesEspacoAberto && dialog.open) {
      dialog.close();
    }
  }, [detalhesEspacoAberto]);

  useEffect(() => {
    function fecharAcessibilidadeAoClicarFora(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;
      if (!acessibilidadeDropdownRef.current?.contains(event.target)) {
        if (acessibilidadeDropdownRef.current) {
          acessibilidadeDropdownRef.current.open = false;
        }
      }
    }

    document.addEventListener("pointerdown", fecharAcessibilidadeAoClicarFora);
    return () => document.removeEventListener("pointerdown", fecharAcessibilidadeAoClicarFora);
  }, []);

  const opcoesEspaco = espacosCadastrados.map((espaco) => ({
    value: espaco.id,
    label: [
      espaco.nome,
      [espaco.cidade, espaco.estado].filter(Boolean).join(" - "),
    ].filter(Boolean).join(" — "),
  }));
  const imagemExibida = imagemPreviewUrl
    ?? (imagemAtualUrl ? urlDaApi(imagemAtualUrl) : null);
  const espacoSelecionado = espacosCadastrados.find(
    ({ id }) => id === valoresAtuais.espacoId,
  );
  const tiposSelecionados = valoresAtuais.tiposAcessibilidade ?? [];
  const tiposSelecionadosLabels = tiposAcessibilidade
    .filter(({ value }) => tiposSelecionados.includes(value))
    .map(({ label }) => label);
  const tiposAcessibilidadeFiltrados = tiposAcessibilidade.filter(({ label }) =>
    normalizarBusca(label).includes(normalizarBusca(buscaAcessibilidade)),
  );
  const competicaoColetiva = valoresAtuais.tipoCompeticao === "coletivo";

  const atualizarPreviaImagem = (file: File | null) => {
    if (imagemPreviewUrlRef.current) {
      URL.revokeObjectURL(imagemPreviewUrlRef.current);
    }

    const previewUrl = file ? URL.createObjectURL(file) : null;
    imagemPreviewUrlRef.current = previewUrl;
    setImagemPreviewUrl(previewUrl);
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;

    if (file.type && !ALLOWED_IMAGE_TYPES.has(file.type)) {
      setValue("imagemCapa", null);
      setImagemSelecionada(null);
      atualizarPreviaImagem(null);
      setError("imagemCapa", {
        type: "manual",
        message: "Envie uma imagem PNG ou JPEG.",
      });
      event.currentTarget.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setValue("imagemCapa", null);
      setImagemSelecionada(null);
      atualizarPreviaImagem(null);
      setError("imagemCapa", {
        type: "manual",
        message: "A imagem deve ter no máximo 5 MB.",
      });
      event.currentTarget.value = "";
      return;
    }

    clearErrors("imagemCapa");
    setValue("imagemCapa", file, { shouldDirty: true, shouldValidate: true });
    setImagemSelecionada(file.name);
    atualizarPreviaImagem(file);
  };

  return (
    <main className="min-h-screen bg-[#edf1f4] p-0 text-[#1e2a36]">
      <div className="min-h-screen p-8">
        <main className="flex-1">
          <header className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-[2.5rem] font-bold tracking-[-0.06em] text-[#1e2a36]">
                {competicaoId ? "Atualizar Competição" : "Cadastro de Competição"}
              </h1>
              <p className="mt-1 text-base text-[#5d6875]">
                {competicaoId
                  ? "Edite as informações e regras da competição."
                  : "Crie e gerencie novas competições e regras esportivas."}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {competicaoId ? (
                <Link
                  href={`/competicoes/${competicaoId}`}
                  className="inline-flex min-h-11 items-center rounded-xl border border-[#dfe5eb] bg-white px-4 text-sm font-semibold text-[#1f2937] hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]"
                >
                  Cancelar
                </Link>
              ) : null}
              <label className="relative block">
                <span className="sr-only">Buscar competições</span>
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#7c8795]">
                  <Icon name="search" />
                </span>
                <input
                  type="search"
                  placeholder="Buscar competições..."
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

          <form noValidate onSubmit={onSubmit} className="rounded-[24px] border border-[#e3e7eb] bg-white p-6 shadow-[0_8px_28px_rgba(17,24,39,0.04)]" aria-describedby="form-status">
            <div className="space-y-6">
              <section className="space-y-5 border-b border-[#e5e7eb] pb-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fff2e7] text-[#f39a4f]">
                    <Icon name="trophy" />
                  </span>
                  <h2 className="text-[1.8rem] font-bold leading-none text-[#1f2937]">Informações do evento</h2>
                </div>

                <div className="grid gap-4 md:grid-cols-2">

                <InputField id="nome" label="Nome da competição" field="nome" register={register} error={errors.nome} placeholder="Ex.: Copa municipal de futebol" />

                <SelectField id="esporte" label="Esporte" field="esporte" register={register} error={errors.esporte} options={incluirOpcaoAtual(esportes, valoresAtuais.esporte ?? "")} placeholder="Selecione o esporte" />

                <SelectField id="modalidade" label="Modalidade" field="modalidade" register={register} error={errors.modalidade} options={incluirOpcaoAtual(modalidades, valoresAtuais.modalidade ?? "")} placeholder="Selecione a modalidade" />

                <SelectField id="categoria" label="Categoria" field="categoria" register={register} error={errors.categoria} options={incluirOpcaoAtual(categorias, valoresAtuais.categoria ?? "")} placeholder="Selecione a categoria" />

                <SelectField id="formato" label="Formato" field="formato" register={register} error={errors.formato} options={incluirOpcaoAtual(formatos, valoresAtuais.formato ?? "")} placeholder="Selecione o formato" />

                <fieldset className="space-y-2">
                  <legend id="tiposAcessibilidade-label" className="flex items-center gap-2 text-sm font-semibold text-[#1f2937]">
                    Tipos de acessibilidade
                  </legend>
                  <details ref={acessibilidadeDropdownRef} className="group relative">
                    <summary
                      id="tiposAcessibilidade"
                      aria-labelledby="tiposAcessibilidade-label tiposAcessibilidade-selecionados"
                      aria-describedby="tiposAcessibilidade-help"
                      className="flex min-h-12 cursor-pointer list-none items-center justify-between rounded-xl border border-slate-200 bg-[#f8fafc] px-3 text-sm text-[#0f172a] shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#fcd7a5]"
                    >
                      <span id="tiposAcessibilidade-selecionados" className="truncate">
                        {tiposSelecionadosLabels.length > 0
                          ? `${tiposSelecionadosLabels.length} selecionada(s): ${tiposSelecionadosLabels.join(", ")}`
                          : "Nenhum tipo selecionado (opcional)"}
                      </span>
                      <span aria-hidden="true" className="ml-2">⌄</span>
                    </summary>
                    <div className="absolute z-20 mt-1 w-full rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                      <input
                        type="search"
                        aria-label="Pesquisar tipos de acessibilidade"
                        placeholder="Pesquisar tipo..."
                        value={buscaAcessibilidade}
                        onChange={(event) => setBuscaAcessibilidade(event.target.value)}
                        className="mb-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316]"
                      />
                      <div
                        className="max-h-52 space-y-1 overflow-y-auto"
                        role="group"
                        aria-label="Tipos de acessibilidade disponíveis"
                      >
                        {tiposAcessibilidadeFiltrados.length > 0 ? (
                          tiposAcessibilidadeFiltrados.map(({ value, label }) => (
                            <label
                              key={value}
                              className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm text-[#0f172a] hover:bg-orange-50"
                            >
                              <input
                                type="checkbox"
                                checked={tiposSelecionados.includes(value)}
                                onChange={(event) => setValue(
                                  "tiposAcessibilidade",
                                  event.target.checked
                                    ? [...tiposSelecionados, value]
                                    : tiposSelecionados.filter((tipo) => tipo !== value),
                                  { shouldDirty: true, shouldValidate: true },
                                )}
                                className="h-4 w-4 accent-[#f97316]"
                              />
                              {label}
                            </label>
                          ))
                        ) : (
                          <p className="px-2 py-3 text-sm text-slate-500">
                            Nenhum tipo de acessibilidade encontrado.
                          </p>
                        )}
                      </div>
                    </div>
                  </details>
                  <p id="tiposAcessibilidade-help" className="text-xs text-[#64748b]">
                    Opcional: pesquise e marque uma ou mais opções, ou deixe sem seleção.
                  </p>
                </fieldset>
                </div>
              </section>

              <section className="space-y-5 border-b border-[#e5e7eb] pb-5">
                {competicaoId ? (
                  <p className="text-sm text-[#475569]">
                    O CEP não está disponível nos dados de demonstração. Informe-o para salvar a edição.
                  </p>
                ) : null}
                <div className="grid gap-4 lg:grid-cols-2">
                  <div>
                    <div className="mb-4 flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fff2e7] text-[#f39a4f]">
                        <Icon name="calendar" />
                      </span>
                      <h2 className="text-[1.8rem] font-bold leading-none text-[#1f2937]">Cronograma</h2>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <InputField id="dataInicio" label="Início" field="dataInicio" register={register} error={errors.dataInicio} type="date" />
                      <InputField id="dataFim" label="Término" field="dataFim" register={register} error={errors.dataFim} type="date" />
                      <InputField id="horarioInicio" label="Hora início" field="horarioInicio" register={register} error={errors.horarioInicio} type="time" />
                      <InputField id="horarioFim" label="Hora término" field="horarioFim" register={register} error={errors.horarioFim} type="time" />
                    </div>
                  </div>

                  <div>
                    <div className="mb-4 flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fff2e7] text-[#f39a4f]">
                        <Icon name="location" />
                      </span>
                      <h2 className="text-[1.8rem] font-bold leading-none text-[#1f2937]">Local da competição</h2>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-end gap-2">
                        <div className="min-w-0 flex-1">
                          <SelectField
                            id="espacoId"
                            label="Espaço esportivo"
                            field="espacoId"
                            register={register}
                            error={errors.espacoId}
                            options={opcoesEspaco}
                            value={valoresAtuais.espacoId ?? ""}
                            placeholder={
                              carregandoEspacos
                                ? "Carregando espaços..."
                                : "Selecione um espaço cadastrado"
                            }
                            disabled={carregandoEspacos || Boolean(erroEspacos) || espacosCadastrados.length === 0}
                          />
                        </div>
                        {espacoSelecionado ? (
                          <button
                            type="button"
                            aria-label={`Ver detalhes de ${espacoSelecionado.nome}`}
                            onClick={() => setDetalhesEspacoAberto(true)}
                            className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl border border-[#c2410c] px-3 text-sm font-semibold text-[#9a3412] hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] focus-visible:ring-offset-2"
                          >
                            Ver detalhes
                          </button>
                        ) : null}
                      </div>
                      {erroEspacos ? (
                        <p role="alert" className="text-sm font-medium text-red-700">
                          {erroEspacos}
                        </p>
                      ) : null}
                      {!carregandoEspacos && !erroEspacos && espacosCadastrados.length === 0 ? (
                        <p className="text-sm text-[#475569]">
                          Não há espaços cadastrados.{" "}
                          <Link
                            href="/espacos/novo"
                            className="font-semibold text-[#9a3412] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]"
                          >
                            Cadastre um espaço esportivo
                          </Link>{" "}
                          antes de criar a competição.
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>
              </section>

              <section className="space-y-5 border-b border-[#e5e7eb] pb-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fff2e7] text-[#f39a4f]">
                    <Icon name="users" />
                  </span>
                  <h2 className="text-[1.8rem] font-bold leading-none text-[#1f2937]">Equipes e atletas</h2>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="space-y-4">
                    <fieldset className="space-y-2">
                      <legend className="text-sm font-semibold text-[#1f2937]">
                        Tipo de competição
                      </legend>
                      <div className="grid grid-cols-2 gap-3">
                        <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-[#f8fafc] px-3 text-sm text-[#0f172a] hover:bg-orange-50">
                          <input
                            type="radio"
                            value="individual"
                            {...register("tipoCompeticao")}
                            className="h-4 w-4 accent-[#f97316]"
                          />
                          Individual
                        </label>
                        <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-[#f8fafc] px-3 text-sm text-[#0f172a] hover:bg-orange-50">
                          <input
                            type="radio"
                            value="coletivo"
                            {...register("tipoCompeticao")}
                            className="h-4 w-4 accent-[#f97316]"
                          />
                          Coletivo
                        </label>
                      </div>
                      {!competicaoColetiva ? (
                        <p className="text-xs text-[#64748b]">
                          No formato individual, cada inscrição inclui um atleta.
                        </p>
                      ) : null}
                    </fieldset>
                    <div className="grid grid-cols-2 gap-4">
                      <InputField
                        id="vagas"
                        label={competicaoColetiva ? "Número de equipes" : "Quantidade de vagas"}
                        field="vagas"
                        register={register}
                        error={errors.vagas}
                        type="number"
                        min="1"
                        placeholder={competicaoColetiva ? "Ex.: 8" : "Ex.: 32"}
                      />
                      <InputField id="valorInscricao" label="Valor da inscrição" field="valorInscricao" register={register} error={errors.valorInscricao} type="number" min="0" step="0.01" placeholder="75.00" />
                      {competicaoColetiva ? (
                        <>
                          <InputField id="equipeMinima" label="Mínimo por equipe" field="equipeMinima" register={register} error={errors.equipeMinima} type="number" min="1" placeholder="5" />
                          <InputField id="equipeMaxima" label="Máximo por equipe" field="equipeMaxima" register={register} error={errors.equipeMaxima} type="number" min="1" placeholder="11" />
                        </>
                      ) : null}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-[1.05rem] font-semibold text-[#1f2937]">
                      <span className="text-[#f39a4f]">
                        <Icon name="upload" />
                      </span>
                      <h3 className="text-xl font-bold text-[#1f2937]">Imagem de capa</h3>
                    </div>

                  <label
                    htmlFor="cover-image"
                    className="flex min-h-[170px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#efb77d] bg-[#fff8f1] px-6 py-8 text-center transition hover:border-[#f39a4f] hover:bg-[#fff3e6]"
                  >
                    {imagemExibida ? (
                      <span className="relative mb-3 block h-40 w-full overflow-hidden rounded-xl">
                        <Image
                          src={imagemExibida}
                          alt={imagemPreviewUrl
                            ? (valoresAtuais.descricaoImagem || "Prévia da imagem de capa selecionada")
                            : (valoresAtuais.descricaoImagem || "Imagem de capa atual da competição")}
                          fill
                          sizes="(max-width: 640px) 100vw, 50vw"
                          unoptimized
                          className="object-cover"
                        />
                      </span>
                    ) : (
                      <span className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-[#f5d7b3] text-[#b86a1f]">
                        <Icon name="upload" />
                      </span>
                    )}
                    <span className="text-lg font-semibold text-[#1f2937]">
                      {imagemSelecionada
                        ? `Arquivo selecionado: ${imagemSelecionada}`
                        : imagemAtualUrl
                          ? "Imagem atual. Clique para substituir"
                          : "Clique aqui para enviar uma imagem"}
                    </span>
                    <span className="mt-2 text-xs text-[#6b7280]">
                      {imagemAtualUrl && !imagemSelecionada
                        ? "A imagem atual será mantida se nenhuma nova for selecionada."
                        : "PNG ou JPG, até 5 MB"}
                    </span>
                    <input
                      id="cover-image"
                      type="file"
                      accept="image/png,image/jpeg"
                      className="sr-only"
                      aria-label="Enviar imagem de capa da competição"
                      onChange={handleImageChange}
                    />
                  </label>
                  <div className="mt-3 space-y-1">
                    <label htmlFor="descricaoImagem" className="text-sm font-semibold text-[#1f2937]">
                      Descrição da imagem{valoresAtuais.imagemCapa ? " *" : ""}
                    </label>
                    <p id="descricaoImagem-ajuda" className="text-xs text-[#6b7280]">
                      Obrigatória ao enviar uma imagem. Descreva o conteúdo visual da imagem.
                    </p>
                    <textarea
                      id="descricaoImagem"
                      rows={3}
                      maxLength={500}
                      required={Boolean(valoresAtuais.imagemCapa)}
                      aria-required={Boolean(valoresAtuais.imagemCapa)}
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
                    <p role="alert" className="mt-2 text-xs font-medium text-red-600">
                      {errors.imagemCapa.message}
                    </p>
                  ) : null}
                  </div>
                </div>
              </section>

              <div id="form-status" aria-live="polite" className="min-h-6">
                {errors.root ? (
                  <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                    {errors.root.message}
                  </p>
                ) : null}
                {mensagemSucesso ? (
                  <p role="status" className="rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-sm font-medium text-green-800">
                    {mensagemSucesso}
                  </p>
                ) : null}
              </div>

              <div className="pt-2">
                <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#edf0f2] bg-[#f8fafc] px-3 py-2">
                  <div className="flex items-center gap-2 text-sm text-[#4b5563]">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#f4e8dc] text-[#d9802a]">
                      <Icon name="trophy" />
                    </span>
                    <span>Competição pronta para publicação</span>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    aria-busy={isSubmitting}
                    className="inline-flex items-center justify-center rounded-xl bg-[#f39a4f] px-6 py-3 text-base font-semibold text-white shadow-[0_8px_18px_rgba(243,154,79,0.32)] transition hover:bg-[#e88c35] focus:outline-none focus:ring-4 focus:ring-[#f5cba7]/60 disabled:cursor-not-allowed disabled:bg-[#fdba74]"
                  >
                    {isSubmitting
                      ? "Salvando..."
                      : competicaoId
                        ? "Salvar Alterações"
                        : "Criar Competição"}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </main>
      </div>
      <dialog
        ref={modalEspacoRef}
        aria-labelledby="detalhes-espaco-titulo"
        onClose={() => setDetalhesEspacoAberto(false)}
        className="m-auto max-h-[90vh] w-11/12 max-w-2xl overflow-y-auto rounded-2xl border-0 p-0 shadow-2xl backdrop:bg-slate-950/60"
      >
        {espacoSelecionado ? (
          <article className="bg-white text-[#1e2a36]">
            <header className="flex items-start justify-between gap-4 p-5 pb-3 sm:p-6 sm:pb-4">
              <div>
                <p className="text-sm font-semibold text-[#9a3412]">Local da competição</p>
                <h2 id="detalhes-espaco-titulo" className="mt-1 text-2xl font-bold text-[#0b2f4f]">
                  {espacoSelecionado.nome}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Fechar detalhes do espaço"
                onClick={() => setDetalhesEspacoAberto(false)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-2xl text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]"
              >
                ×
              </button>
            </header>
            <div className="relative h-44 bg-slate-100 sm:h-56">
              <Image
                src={espacoSelecionado.imagemUrl ? urlDaApi(espacoSelecionado.imagemUrl) : "/volei_praia_imagem.svg"}
                alt={`Imagem de ${espacoSelecionado.nome}`}
                fill
                sizes="(max-width: 640px) 90vw, 672px"
                className="object-cover"
                unoptimized={Boolean(espacoSelecionado.imagemUrl)}
              />
            </div>
            <div className="space-y-5 p-5 sm:p-6">
              <section aria-labelledby="detalhes-espaco-sobre">
                <h3 id="detalhes-espaco-sobre" className="mb-2 text-lg font-bold text-[#0b2f4f]">
                  Sobre o espaço
                </h3>
                <p className="whitespace-pre-wrap text-sm leading-6 text-[#334155]">
                  {espacoSelecionado.descricao || "Descrição não informada."}
                </p>
              </section>
              <section aria-labelledby="detalhes-espaco-uso">
                <h3 id="detalhes-espaco-uso" className="mb-2 text-lg font-bold text-[#0b2f4f]">
                  Tipos de espaço e esportes
                </h3>
                <dl className="space-y-2 text-sm leading-6 text-[#334155]">
                  <div>
                    <dt className="inline font-semibold">Tipos de espaço: </dt>
                    <dd className="inline">{espacoSelecionado.tiposEspaco.join(", ") || "Não informado"}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold">Esportes disponíveis: </dt>
                    <dd className="inline">{espacoSelecionado.esportesSuportados.join(", ") || "Não informado"}</dd>
                  </div>
                </dl>
              </section>
              <section aria-labelledby="detalhes-espaco-acessibilidade">
                <h3 id="detalhes-espaco-acessibilidade" className="mb-2 text-lg font-bold text-[#0b2f4f]">
                  Acessibilidade
                </h3>
                {espacoSelecionado.caracteristicasAcessibilidade.length > 0 ? (
                  <ul className="list-inside list-disc space-y-1 text-sm leading-6 text-[#334155]">
                    {espacoSelecionado.caracteristicasAcessibilidade.map((caracteristica) => (
                      <li key={caracteristica}>{caracteristica}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm leading-6 text-[#334155]">
                    Nenhuma característica de acessibilidade informada.
                  </p>
                )}
              </section>
              <section aria-labelledby="detalhes-espaco-endereco">
                <h3 id="detalhes-espaco-endereco" className="mb-2 text-lg font-bold text-[#0b2f4f]">
                  Endereço e localização
                </h3>
                <dl className="grid gap-2 text-sm leading-6 text-[#334155] sm:grid-cols-2">
                  <div><dt className="font-semibold">Endereço</dt><dd>{espacoSelecionado.endereco || "Não informado"}</dd></div>
                  <div><dt className="font-semibold">Bairro</dt><dd>{espacoSelecionado.bairro || "Não informado"}</dd></div>
                  <div><dt className="font-semibold">Cidade</dt><dd>{espacoSelecionado.cidade || "Não informado"}</dd></div>
                  <div><dt className="font-semibold">Estado</dt><dd>{espacoSelecionado.estado || "Não informado"}</dd></div>
                  <div><dt className="font-semibold">CEP</dt><dd>{espacoSelecionado.cep || "Não informado"}</dd></div>
                </dl>
              </section>
            </div>
          </article>
        ) : null}
      </dialog>
    </main>
  );
}

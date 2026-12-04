"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";

import { ESPORTES_DISPONIVEIS } from "@/features/usuario/constants/esportes";
import { useBuscaCep } from "@/features/usuario/hooks/useBuscaCep";
import { useCadastroUsuario } from "@/features/usuario/hooks/useCadastroUsuario";
import type { UsuarioFormValues } from "@/features/usuario/schemas/usuario.schema";

const etapas = [
  { titulo: "Dados pessoais", descricao: "Conte um pouco sobre você." },
  { titulo: "Endereço", descricao: "Informe onde você mora." },
  { titulo: "Preferências", descricao: "Escolha seus esportes e, se quiser, uma foto." },
  { titulo: "Acesso", descricao: "Defina seu e-mail e sua senha." },
];

const camposPorEtapa: (keyof UsuarioFormValues)[][] = [
  ["tipoUsuario", "nomeCompleto", "nomeSocial", "genero", "cpf", "telefone", "dataNascimento"],
  ["cep", "estado", "cidade", "endereco", "numero", "complemento"],
  ["esportes"],
  ["email", "confirmEmail", "senha", "confirmSenha"],
];
type CampoCadastroProps = {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
};

function CampoCadastro({
  id,
  label,
  error,
  optional = false,
  children,
}: CampoCadastroProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#1f2937]">
        <span>{label}</span>
        <span className="text-xs font-medium text-[#475569]">
          {optional ? "opcional" : "obrigatório"}
        </span>
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-2 text-xs text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function CadastroUsuarioForm() {
  const { form, onSubmit } = useCadastroUsuario();
  const [etapaAtual, setEtapaAtual] = useState(0);
  const [senhaVisivel, setSenhaVisivel] = useState(false);
  const [confirmSenhaVisivel, setConfirmSenhaVisivel] = useState(false);
  const [fotoPerfil, setFotoPerfil] = useState<File | null>(null);
  const [previaFotoPerfil, setPreviaFotoPerfil] = useState<string | null>(null);
  const previaFotoPerfilRef = useRef<string | null>(null);
  const [erroFotoPerfil, setErroFotoPerfil] = useState("");
  const tipoUsuario = form.watch("tipoUsuario");
  const esportesSelecionados = form.watch("esportes");
  const hasGlobalError = Boolean(form.formState.errors.root);
  const cepField = form.register("cep");
  const { cepCarregando, feedbackCep, consultarCep, invalidarConsulta } = useBuscaCep(
    (endereco) => {
      const logradouroCompleto = [endereco.logradouro, endereco.bairro]
        .filter(Boolean)
        .join(", ");
      form.setValue("endereco", logradouroCompleto, {
        shouldDirty: true,
        shouldValidate: true,
      });
      form.setValue("cidade", endereco.cidade, { shouldDirty: true, shouldValidate: true });
      form.setValue("estado", endereco.estado, { shouldDirty: true, shouldValidate: true });
    },
  );

  useEffect(() => () => {
    if (previaFotoPerfilRef.current) {
      URL.revokeObjectURL(previaFotoPerfilRef.current);
    }
  }, []);

  async function avancarEtapa() {
    const campos = camposPorEtapa[etapaAtual] ?? [];
    const valido = await form.trigger(campos, { shouldFocus: true });
    if (valido) {
      setEtapaAtual((etapa) => Math.min(etapa + 1, etapas.length - 1));
    }
  }

  function enviarEtapa(event: FormEvent<HTMLFormElement>) {
    if (etapaAtual < etapas.length - 1) {
      event.preventDefault();
      void avancarEtapa();
      return;
    }

    void onSubmit(fotoPerfil)(event);
  }

  function selecionarFotoPerfil(event: ChangeEvent<HTMLInputElement>) {
    const imagem = event.currentTarget.files?.[0] ?? null;
    event.currentTarget.value = "";
    setErroFotoPerfil("");
    if (!imagem) return;

    function limparPrevia() {
      if (previaFotoPerfilRef.current) {
        URL.revokeObjectURL(previaFotoPerfilRef.current);
        previaFotoPerfilRef.current = null;
      }
      setPreviaFotoPerfil(null);
    }

    if (imagem.size > 5 * 1024 * 1024) {
      setFotoPerfil(null);
      limparPrevia();
      setErroFotoPerfil("A foto deve ter no máximo 5 MB.");
      return;
    }

    const formatoPermitido =
      imagem.type === "image/png" ||
      imagem.type === "image/jpeg" ||
      /\.(png|jpe?g)$/i.test(imagem.name);
    if (!formatoPermitido) {
      setFotoPerfil(null);
      limparPrevia();
      setErroFotoPerfil("Selecione uma imagem PNG ou JPEG.");
      return;
    }

    limparPrevia();
    const urlPrevia = URL.createObjectURL(imagem);
    previaFotoPerfilRef.current = urlPrevia;
    setPreviaFotoPerfil(urlPrevia);
    setFotoPerfil(imagem);
  }

  function alternarEsporte(esporte: string) {
    const selecionados = form.getValues("esportes");
    form.setValue(
      "esportes",
      selecionados.includes(esporte)
        ? selecionados.filter((item) => item !== esporte)
        : [...selecionados, esporte],
      { shouldDirty: true, shouldValidate: true },
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f5f5] px-4 py-8" aria-labelledby="cadastro-title">
      <div className="mx-auto flex min-h-[428px] max-w-[1200px] overflow-hidden bg-white shadow-[0_1px_8px_rgba(15,23,42,0.06)]">
        <aside className="flex w-full items-center justify-center bg-white p-8 md:w-1/2" aria-label="Logo e apresentação do SportMatch">
          <div className="text-center">
            <Image
              src="/Logo%20Container.svg"
              alt="Logo SportMatch"
              width={160}
              height={96}
              priority
              className="mx-auto mb-6 h-auto w-40"
            />

            <h1 className="text-4xl font-black tracking-tight text-[#0d2947]">
              SportMatch
            </h1>

            <p className="mt-4 text-lg text-[#f97316]">
              Crie sua conta agora mesmo
            </p>
          </div>
        </aside>

        <section className="flex w-full items-center justify-center bg-[#e6edf2] p-6 md:w-1/2 md:p-10">
          <div className="w-full max-w-[360px]">
            <Link
              href="/login"
              className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#f97316] underline-offset-4 hover:text-[#ea580c] hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#fcd7a5]"
            >
              <span aria-hidden="true">←</span>
              <span>Voltar para login</span>
            </Link>

            <h2 id="cadastro-title" className="text-4xl font-bold text-[#0d2947]">
              Cadastre-se
            </h2>
            <p className="mt-2 text-base text-[#4b5d75]">
              {etapas[etapaAtual].descricao}
            </p>

            <ol className="mt-5 grid grid-cols-4 gap-1" aria-label="Etapas do cadastro">
              {etapas.map((etapa, indice) => (
                <li
                  key={etapa.titulo}
                  aria-current={indice === etapaAtual ? "step" : undefined}
                  className="flex flex-col items-center gap-1 text-center"
                >
                  <span
                    className={indice === etapaAtual
                      ? "flex h-7 w-7 items-center justify-center rounded-full bg-[#f97316] text-xs font-bold text-white"
                      : indice < etapaAtual
                        ? "flex h-7 w-7 items-center justify-center rounded-full bg-[#0d2947] text-xs font-bold text-white"
                        : "flex h-7 w-7 items-center justify-center rounded-full border border-slate-300 bg-white text-xs font-semibold text-slate-500"}
                  >
                    {indice + 1}
                  </span>
                  <span className={indice === etapaAtual ? "text-[10px] font-semibold text-[#0d2947]" : "text-[10px] text-slate-500"}>
                    {etapa.titulo}
                  </span>
                </li>
              ))}
            </ol>

            {hasGlobalError ? (
              <div
                role="alert"
                aria-live="assertive"
                className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700"
              >
                {form.formState.errors.root?.message}
              </div>
            ) : null}

            <form onSubmit={enviarEtapa} className="mt-8 space-y-4" noValidate>
              <fieldset className="space-y-4 border-0 p-0">
                <legend className="sr-only">Dados de cadastro do usuário</legend>

                {etapaAtual === 0 ? (
                  <>
                <div>
                  <label htmlFor="tipoUsuario" className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#1f2937]">
                    <span>Tipo de usuário</span>
                    <span className="text-xs font-medium text-[#475569]">obrigatório</span>
                  </label>
                  <select
                    id="tipoUsuario"
                    defaultValue="atleta"
                    aria-required="true"
                    aria-invalid={Boolean(form.formState.errors.tipoUsuario)}
                    aria-describedby={form.formState.errors.tipoUsuario ? "tipoUsuario-error" : undefined}
                    {...form.register("tipoUsuario")}
                    className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-[#f59e0b] focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                  >
                    <option value="atleta">Atleta</option>
                    <option value="organizador">Organizador</option>
                    <option value="locador">Locador</option>
                  </select>
                  {form.formState.errors.tipoUsuario ? (
                    <p id="tipoUsuario-error" role="alert" className="mt-2 text-xs text-red-600">
                      {form.formState.errors.tipoUsuario.message}
                    </p>
                  ) : null}
                </div>

                <section className="space-y-4 border-t border-slate-200 pt-4" aria-labelledby="dados-pessoais-title">
                  <h3 id="dados-pessoais-title" className="text-base font-bold text-[#0d2947]">
                    Dados pessoais
                  </h3>
                  <CampoCadastro
                    id="nomeCompleto"
                    label="Nome completo"
                    error={form.formState.errors.nomeCompleto?.message}
                  >
                    <input
                      id="nomeCompleto"
                      autoComplete="name"
                      required
                      aria-invalid={Boolean(form.formState.errors.nomeCompleto)}
                      aria-describedby={form.formState.errors.nomeCompleto ? "nomeCompleto-error" : undefined}
                      {...form.register("nomeCompleto")}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-[#f59e0b] focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                    />
                  </CampoCadastro>

                  <CampoCadastro
                    id="nomeSocial"
                    label="Como deseja ser chamado?"
                    optional
                    error={form.formState.errors.nomeSocial?.message}
                  >
                    <input
                      id="nomeSocial"
                      aria-invalid={Boolean(form.formState.errors.nomeSocial)}
                      aria-describedby={form.formState.errors.nomeSocial ? "nomeSocial-error" : undefined}
                      {...form.register("nomeSocial")}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-[#f59e0b] focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                    />
                  </CampoCadastro>

                  <CampoCadastro
                    id="genero"
                    label="Gênero"
                    error={form.formState.errors.genero?.message}
                  >
                    <select
                      id="genero"
                      required
                      aria-invalid={Boolean(form.formState.errors.genero)}
                      aria-describedby={form.formState.errors.genero ? "genero-error" : undefined}
                      {...form.register("genero")}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-[#f59e0b] focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                    >
                      <option>Masculino</option>
                      <option>Feminino</option>
                      <option>Prefiro não informar</option>
                    </select>
                  </CampoCadastro>

                  <CampoCadastro
                    id="cpf"
                    label={tipoUsuario === "atleta" ? "CPF" : "CPF ou CNPJ"}
                    error={form.formState.errors.cpf?.message}
                  >
                    <input
                      id="cpf"
                      autoComplete="off"
                      required
                      aria-invalid={Boolean(form.formState.errors.cpf)}
                      aria-describedby={form.formState.errors.cpf ? "cpf-error" : undefined}
                      {...form.register("cpf")}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-[#f59e0b] focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                    />
                  </CampoCadastro>

                  <CampoCadastro
                    id="telefone"
                    label="Telefone"
                    error={form.formState.errors.telefone?.message}
                  >
                    <input
                      id="telefone"
                      type="tel"
                      autoComplete="tel"
                      required
                      aria-invalid={Boolean(form.formState.errors.telefone)}
                      aria-describedby={form.formState.errors.telefone ? "telefone-error" : undefined}
                      {...form.register("telefone")}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-[#f59e0b] focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                    />
                  </CampoCadastro>

                  <CampoCadastro
                    id="dataNascimento"
                    label="Data de nascimento"
                    error={form.formState.errors.dataNascimento?.message}
                  >
                    <input
                      id="dataNascimento"
                      type="date"
                      required
                      aria-invalid={Boolean(form.formState.errors.dataNascimento)}
                      aria-describedby={form.formState.errors.dataNascimento ? "dataNascimento-error" : undefined}
                      {...form.register("dataNascimento")}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-[#f59e0b] focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                    />
                  </CampoCadastro>
                  </section>
                  </>
                ) : null}

                {etapaAtual === 1 ? (
                  <section className="space-y-4 border-t border-slate-200 pt-4" aria-labelledby="endereco-title">
                  <h3 id="endereco-title" className="text-base font-bold text-[#0d2947]">
                    Endereço
                  </h3>
                  <CampoCadastro
                    id="cep"
                    label="CEP"
                    error={form.formState.errors.cep?.message}
                  >
                    <input
                      id="cep"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      placeholder="00000-000"
                      required
                      aria-busy={cepCarregando}
                      aria-invalid={Boolean(form.formState.errors.cep)}
                      aria-describedby={form.formState.errors.cep ? "cep-error" : undefined}
                      {...cepField}
                      onChange={(event) => {
                        void cepField.onChange(event);
                        invalidarConsulta();
                      }}
                      onBlur={(event) => {
                        void cepField.onBlur(event);
                        void consultarCep(event.currentTarget.value);
                      }}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#f59e0b] focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                    />
                  </CampoCadastro>
                  <p className="-mt-2 text-xs text-[#475569]">
                    Ao sair do campo com um CEP válido, rua, bairro, cidade e estado serão preenchidos automaticamente.
                  </p>
                  {cepCarregando ? (
                    <p role="status" aria-live="polite" className="text-xs text-[#475569]">
                      Consultando CEP...
                    </p>
                  ) : feedbackCep ? (
                    <p
                      role={feedbackCep.erro ? "alert" : "status"}
                      aria-live={feedbackCep.erro ? "assertive" : "polite"}
                      className={feedbackCep.erro ? "text-xs font-medium text-red-600" : "text-xs text-[#08764e]"}
                    >
                      {feedbackCep.mensagem}
                    </p>
                  ) : null}

                  <CampoCadastro
                    id="estado"
                    label="Estado"
                    error={form.formState.errors.estado?.message}
                  >
                    <input
                      id="estado"
                      autoComplete="address-level1"
                      required
                      aria-invalid={Boolean(form.formState.errors.estado)}
                      aria-describedby={form.formState.errors.estado ? "estado-error" : undefined}
                      {...form.register("estado")}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-[#f59e0b] focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                    />
                  </CampoCadastro>

                  <CampoCadastro
                    id="cidade"
                    label="Cidade"
                    error={form.formState.errors.cidade?.message}
                  >
                    <input
                      id="cidade"
                      autoComplete="address-level2"
                      required
                      aria-invalid={Boolean(form.formState.errors.cidade)}
                      aria-describedby={form.formState.errors.cidade ? "cidade-error" : undefined}
                      {...form.register("cidade")}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-[#f59e0b] focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                    />
                  </CampoCadastro>

                  <CampoCadastro
                    id="endereco"
                    label="Endereço"
                    error={form.formState.errors.endereco?.message}
                  >
                    <input
                      id="endereco"
                      autoComplete="street-address"
                      required
                      aria-invalid={Boolean(form.formState.errors.endereco)}
                      aria-describedby={form.formState.errors.endereco ? "endereco-error" : undefined}
                      {...form.register("endereco")}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-[#f59e0b] focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                    />
                  </CampoCadastro>

                  <CampoCadastro
                    id="numero"
                    label="Número"
                    error={form.formState.errors.numero?.message}
                  >
                    <input
                      id="numero"
                      inputMode="numeric"
                      required
                      aria-invalid={Boolean(form.formState.errors.numero)}
                      aria-describedby={form.formState.errors.numero ? "numero-error" : undefined}
                      {...form.register("numero")}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-[#f59e0b] focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                    />
                  </CampoCadastro>

                  <CampoCadastro
                    id="complemento"
                    label="Complemento"
                    optional
                    error={form.formState.errors.complemento?.message}
                  >
                    <input
                      id="complemento"
                      aria-invalid={Boolean(form.formState.errors.complemento)}
                      aria-describedby={form.formState.errors.complemento ? "complemento-error" : undefined}
                      {...form.register("complemento")}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-[#f59e0b] focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                    />
                  </CampoCadastro>
                  </section>
                ) : null}

                {etapaAtual === 2 ? (
                  <section className="space-y-4 border-t border-slate-200 pt-4" aria-labelledby="preferencias-title">
                    <h3 id="preferencias-title" className="text-base font-bold text-[#0d2947]">
                      Esportes de interesse <span className="text-xs font-medium text-[#475569]">opcional</span>
                    </h3>
                  <div>
                    <div className="flex flex-wrap gap-2" role="group" aria-label="Selecione seus esportes de interesse">
                      {ESPORTES_DISPONIVEIS.map((esporte) => {
                        const selecionado = esportesSelecionados.includes(esporte);
                        return (
                          <button
                            key={esporte}
                            type="button"
                            aria-pressed={selecionado}
                            onClick={() => alternarEsporte(esporte)}
                            className={selecionado
                              ? "min-h-10 rounded-full border border-[#f97316] bg-[#fff3eb] px-3 text-xs font-medium text-[#f97316] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d2947]"
                              : "min-h-10 rounded-full border border-slate-200 bg-white px-3 text-xs text-[#405466] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d2947]"}
                          >
                            {esporte}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                    <div className="border-t border-slate-200 pt-4">
                      <h4 className="text-sm font-semibold text-[#1f2937]">
                        Foto de perfil <span className="text-xs font-medium text-[#475569]">opcional</span>
                      </h4>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <div
                        className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#f97316] text-lg font-bold text-[#f97316]"
                        aria-label={fotoPerfil ? "Prévia da foto de perfil selecionada" : "Prévia da foto de perfil"}
                      >
                        {previaFotoPerfil ? (
                          <Image
                            src={previaFotoPerfil}
                            alt="Prévia da foto de perfil selecionada"
                            fill
                            sizes="64px"
                            unoptimized
                            className="object-cover"
                          />
                        ) : (
                          "U"
                        )}
                      </div>
                      <div className="flex min-w-[180px] flex-1 flex-col items-start gap-2">
                        <p className="text-xs text-[#475569]">PNG ou JPEG, até 5 MB.</p>
                        <label
                          htmlFor="fotoPerfilCadastro"
                          className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-[#f97316] bg-white px-4 text-sm font-semibold text-[#c2410c] hover:bg-[#fff7f2] focus-within:ring-2 focus-within:ring-[#0d2947]"
                        >
                          Escolher foto
                        </label>
                        <input
                          id="fotoPerfilCadastro"
                          type="file"
                          accept="image/png,image/jpeg"
                          className="sr-only"
                          onChange={selecionarFotoPerfil}
                        />
                        <p className="max-w-full truncate text-xs text-[#475569]" aria-live="polite">
                          {fotoPerfil?.name ?? "Nenhuma foto selecionada"}
                        </p>
                      </div>
                    </div>
                      {erroFotoPerfil ? (
                        <p role="alert" className="mt-2 text-xs font-medium text-red-600">
                          {erroFotoPerfil}
                        </p>
                      ) : null}
                    </div>
                  </section>
                ) : null}

                {etapaAtual === 3 ? (
                  <>
                <div>
                  <label htmlFor="email" className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#1f2937]">
                    <span>E-mail</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    placeholder="Digite seu e-mail"
                    autoComplete="email"
                    required
                    aria-required="true"
                    aria-invalid={Boolean(form.formState.errors.email)}
                    aria-describedby={form.formState.errors.email ? "email-error" : undefined}
                    {...form.register("email")}
                    className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#f59e0b] focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                  />
                  {form.formState.errors.email ? (
                    <p id="email-error" role="alert" className="mt-2 text-xs text-red-600">
                      {form.formState.errors.email.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="confirmEmail" className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#1f2937]">
                    <span>Repita o e-mail</span>
                  </label>
                  <input
                    id="confirmEmail"
                    type="email"
                    placeholder="Confirme seu e-mail"
                    autoComplete="email"
                    required
                    aria-required="true"
                    aria-invalid={Boolean(form.formState.errors.confirmEmail)}
                    aria-describedby={form.formState.errors.confirmEmail ? "confirmEmail-error" : undefined}
                    {...form.register("confirmEmail")}
                    className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#f59e0b] focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                  />
                  {form.formState.errors.confirmEmail ? (
                    <p id="confirmEmail-error" role="alert" className="mt-2 text-xs text-red-600">
                      {form.formState.errors.confirmEmail.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="senha" className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#1f2937]">
                    <span>Crie uma senha</span>
                  </label>
                  <div className="relative">
                    <input
                      id="senha"
                      type={senhaVisivel ? "text" : "password"}
                      placeholder="Crie sua senha"
                      autoComplete="new-password"
                      required
                      aria-required="true"
                      aria-invalid={Boolean(form.formState.errors.senha)}
                      aria-describedby={form.formState.errors.senha ? "senha-error" : undefined}
                      {...form.register("senha")}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 pr-12 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#f59e0b] focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                    />
                    <button
                      type="button"
                      onClick={() => setSenhaVisivel((visible) => !visible)}
                      aria-label={senhaVisivel ? "Esconder senha" : "Mostrar senha"}
                      aria-pressed={senhaVisivel}
                      className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[#4b5d75] hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#fcd7a5]"
                    >
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
                        <circle cx="12" cy="12" r="2.5" />
                        {senhaVisivel ? null : <path d="m4 4 16 16" />}
                      </svg>
                    </button>
                  </div>
                  {form.formState.errors.senha ? (
                    <p id="senha-error" role="alert" className="mt-2 text-xs text-red-600">
                      {form.formState.errors.senha.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="confirmSenha" className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#1f2937]">
                    <span>Repita a senha</span>
                  </label>
                  <div className="relative">
                    <input
                      id="confirmSenha"
                      type={confirmSenhaVisivel ? "text" : "password"}
                      placeholder="Repita sua senha"
                      autoComplete="new-password"
                      required
                      aria-required="true"
                      aria-invalid={Boolean(form.formState.errors.confirmSenha)}
                      aria-describedby={form.formState.errors.confirmSenha ? "confirmSenha-error" : undefined}
                      {...form.register("confirmSenha")}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 pr-12 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#f59e0b] focus:outline-none focus:ring-4 focus:ring-[#fcd7a5]"
                    />
                    <button
                      type="button"
                      onClick={() => setConfirmSenhaVisivel((visible) => !visible)}
                      aria-label={confirmSenhaVisivel ? "Esconder senha" : "Mostrar senha"}
                      aria-pressed={confirmSenhaVisivel}
                      className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[#4b5d75] hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#fcd7a5]"
                    >
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
                        <circle cx="12" cy="12" r="2.5" />
                        {confirmSenhaVisivel ? null : <path d="m4 4 16 16" />}
                      </svg>
                    </button>
                  </div>
                  {form.formState.errors.confirmSenha ? (
                    <p id="confirmSenha-error" role="alert" className="mt-2 text-xs text-red-600">
                      {form.formState.errors.confirmSenha.message}
                    </p>
                  ) : null}
                </div>
                  </>
                ) : null}
              </fieldset>

              <div className="mt-4 flex gap-3">
                {etapaAtual > 0 ? (
                  <button
                    type="button"
                    onClick={() => setEtapaAtual((etapa) => Math.max(etapa - 1, 0))}
                    className="h-12 flex-1 rounded-xl border border-[#0d2947] bg-white text-sm font-bold text-[#0d2947] transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#cbd5e1]"
                  >
                    Voltar
                  </button>
                ) : null}
                {etapaAtual < etapas.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => void avancarEtapa()}
                    className="h-12 flex-1 rounded-xl bg-[#4ec18a] text-base font-bold text-white transition hover:bg-[#42b07d] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#bfe8d1]"
                  >
                    Continuar
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={form.formState.isSubmitting}
                    aria-busy={form.formState.isSubmitting}
                    className="h-12 flex-1 rounded-xl bg-[#4ec18a] text-base font-bold text-white transition hover:bg-[#42b07d] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#bfe8d1] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {form.formState.isSubmitting ? "Enviando..." : "Criar conta"}
                  </button>
                )}
              </div>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}

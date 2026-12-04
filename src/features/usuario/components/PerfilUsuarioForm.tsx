"use client";

import Image from "next/image";

import { usePerfilUsuario } from "@/features/usuario/hooks/usePerfilUsuario";
import { ESPORTES_DISPONIVEIS } from "@/features/usuario/constants/esportes";
import { useBuscaCep } from "@/features/usuario/hooks/useBuscaCep";
import { usePerfilUsuarioAtual } from "@/features/usuario/hooks/usePerfilUsuarioAtual";

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
};

function Field({ id, label, error, required = true, children }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="flex items-center gap-2 text-xs font-medium text-[#405466]">
        <span>{label}</span>
        <span className="text-[10px] text-[#475569]">{required ? "obrigatório" : "opcional"}</span>
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const inputClassName =
  "h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-xs text-[#102f48] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f97316]";

export function PerfilUsuarioForm() {
  const {
    form,
    email,
    onSubmit,
    feedback,
    feedbackFoto,
    salvandoFoto,
    salvarFotoPerfil,
    erroCarregamento,
    esportesSelecionados,
    alternarEsporte,
    confirmandoExclusao,
    setConfirmandoExclusao,
    excluirUsuario,
  } = usePerfilUsuario();
  const { fotoPerfilUrl } = usePerfilUsuarioAtual();
  const { errors } = form.formState;
  const nome = form.watch("nomeCompleto").trim();
  const nomeExibido = form.watch("nomeSocial").trim() || nome;
  const iniciais = nomeExibido.split(/\s+/).slice(0, 2).map((parte) => parte[0]).join("").toUpperCase() || "U";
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

  return (
    <main className="min-h-screen bg-[#e5ebef] p-10" aria-labelledby="perfil-title">
      <div className="w-full">
        <header className="mb-5">
          <div>
            <h1 className="text-2xl font-extrabold text-[#092d4a]" id="perfil-title">Atualizar usuário</h1>
            <p className="mt-1 text-xs text-[#f97316]">
              Edite seus dados pessoais e preferências do perfil.
            </p>
          </div>
        </header>

        <form onSubmit={onSubmit} noValidate>
          {erroCarregamento ? (
            <p role="alert" className="mb-4 rounded-lg bg-white p-3 text-sm font-medium text-red-700">
              {erroCarregamento}
            </p>
          ) : null}
          <div className="grid gap-6 rounded-2xl bg-white p-5 shadow-sm lg:grid-cols-[1.2fr_0.8fr] lg:p-6">
            <div className="space-y-6">
              <section aria-labelledby="informacoes-perfil-title">
                <h2 id="informacoes-perfil-title" className="border-b border-slate-200 pb-2 text-base font-semibold text-[#092d4a]">
                  Informações do perfil
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field id="nomeCompleto" label="Nome completo" error={errors.nomeCompleto?.message}>
                    <input id="nomeCompleto" aria-required="true" aria-invalid={Boolean(errors.nomeCompleto)} aria-describedby={errors.nomeCompleto ? "nomeCompleto-error" : undefined} autoComplete="name" {...form.register("nomeCompleto")} className={inputClassName} />
                  </Field>
                  <Field id="nomeSocial" label="Como deseja ser chamado?" required={false} error={errors.nomeSocial?.message}>
                    <input id="nomeSocial" aria-invalid={Boolean(errors.nomeSocial)} aria-describedby={errors.nomeSocial ? "nomeSocial-error" : undefined} {...form.register("nomeSocial")} className={inputClassName} />
                  </Field>
                  <Field id="email" label="E-mail" required={false}>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      disabled
                      autoComplete="email"
                      className={`${inputClassName} bg-slate-50 text-slate-600`}
                    />
                  </Field>
                  <Field id="perfil" label="Perfil" error={errors.perfil?.message}>
                    <input
                      id="perfil"
                      value={form.watch("perfil")}
                      disabled
                      aria-describedby={errors.perfil ? "perfil-error" : undefined}
                      className={inputClassName}
                    />
                    <input type="hidden" {...form.register("perfil")} />
                  </Field>
                </div>
              </section>

              <section aria-labelledby="informacoes-pessoais-title">
                <h2 id="informacoes-pessoais-title" className="border-b border-slate-200 pb-2 text-base font-semibold text-[#092d4a]">
                  Informações pessoais
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field id="genero" label="Gênero" error={errors.genero?.message}>
                    <select id="genero" aria-required="true" aria-invalid={Boolean(errors.genero)} aria-describedby={errors.genero ? "genero-error" : undefined} {...form.register("genero")} className={inputClassName}>
                      <option>Masculino</option>
                      <option>Feminino</option>
                      <option>Prefiro não informar</option>
                    </select>
                  </Field>
                  <Field id="cpf" label="CPF" error={errors.cpf?.message}>
                    <input id="cpf" aria-required="true" aria-invalid={Boolean(errors.cpf)} aria-describedby={errors.cpf ? "cpf-error" : undefined} autoComplete="off" {...form.register("cpf")} className={inputClassName} />
                  </Field>
                  <Field id="telefone" label="Telefone" error={errors.telefone?.message}>
                    <input id="telefone" type="tel" aria-required="true" aria-invalid={Boolean(errors.telefone)} aria-describedby={errors.telefone ? "telefone-error" : undefined} autoComplete="tel" {...form.register("telefone")} className={inputClassName} />
                  </Field>
                  <Field id="dataNascimento" label="Data de nascimento" error={errors.dataNascimento?.message}>
                    <input id="dataNascimento" type="date" aria-required="true" aria-invalid={Boolean(errors.dataNascimento)} aria-describedby={errors.dataNascimento ? "dataNascimento-error" : undefined} {...form.register("dataNascimento")} className={inputClassName} />
                  </Field>
                </div>
              </section>

              <section aria-labelledby="endereco-title">
                <h2 id="endereco-title" className="border-b border-slate-200 pb-2 text-base font-semibold text-[#092d4a]">
                  Endereço
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(130px,0.65fr)_1fr_1fr]">
                  <Field id="cep" label="CEP" error={errors.cep?.message}>
                    <input
                      id="cep"
                      inputMode="numeric"
                      aria-required="true"
                      aria-busy={cepCarregando}
                      aria-invalid={Boolean(errors.cep)}
                      aria-describedby={errors.cep ? "cep-error" : undefined}
                      autoComplete="postal-code"
                      placeholder="00000-000"
                      {...cepField}
                      onChange={(event) => {
                        void cepField.onChange(event);
                        invalidarConsulta();
                      }}
                      onBlur={(event) => {
                        void cepField.onBlur(event);
                        void consultarCep(event.currentTarget.value);
                      }}
                      className={inputClassName}
                    />
                    <p className="text-[11px] text-[#475569]">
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
                        className={feedbackCep.erro ? "text-xs font-medium text-red-700" : "text-xs text-[#08764e]"}
                      >
                        {feedbackCep.mensagem}
                      </p>
                    ) : null}
                  </Field>
                  <Field id="estado" label="Estado" error={errors.estado?.message}>
                    <input id="estado" aria-required="true" aria-invalid={Boolean(errors.estado)} aria-describedby={errors.estado ? "estado-error" : undefined} autoComplete="address-level1" {...form.register("estado")} className={inputClassName} />
                  </Field>
                  <Field id="cidade" label="Cidade" error={errors.cidade?.message}>
                    <input id="cidade" aria-required="true" aria-invalid={Boolean(errors.cidade)} aria-describedby={errors.cidade ? "cidade-error" : undefined} autoComplete="address-level2" {...form.register("cidade")} className={inputClassName} />
                  </Field>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_minmax(90px,0.25fr)]">
                  <Field id="endereco" label="Endereço" error={errors.endereco?.message}>
                    <input id="endereco" aria-required="true" aria-invalid={Boolean(errors.endereco)} aria-describedby={errors.endereco ? "endereco-error" : undefined} autoComplete="street-address" {...form.register("endereco")} className={inputClassName} />
                  </Field>
                  <Field id="numero" label="Número" error={errors.numero?.message}>
                    <input id="numero" inputMode="numeric" aria-required="true" aria-invalid={Boolean(errors.numero)} aria-describedby={errors.numero ? "numero-error" : undefined} {...form.register("numero")} className={inputClassName} />
                  </Field>
                </div>
                <div className="mt-4 max-w-[520px]">
                  <Field id="complemento" label="Complemento" required={false} error={errors.complemento?.message}>
                    <input id="complemento" aria-invalid={Boolean(errors.complemento)} aria-describedby={errors.complemento ? "complemento-error" : undefined} {...form.register("complemento")} className={inputClassName} />
                  </Field>
                </div>
              </section>
            </div>

            <aside className="space-y-7" aria-label="Foto e preferências do perfil">
              <section aria-labelledby="foto-title">
                <h2 id="foto-title" className="text-base font-semibold text-[#092d4a]">Foto de perfil</h2>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <div className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 border-[#f97316] text-lg font-bold text-[#f97316]" aria-label="Foto de perfil">
                    {fotoPerfilUrl ? (
                      <Image
                        src={fotoPerfilUrl}
                        alt=""
                        fill
                        sizes="64px"
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      iniciais
                    )}
                  </div>
                  <div className="flex min-w-[150px] flex-1 flex-col gap-2">
                    <p className="text-xs text-[#475569]">
                      PNG ou JPEG, até 5 MB.
                    </p>
                    <label
                      htmlFor="fotoPerfil"
                      className="inline-flex min-h-10 w-fit cursor-pointer items-center rounded-md border border-[#f97316] px-3 text-xs font-semibold text-[#c2410c] hover:bg-[#fff7f2] focus-within:ring-2 focus-within:ring-[#092d4a]"
                    >
                      {salvandoFoto ? "Enviando foto..." : "Selecionar foto"}
                    </label>
                    <input
                      id="fotoPerfil"
                      type="file"
                      accept="image/png,image/jpeg"
                      disabled={salvandoFoto}
                      className="sr-only"
                      onChange={(event) => {
                        const imagem = event.currentTarget.files?.[0];
                        event.currentTarget.value = "";
                        if (imagem) void salvarFotoPerfil(imagem);
                      }}
                    />
                    {feedbackFoto ? (
                      <p
                        role={feedbackFoto.erro ? "alert" : "status"}
                        aria-live={feedbackFoto.erro ? "assertive" : "polite"}
                        className={feedbackFoto.erro ? "text-xs font-medium text-red-700" : "text-xs font-medium text-[#08764e]"}
                      >
                        {feedbackFoto.mensagem}
                      </p>
                    ) : null}
                  </div>
                </div>
              </section>

              <section aria-labelledby="esportes-title">
                <h2 id="esportes-title" className="border-b border-slate-200 pb-2 text-base font-semibold text-[#092d4a]">Esportes de interesse</h2>
                <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Selecione seus esportes de interesse">
                  {ESPORTES_DISPONIVEIS.map((esporte) => {
                    const selecionado = esportesSelecionados.includes(esporte);
                    return (
                      <button
                        key={esporte}
                        type="button"
                        aria-pressed={selecionado}
                        onClick={() => alternarEsporte(esporte)}
                        className={selecionado ? "min-h-11 rounded-full border border-[#ff6b0b] bg-[#fff3eb] px-3 text-xs font-medium text-[#ff6b0b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#092d4a]" : "min-h-11 rounded-full border border-slate-200 bg-white px-3 text-xs text-[#405466] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#092d4a]"}
                      >
                        {esporte}
                      </button>
                    );
                  })}
                </div>
              </section>
            </aside>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-end gap-4">
            {feedback ? (
              <p
                role={feedback.erro ? "alert" : "status"}
                aria-live={feedback.erro ? "assertive" : "polite"}
                className={feedback.erro ? "text-sm font-medium text-red-700" : "text-sm font-medium text-[#08764e]"}
              >
                {feedback.mensagem}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={form.formState.isSubmitting}
              aria-busy={form.formState.isSubmitting}
              className="min-h-11 min-w-[180px] rounded-md bg-[#ff6b0b] px-5 text-sm font-semibold text-white transition hover:bg-[#e85e05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#092d4a] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {form.formState.isSubmitting ? "Salvando..." : "Salvar Alterações"}
            </button>
          </div>
        </form>

        <section
          aria-labelledby="excluir-conta-title"
          className="mt-8 rounded-2xl border border-red-200 bg-white p-5 shadow-sm"
        >
          <h2 id="excluir-conta-title" className="text-base font-semibold text-[#7f1d1d]">
            Excluir usuário
          </h2>
          <p className="mt-2 text-sm text-[#475569]">
            A exclusão remove sua conta e os dados de perfil do servidor.
          </p>
          {!confirmandoExclusao ? (
            <button
              type="button"
              onClick={() => setConfirmandoExclusao(true)}
              className="mt-4 inline-flex min-h-11 items-center rounded-md border border-red-700 px-4 text-sm font-semibold text-red-800 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-800 focus-visible:ring-offset-2"
            >
              Excluir minha conta
            </button>
          ) : (
            <div
              role="alert"
              aria-labelledby="confirmar-exclusao-title"
              className="mt-4 rounded-lg border border-red-300 bg-red-50 p-4"
            >
              <h3 id="confirmar-exclusao-title" className="font-semibold text-red-900">
                Tem certeza que deseja excluir sua conta?
              </h3>
              <p className="mt-1 text-sm text-red-900">
                Esta ação não pode ser desfeita. Você será desconectado e voltará ao cadastro.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmandoExclusao(false)}
                  className="min-h-11 rounded-md border border-slate-400 bg-white px-4 text-sm font-semibold text-[#173a55] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#173a55] focus-visible:ring-offset-2"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={excluirUsuario}
                  className="min-h-11 rounded-md bg-red-800 px-4 text-sm font-semibold text-white hover:bg-red-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-800 focus-visible:ring-offset-2"
                >
                  Sim, excluir conta
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useId, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";

import { criarInscricaoSchema, type InscricaoFormulario } from "@/features/competicao/schemas/inscricao.schema";
import type { CompeticaoDetalhe } from "@/features/competicao/types/competicaoDetalhe";
import type { DadosInscricao } from "@/features/competicao/types/inscricao";

type InscricaoCompeticaoFormProps = {
  competicao: CompeticaoDetalhe;
  onSubmit: (dados: DadosInscricao) => Promise<boolean>;
  onCancel: () => void;
};

export function InscricaoCompeticaoForm({
  competicao,
  onSubmit,
  onCancel,
}: InscricaoCompeticaoFormProps) {
  const headingId = useId();
  const nomeEquipeId = useId();
  const minimo = Math.max(1, competicao.atletasPorEquipe.minimo);
  const maximo = Math.max(minimo, competicao.atletasPorEquipe.maximo);
  const coletiva = competicao.tipoCompeticao
    ? competicao.tipoCompeticao === "coletivo"
    : maximo > 1 || minimo > 1;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const form = useForm<InscricaoFormulario>({
    resolver: zodResolver(criarInscricaoSchema(minimo, maximo, coletiva)),
    mode: "onSubmit",
    defaultValues: {
      nomeEquipe: "",
      integrantes: Array.from({ length: minimo }, () => ""),
    },
  });
  const integrantes = useWatch({
    control: form.control,
    name: "integrantes",
  }) ?? [];
  const { errors, isSubmitting } = form.formState;

  useEffect(() => {
    headingRef.current?.focus();
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onCancel]);

  const handleSubmit = form.handleSubmit(async (dados) => {
    const sucesso = await onSubmit({
      nomeEquipe: coletiva ? dados.nomeEquipe : null,
      integrantes: dados.integrantes.map((integrante) => integrante.trim()),
    });
    if (sucesso) onCancel();
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id={headingId}
              ref={headingRef}
              tabIndex={-1}
              className="text-xl font-bold text-[#0b2f4f] focus:outline-none"
            >
              Inscrição: {competicao.nome}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {coletiva
                ? <>Informe todos os integrantes, incluindo você. Esta competição exige de {minimo} a {maximo} pessoas por equipe.</>
                : "Cada inscrição individual inclui um atleta."}
            </p>
          </div>
          <button
            type="button"
            aria-label="Fechar formulário de inscrição"
            onClick={onCancel}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]"
          >
            ×
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-4">
          {coletiva ? (
            <div className="space-y-2">
              <label htmlFor={nomeEquipeId} className="text-sm font-semibold text-slate-800">
                Nome da equipe
              </label>
              <input
                id={nomeEquipeId}
                {...form.register("nomeEquipe")}
                aria-invalid={Boolean(errors.nomeEquipe)}
                aria-describedby={errors.nomeEquipe ? `${nomeEquipeId}-error` : undefined}
                className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-[#c2410c] focus:outline-none focus:ring-2 focus:ring-orange-200"
              />
              {errors.nomeEquipe ? (
                <p id={`${nomeEquipeId}-error`} role="alert" className="text-xs text-red-700">
                  {errors.nomeEquipe.message}
                </p>
              ) : null}
            </div>
          ) : null}

          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-slate-800">Integrantes</legend>
            {integrantes.map((_, index) => {
              const error = errors.integrantes?.[index]?.message;
              const inputId = `${headingId}-integrante-${index}`;
              return (
                <div key={inputId} className="flex items-start gap-2">
                  <div className="flex-1 space-y-1">
                    <label htmlFor={inputId} className="text-xs font-medium text-slate-600">
                      Integrante {index + 1}
                    </label>
                    <input
                      id={inputId}
                      {...form.register(`integrantes.${index}`)}
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? `${inputId}-error` : undefined}
                      className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-[#c2410c] focus:outline-none focus:ring-2 focus:ring-orange-200"
                    />
                    {error ? (
                      <p id={`${inputId}-error`} role="alert" className="text-xs text-red-700">
                        {error}
                      </p>
                    ) : null}
                  </div>
                  {integrantes.length > minimo ? (
                    <button
                      type="button"
                      aria-label={`Remover integrante ${index + 1}`}
                      onClick={() =>
                        form.setValue(
                          "integrantes",
                          integrantes.filter((_, itemIndex) => itemIndex !== index),
                          { shouldDirty: true, shouldValidate: true },
                        )
                      }
                      className="mt-5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]"
                    >
                      −
                    </button>
                  ) : null}
                </div>
              );
            })}
            {errors.integrantes?.message ? (
              <p role="alert" className="text-xs text-red-700">
                {errors.integrantes.message}
              </p>
            ) : null}
            {integrantes.length < maximo ? (
              <button
                type="button"
                onClick={() =>
                  form.setValue("integrantes", [...integrantes, ""], {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
                className="min-h-10 rounded-lg border border-[#c2410c] px-3 text-sm font-semibold text-[#9a3412] hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]"
              >
                Adicionar integrante
              </button>
            ) : null}
          </fieldset>

          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="min-h-11 rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-11 rounded-lg bg-[#c2410c] px-4 text-sm font-semibold text-white hover:bg-[#9a3412] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c] disabled:cursor-wait disabled:opacity-70"
            >
              {isSubmitting ? "Enviando..." : "Confirmar inscrição"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

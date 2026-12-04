"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";

import { competicaoSchema } from "@/features/competicao/schemas/competicao.schema";
import { useInscricoes } from "@/features/competicao/hooks/useInscricoes";
import { criarCompeticao } from "@/features/competicao/services/competicao.service";
import {
  obterDadosParaEdicao,
  salvarCompeticaoEditada,
} from "@/features/competicao/services/competicaoEdicao.service";
import type { CompeticaoFormValues } from "@/features/competicao/types/competicao";

const defaultValues: CompeticaoFormValues = {
  nome: "",
  esporte: "",
  modalidade: "",
  categoria: "",
  formato: "",
  tipoCompeticao: "coletivo",
  tiposAcessibilidade: [],
  espacoId: "",
  dataInicio: "",
  dataFim: "",
  horarioInicio: "",
  horarioFim: "",
  vagas: 0,
  equipeMinima: 0,
  equipeMaxima: 0,
  valorInscricao: Number.NaN,
  imagemCapa: null,
  descricaoImagem: "",
};

export function useCadastroCompeticao(competicaoId?: string) {
  const router = useRouter();
  const [mensagemSucesso, setMensagemSucesso] = useState("");
  const [imagemAtualUrl, setImagemAtualUrl] = useState<string | null>(null);
  const { recarregarCompeticoes } = useInscricoes();
  const form = useForm<CompeticaoFormValues>({
    resolver: zodResolver(competicaoSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues,
  });
  const { reset, setError } = form;

  useEffect(() => {
    if (!competicaoId) return;

    let ativo = true;
    void obterDadosParaEdicao(competicaoId)
      .then((dados) => {
        if (!ativo) return;
        if (!dados) {
          setError("root", { message: "Competição não encontrada para edição." });
        } else {
          reset(dados.formulario);
          setImagemAtualUrl(dados.imagemUrl);
        }
      })
      .catch((error: unknown) => {
        if (!ativo) return;
        setError("root", {
          message: error instanceof Error ? error.message : "Não foi possível carregar a competição.",
        });
      });

    return () => {
      ativo = false;
    };
  }, [competicaoId, reset, setError]);

  const onSubmit = form.handleSubmit(
    async (values) => {
      try {
        if (competicaoId) {
          await salvarCompeticaoEditada(competicaoId, values);
          await recarregarCompeticoes();
          setMensagemSucesso("Alterações salvas com sucesso.");
          router.push("/minhas-competicoes");
          return;
        }

        await criarCompeticao(values);
        await recarregarCompeticoes();
        router.push("/minhas-competicoes");
      } catch (error: unknown) {
        const message =
          error instanceof Error
            ? error.message
            : "Não foi possível cadastrar a competição.";

        form.setError("root", {
          message,
        });
      }
    },
    (formErrors) => {
      const firstError = Object.keys(formErrors).find(
        (field): field is keyof CompeticaoFormValues => field in defaultValues,
      );

      if (firstError) {
        const field = document.getElementById(firstError);
        field?.focus();
      }
    },
  );

  return {
    form,
    onSubmit,
    mensagemSucesso,
    imagemAtualUrl,
  };
}

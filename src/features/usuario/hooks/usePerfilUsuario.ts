"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { excluirUsuarioArmazenado } from "@/features/usuario/services/excluirUsuario.service";
import {
  salvarFotoPerfilArmazenada,
  obterPerfilArmazenado,
  salvarPerfilArmazenado,
  obterEmailUsuarioAtual,
} from "@/features/usuario/services/perfilUsuario.service";
import {
  perfilSchema,
  type PerfilFormValues,
} from "@/features/usuario/schemas/perfil.schema";

const defaultValues: PerfilFormValues = {
  nomeCompleto: "",
  nomeSocial: "",
  perfil: "Atleta",
  esportes: [],
  genero: "Prefiro não informar",
  cpf: "",
  telefone: "",
  dataNascimento: "",
  cep: "",
  estado: "",
  cidade: "",
  endereco: "",
  numero: "",
  complemento: "",
};

export function usePerfilUsuario() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState<{ mensagem: string; erro: boolean } | null>(null);
  const [feedbackFoto, setFeedbackFoto] = useState<{ mensagem: string; erro: boolean } | null>(null);
  const [salvandoFoto, setSalvandoFoto] = useState(false);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const form = useForm<PerfilFormValues>({
    resolver: zodResolver(perfilSchema),
    mode: "onBlur",
    defaultValues,
  });
  const { reset, setError } = form;

  useEffect(() => {
    let ativo = true;
    try {
      setEmail(obterEmailUsuarioAtual());
    } catch {
      if (ativo) setEmail("");
    }
    void obterPerfilArmazenado()
      .then((perfilSalvo) => {
        if (ativo && perfilSalvo) reset(perfilSalvo.dados);
      })
      .catch((error: unknown) => {
        if (!ativo) return;
        setError("root.carregamento", {
          type: "manual",
          message: error instanceof Error ? error.message : "Não foi possível carregar o perfil.",
        });
      });

    return () => {
      ativo = false;
    };
  }, [reset, setError]);

  const esportesSelecionados = useWatch({
    control: form.control,
    name: "esportes",
  });

  function alternarEsporte(esporte: string) {
    const selecionados = form.getValues("esportes");
    form.setValue(
      "esportes",
      selecionados.includes(esporte)
        ? selecionados.filter((item) => item !== esporte)
        : [...selecionados, esporte],
      { shouldDirty: true, shouldTouch: true },
    );
  }

  const onSubmit = form.handleSubmit(async (dados) => {
    setFeedback(null);
    try {
      await salvarPerfilArmazenado({ dados });
      setFeedback({ mensagem: "Alterações salvas com sucesso.", erro: false });
    } catch (error: unknown) {
      setFeedback({
        mensagem: error instanceof Error ? error.message : "Não foi possível salvar o perfil.",
        erro: true,
      });
    }
  });

  async function salvarFotoPerfil(imagem: File) {
    setFeedbackFoto(null);
    if (imagem.size > 5 * 1024 * 1024) {
      setFeedbackFoto({ mensagem: "A foto deve ter no máximo 5 MB.", erro: true });
      return;
    }

    const formatoPermitido =
      imagem.type === "image/png" ||
      imagem.type === "image/jpeg" ||
      /\.(png|jpe?g)$/i.test(imagem.name);
    if (!formatoPermitido) {
      setFeedbackFoto({ mensagem: "Envie uma imagem PNG ou JPEG.", erro: true });
      return;
    }

    setSalvandoFoto(true);
    try {
      await salvarFotoPerfilArmazenada(imagem);
      setFeedbackFoto({ mensagem: "Foto de perfil atualizada.", erro: false });
    } catch (error) {
      setFeedbackFoto({
        mensagem: error instanceof Error ? error.message : "Não foi possível salvar a foto.",
        erro: true,
      });
    } finally {
      setSalvandoFoto(false);
    }
  }

  async function excluirUsuario() {
    setFeedback(null);
    try {
      await excluirUsuarioArmazenado();
      router.replace("/cadastro");
    } catch (error: unknown) {
      setConfirmandoExclusao(false);
      setFeedback({
        mensagem: error instanceof Error ? error.message : "Não foi possível excluir a conta.",
        erro: true,
      });
    }
  }

  return {
    form,
    email,
    onSubmit,
    feedback,
    feedbackFoto,
    salvandoFoto,
    salvarFotoPerfil,
    confirmandoExclusao,
    setConfirmandoExclusao,
    excluirUsuario,
    erroCarregamento: form.formState.errors.root?.carregamento?.message,
    esportesSelecionados,
    alternarEsporte,
  };
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import type { FormEventHandler } from "react";
import { useForm } from "react-hook-form";

import {
  usuarioSchema,
  type UsuarioFormValues,
} from "@/features/usuario/schemas/usuario.schema";
import { criarUsuario } from "@/features/usuario/services/usuario.service";
import { autenticarUsuario } from "@/features/usuario/services/login.service";
import { USUARIO_CHANGE_EVENT } from "@/features/usuario/hooks/useTipoUsuarioAtual";

export function useCadastroUsuario() {
  const router = useRouter();
  const form = useForm<UsuarioFormValues>({
    resolver: zodResolver(usuarioSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      email: "",
      confirmEmail: "",
      senha: "",
      confirmSenha: "",
      tipoUsuario: "atleta",
      nomeCompleto: "",
      nomeSocial: "",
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
      esportes: [],
    },
  });

  function onSubmit(fotoPerfil?: File | null): FormEventHandler<HTMLFormElement> {
    return form.handleSubmit(
      async (values) => {
        try {
          await criarUsuario({
          email: values.email,
          senha: values.senha,
          tipoUsuario: values.tipoUsuario,
          nomeCompleto: values.nomeCompleto,
          nomeSocial: values.nomeSocial,
          genero: values.genero,
          cpf: values.cpf,
          telefone: values.telefone,
          dataNascimento: values.dataNascimento,
          cep: values.cep,
          estado: values.estado,
          cidade: values.cidade,
          endereco: values.endereco,
          numero: values.numero,
          complemento: values.complemento,
          esportes: values.esportes,
          }, fotoPerfil ?? undefined);
          const sessao = await autenticarUsuario({
            email: values.email,
            senha: values.senha,
          });

          if (typeof window !== "undefined") {
            window.localStorage.setItem("sportmatch-token", sessao.token);
            window.localStorage.setItem(
              "sportmatch-user",
              JSON.stringify({
                email: sessao.email,
                tipoUsuario: sessao.tipoUsuario,
              }),
            );
            window.dispatchEvent(new Event(USUARIO_CHANGE_EVENT));
          }

          form.reset();
          router.push("/dashboard");
        } catch (error: unknown) {
          const message =
            error instanceof Error ? error.message : "Não foi possível criar o usuário.";

          form.setError("root", {
            message,
          });
        }
      },
      (formErrors) => {
        const firstError = Object.keys(formErrors)[0] as keyof UsuarioFormValues | undefined;

        if (firstError) {
          const field = document.getElementById(firstError);
          field?.focus();
        }
      },
    );
  }

  return {
    form,
    onSubmit,
  };
}

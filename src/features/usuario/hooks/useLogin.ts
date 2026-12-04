"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { FormEventHandler } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, type UseFormReturn } from "react-hook-form";

import { autenticarUsuario } from "@/features/usuario/services/login.service";
import { USUARIO_CHANGE_EVENT } from "@/features/usuario/hooks/useTipoUsuarioAtual";
import {
  loginSchema,
  type LoginFormValues,
} from "@/features/usuario/schemas/login.schema";

type UseLoginResult = {
  form: UseFormReturn<LoginFormValues>;
  onSubmit: FormEventHandler<HTMLFormElement>;
  senhaVisivel: boolean;
  status: string;
  alternarVisibilidadeSenha: () => void;
  avisarRecuperacaoIndisponivel: () => void;
};

export function useLogin(): UseLoginResult {
  const router = useRouter();
  const [senhaVisivel, setSenhaVisivel] = useState(false);
  const [status, setStatus] = useState("");
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    defaultValues: {
      email: "",
      senha: "",
      lembrarEmail: false,
    },
  });

  useEffect(() => {
    const emailLembrado = window.localStorage.getItem("sportmatch-remembered-email");
    if (emailLembrado) {
      form.setValue("email", emailLembrado);
      form.setValue("lembrarEmail", true);
    }
  }, [form]);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const { email, senha, lembrarEmail } = values;
      if (lembrarEmail) {
        window.localStorage.setItem("sportmatch-remembered-email", email);
      } else {
        window.localStorage.removeItem("sportmatch-remembered-email");
      }

      const sessao = await autenticarUsuario({ email, senha });
      if (typeof window !== "undefined") {
        window.localStorage.setItem("sportmatch-token", sessao.token);
        window.localStorage.setItem(
          "sportmatch-user",
          JSON.stringify({ email: sessao.email, tipoUsuario: sessao.tipoUsuario }),
        );
        window.dispatchEvent(new Event(USUARIO_CHANGE_EVENT));
      }
      router.push("/dashboard");
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Não foi possível entrar.";

      form.setError("root", { message });
    }
  });

  return {
    form,
    onSubmit,
    senhaVisivel,
    status,
    alternarVisibilidadeSenha: () => setSenhaVisivel((visivel) => !visivel),
    avisarRecuperacaoIndisponivel: () =>
      setStatus("A recuperação de senha ainda não está disponível."),
  };
}

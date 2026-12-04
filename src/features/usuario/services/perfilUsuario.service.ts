import { z } from "zod";

import { USUARIO_CHANGE_EVENT } from "@/features/usuario/hooks/useTipoUsuarioAtual";
import { perfilSchema } from "@/features/usuario/schemas/perfil.schema";
import { httpClient } from "@/lib/http";

const perfilArmazenadoDadosSchema = z.object({
  nomeCompleto: z.string(),
  nomeSocial: z.string(),
  perfil: z.string(),
  genero: z.string(),
  cpf: z.string(),
  telefone: z.string(),
  dataNascimento: z.string(),
  cep: z.string(),
  estado: z.string(),
  cidade: z.string(),
  endereco: z.string(),
  numero: z.string(),
  complemento: z.string(),
  esportes: z.array(z.string()),
});

const perfilArmazenadoSchema = z.object({
  dados: perfilArmazenadoDadosSchema,
});

export type PerfilArmazenado = {
  dados: z.infer<typeof perfilSchema>;
};

type PerfilApiResponse = {
  dados: Record<string, unknown> | null;
};

export function obterEmailUsuarioAtual(): string {
  if (typeof window === "undefined") {
    throw new Error("O perfil só pode ser consultado pelo navegador.");
  }

  const conteudo = window.localStorage.getItem("sportmatch-user");
  if (!conteudo) {
    throw new Error("Faça login para acessar seu perfil.");
  }

  const usuario: unknown = JSON.parse(conteudo);
  if (
    typeof usuario !== "object" ||
    usuario === null ||
    !("email" in usuario) ||
    typeof usuario.email !== "string"
  ) {
    throw new Error("Os dados da sessão estão em um formato inválido.");
  }

  return usuario.email;
}

function normalizarPerfilApi(dados: Record<string, unknown> | null): PerfilArmazenado | null {
  if (!dados) return null;

  const perfil = {
    nomeCompleto: dados.nomeCompleto ?? "",
    nomeSocial: dados.nomeSocial ?? "",
    perfil: typeof dados.perfil === "string"
      ? dados.perfil.toLocaleLowerCase("pt-BR") === "organizador"
        ? "Organizador"
        : dados.perfil.toLocaleLowerCase("pt-BR").startsWith("locador")
          ? "Locador de espaço"
          : "Atleta"
      : "Atleta",
    genero: dados.genero ?? "Prefiro não informar",
    cpf: dados.cpf ?? "",
    telefone: dados.telefone ?? "",
    dataNascimento: dados.dataNascimento ?? "",
    cep: dados.cep ?? "",
    estado: dados.estado ?? "",
    cidade: dados.cidade ?? "",
    endereco: dados.endereco ?? "",
    numero: dados.numero ?? "",
    complemento: dados.complemento ?? "",
    esportes: dados.esportes ?? [],
  };
  const resultado = perfilArmazenadoSchema.safeParse({ dados: perfil });
  if (!resultado.success) {
    throw new Error("O servidor retornou dados de perfil em formato inválido.");
  }
  return resultado.data;
}

export async function obterPerfilArmazenado(): Promise<PerfilArmazenado | null> {
  const email = obterEmailUsuarioAtual();
  const resposta = await httpClient.get<PerfilApiResponse>(
    `/users/${encodeURIComponent(email)}`,
  );
  return normalizarPerfilApi(resposta.dados);
}

export async function salvarPerfilArmazenado(
  perfil: PerfilArmazenado,
): Promise<void> {
  const email = obterEmailUsuarioAtual();
  await httpClient.put(
    `/users/${encodeURIComponent(email)}`,
    perfil.dados,
  );
  window.dispatchEvent(new Event(USUARIO_CHANGE_EVENT));
}

export async function obterFotoPerfilArmazenada(): Promise<Blob | null> {
  const email = obterEmailUsuarioAtual();
  return httpClient.getBlob(`/users/${encodeURIComponent(email)}/imagem`);
}

export async function salvarFotoPerfilArmazenada(imagem: File): Promise<void> {
  const email = obterEmailUsuarioAtual();
  const formData = new FormData();
  formData.append("imagemPerfil", imagem);
  await httpClient.putFormData<void>(
    `/users/${encodeURIComponent(email)}/imagem`,
    formData,
  );
  window.dispatchEvent(new Event(USUARIO_CHANGE_EVENT));
}

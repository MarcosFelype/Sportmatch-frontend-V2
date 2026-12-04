import { httpClient } from "@/lib/http";
import type { TipoUsuario } from "@/features/usuario/types/usuario";

export type CredenciaisLogin = {
  email: string;
  senha: string;
};

export type SessaoAutenticada = {
  token: string;
  email: string;
  tipoUsuario: TipoUsuario;
};

export async function autenticarUsuario(
  credenciais: CredenciaisLogin,
): Promise<SessaoAutenticada> {
  const resposta = await httpClient.post<{
    token: string;
    email: string;
    tipoUsuario: string;
  }>("/auth/login", credenciais);

  if (!resposta.token || !resposta.email) {
    throw new Error("A resposta de autenticação do servidor está incompleta.");
  }

  const tipoUsuario = resposta.tipoUsuario.toLocaleLowerCase("pt-BR");
  if (tipoUsuario !== "atleta" && tipoUsuario !== "organizador" && tipoUsuario !== "locador") {
    throw new Error("O servidor retornou um tipo de usuário desconhecido.");
  }

  return { token: resposta.token, email: resposta.email, tipoUsuario };
}

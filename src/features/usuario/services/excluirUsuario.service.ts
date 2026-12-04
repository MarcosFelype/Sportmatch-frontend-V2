import { httpClient } from "@/lib/http";

export async function excluirUsuarioArmazenado(): Promise<void> {
  if (typeof window === "undefined") {
    throw new Error("A conta só pode ser excluída pelo navegador.");
  }

  const conteudo = window.localStorage.getItem("sportmatch-user");
  if (!conteudo) {
    throw new Error("Faça login antes de excluir a conta.");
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

  await httpClient.delete(`/users/${encodeURIComponent(usuario.email)}`);
  window.localStorage.removeItem("sportmatch-profile");
  window.localStorage.removeItem("sportmatch-user");
  window.localStorage.removeItem("sportmatch-token");
}

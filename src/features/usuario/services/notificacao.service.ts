import { httpClient } from "@/lib/http";

export type NotificacaoApiResponse = {
  id: string;
  remetente: string;
  mensagem: string;
  competicao: string;
  etiquetas: string[];
  criadaEm: string;
  href: string;
  lida: boolean;
};

export function listarNotificacoes(): Promise<NotificacaoApiResponse[]> {
  return httpClient.get<NotificacaoApiResponse[]>("/api/notificacoes");
}

export async function marcarNotificacaoComoLida(id: string): Promise<void> {
  await httpClient.patch<void>(`/api/notificacoes/${encodeURIComponent(id)}/lida`);
}

export async function marcarTodasNotificacoesComoLidas(): Promise<void> {
  await httpClient.patch<void>("/api/notificacoes/lidas");
}

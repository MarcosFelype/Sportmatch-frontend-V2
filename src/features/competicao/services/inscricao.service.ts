import { httpClient } from "@/lib/http";
import type { DadosInscricao } from "@/features/competicao/types/inscricao";

export type InscricaoApiResponse = {
  id: string;
  competicaoId: string;
  email: string;
  dataRealizacao: string;
  nomeEquipe: string | null;
  integrantes: string[];
  formaPagamento: string;
  statusPagamento: string;
};

export async function listarInscricoesDoUsuario(
  email: string,
): Promise<InscricaoApiResponse[]> {
  return httpClient.get<InscricaoApiResponse[]>(
    `/api/inscricoes/usuario/${encodeURIComponent(email)}`,
  );
}

export async function inscreverNaCompeticao(
  competicaoId: string,
  email: string,
  valorInscricao: number,
  dados: DadosInscricao,
): Promise<InscricaoApiResponse> {
  return httpClient.post<InscricaoApiResponse>(
    `/api/inscricoes/inscrever/${encodeURIComponent(competicaoId)}`,
    {
      nomeEquipe: dados.nomeEquipe,
      integrantes: dados.integrantes,
      formaPagamento: valorInscricao === 0 ? "Gratuito" : "Pix",
    },
  );
}

export async function cancelarInscricaoNaCompeticao(
  competicaoId: string,
  email: string,
): Promise<void> {
  await httpClient.delete<void>(
    `/api/inscricoes/usuario/${encodeURIComponent(email)}/competicao/${encodeURIComponent(competicaoId)}`,
  );
}

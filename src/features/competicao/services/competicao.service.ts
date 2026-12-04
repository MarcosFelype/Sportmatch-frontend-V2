import { httpClient } from "@/lib/http";
import type { CompeticaoFormValues } from "@/features/competicao/types/competicao";
import type { CompeticaoDetalhe } from "@/features/competicao/types/competicaoDetalhe";

export type CompeticaoApiResponse = CompeticaoDetalhe & {
  cep: string;
  estado: string;
  bairro: string;
  imagemUrl: string | null;
  nivelCompeticao: string;
  situacao: "abertas" | "andamento" | "encerradas";
};

export async function listarCompeticoes(): Promise<CompeticaoApiResponse[]> {
  return httpClient.get<CompeticaoApiResponse[]>("/api/competicoes");
}

export async function buscarCompeticao(id: string): Promise<CompeticaoApiResponse> {
  return httpClient.get<CompeticaoApiResponse>(`/api/competicoes/${encodeURIComponent(id)}`);
}

export async function criarCompeticao(payload: CompeticaoFormValues): Promise<CompeticaoApiResponse> {
  const formulario = criarPayloadMultipart(payload);
  return httpClient.postFormData<CompeticaoApiResponse>(
    "/api/competicoes/cadastrar",
    formulario,
  );
}

export async function atualizarCompeticao(
  id: string,
  payload: CompeticaoFormValues,
): Promise<CompeticaoApiResponse> {
  const formulario = criarPayloadMultipart(payload);
  return httpClient.putFormData<CompeticaoApiResponse>(
    `/api/competicoes/${encodeURIComponent(id)}`,
    formulario,
  );
}

export async function removerCompeticao(id: string): Promise<void> {
  await httpClient.delete<void>(`/api/competicoes/${encodeURIComponent(id)}`);
}

function criarPayloadMultipart(values: CompeticaoFormValues): FormData {
  const { imagemCapa, ...dadosCompeticao } = values;
  const payload = new FormData();
  payload.append(
    "competicao",
    new Blob([JSON.stringify(dadosCompeticao)], { type: "application/json" }),
  );
  if (imagemCapa) {
    payload.append("imagemCapa", imagemCapa);
  }
  return payload;
}

import { httpClient } from "@/lib/http";
import { CadastroEspacoFormData } from "../types/espaco";

export interface EspacoApiResponse {
  id: string;
  nome: string;
  tiposEspaco: string[];
  esportesSuportados: string[];
  descricao: string;
  caracteristicasAcessibilidade: string[];
  cep: string;
  estado: string;
  cidade: string;
  bairro: string;
  endereco: string;
  imagemUrl: string | null;
  descricaoImagem: string | null;
}

export const espacoService = {
  async cadastrar(data: CadastroEspacoFormData) {
    const { imagemCapa, ...dadosEspaco } = data;
    const payload = new FormData();
    payload.append(
      "espaco",
      new Blob([JSON.stringify(dadosEspaco)], { type: "application/json" }),
    );
    if (imagemCapa) {
      payload.append("imagemCapa", imagemCapa);
    }
    return httpClient.postFormData("/Espacos", payload);
  },

  async atualizar(id: string, data: CadastroEspacoFormData): Promise<EspacoApiResponse> {
    const { imagemCapa, ...dadosEspaco } = data;
    const payload = new FormData();
    payload.append(
      "espaco",
      new Blob([JSON.stringify(dadosEspaco)], { type: "application/json" }),
    );
    if (imagemCapa) {
      payload.append("imagemCapa", imagemCapa);
    }
    return httpClient.putFormData<EspacoApiResponse>(
      `/Espacos/${encodeURIComponent(id)}`,
      payload,
    );
  },

  listar(): Promise<EspacoApiResponse[]> {
    return httpClient.get<EspacoApiResponse[]>("/Espacos");
  },

  listarMeus(): Promise<EspacoApiResponse[]> {
    return httpClient.get<EspacoApiResponse[]>("/Espacos/meus");
  },
};

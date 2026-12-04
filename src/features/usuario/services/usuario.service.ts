import { httpClient } from "@/lib/http";

export type CriarUsuarioRequest = {
  email: string;
  senha: string;
  tipoUsuario: "atleta" | "organizador" | "locador";
  nomeCompleto: string;
  nomeSocial: string;
  genero: "Masculino" | "Feminino" | "Prefiro não informar";
  cpf: string;
  telefone: string;
  dataNascimento: string;
  cep: string;
  estado: string;
  cidade: string;
  endereco: string;
  numero: string;
  complemento: string;
  esportes: string[];
};

export async function criarUsuario(payload: CriarUsuarioRequest, fotoPerfil?: File) {
  if (!fotoPerfil) {
    return httpClient.post<{ id: string; email: string; tipoUsuario: string }>(
      "/users",
      payload,
    );
  }

  const formData = new FormData();
  formData.append(
    "usuario",
    new Blob([JSON.stringify(payload)], { type: "application/json" }),
  );
  formData.append("imagemPerfil", fotoPerfil);
  return httpClient.postFormData<{ id: string; email: string; tipoUsuario: string }>(
    "/users",
    formData,
  );
}

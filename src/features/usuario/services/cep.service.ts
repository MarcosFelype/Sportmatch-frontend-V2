export type EnderecoPorCep = {
  logradouro: string;
  bairro: string;
  cidade: string;
  estado: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function consultarCep(cep: string): Promise<EnderecoPorCep> {
  const cepLimpo = cep.replace(/\D/g, "");
  if (!/^\d{8}$/.test(cepLimpo)) {
    throw new Error("Informe um CEP válido com 8 números.");
  }

  let response: Response;
  try {
    response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
  } catch (error) {
    throw new Error("Não foi possível consultar o CEP. Verifique sua conexão.", {
      cause: error,
    });
  }

  if (!response.ok) {
    throw new Error("O serviço de CEP está indisponível. Tente novamente.");
  }

  const payload: unknown = await response.json();
  if (!isRecord(payload)) {
    throw new Error("O serviço de CEP retornou uma resposta inválida.");
  }
  if (payload.erro === true) {
    throw new Error("CEP não encontrado.");
  }

  const logradouro = typeof payload.logradouro === "string" ? payload.logradouro : "";
  const bairro = typeof payload.bairro === "string" ? payload.bairro : "";
  const cidade = typeof payload.localidade === "string" ? payload.localidade : "";
  const estado = typeof payload.uf === "string" ? payload.uf : "";

  if (!cidade || !estado) {
    throw new Error("Não foi possível obter a cidade e o estado para esse CEP.");
  }

  return { logradouro, bairro, cidade, estado };
}

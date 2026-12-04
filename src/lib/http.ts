const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080")
  .replace(/\/+$/, "");

export function urlDaApi(endpoint: string): string {
  return `${API_BASE_URL}/${endpoint.replace(/^\/+/, "")}`;
}

function obterHeadersAutenticacao(): HeadersInit {
  if (typeof window === "undefined") {
    return {};
  }

  const token = window.localStorage.getItem("sportmatch-token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers({
    "Content-Type": "application/json",
  });
  new Headers(obterHeadersAutenticacao()).forEach((value, key) => {
    headers.set(key, value);
  });
  new Headers(options.headers).forEach((value, key) => {
    headers.set(key, value);
  });
  if (typeof FormData !== "undefined" && options.body instanceof FormData) {
    headers.delete("Content-Type");
  }

  const response = await fetch(urlDaApi(endpoint), {
    ...options,
    headers,
  });

  if (!response.ok) {
    const payload = await response.text();
    throw new Error(payload || `Erro HTTP ${response.status} ao processar a requisição.`);
  }

  const contentType = response.headers.get("content-type") ?? "";

  if (response.status === 204) {
    return undefined as T;
  }

  if (contentType.includes("application/json")) {
    return (await response.json()) as T;
  }

  return (await response.text()) as T;
}

async function requestBlob(endpoint: string): Promise<Blob | null> {
  const response = await fetch(urlDaApi(endpoint), {
    method: "GET",
    headers: obterHeadersAutenticacao(),
  });

  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    const payload = await response.text();
    throw new Error(payload || `Erro HTTP ${response.status} ao carregar a imagem.`);
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.startsWith("image/")) {
    throw new Error("O servidor retornou um conteúdo inválido para a imagem.");
  }
  return response.blob();
}

export const httpClient = {
  get: <T>(endpoint: string) => request<T>(endpoint, { method: "GET" }),
  getBlob: (endpoint: string) => requestBlob(endpoint),
  post: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  postFormData: <T>(endpoint: string, body: FormData) =>
    request<T>(endpoint, {
      method: "POST",
      body,
    }),
  put: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, {
      method: "PUT",
      body: JSON.stringify(body),
    }),
  putFormData: <T>(endpoint: string, body: FormData) =>
    request<T>(endpoint, {
      method: "PUT",
      body,
    }),
  patch: <T>(endpoint: string, body?: unknown) =>
    request<T>(endpoint, {
      method: "PATCH",
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    }),
  delete: <T>(endpoint: string) => request<T>(endpoint, { method: "DELETE" }),
};

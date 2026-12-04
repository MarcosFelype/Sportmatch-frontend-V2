import { z } from "zod";

export const espacoSchema = z.object({
  nome: z.string().min(3, "O nome do espaço deve ter no mínimo 3 caracteres"),
  tiposEspaco: z.array(z.string()).min(1, "Selecione ao menos um tipo de espaço"),
  esportesSuportados: z.array(z.string()).min(1, "Selecione ao menos um esporte praticado no espaço"),
  descricao: z.string().min(10, "A descrição deve conter no mínimo 10 caracteres"),
  caracteristicasAcessibilidade: z.array(z.string().min(1)),
  cep: z.string().regex(/^\d{5}-\d{3}$/, "Informe um CEP válido no formato 00000-000"),
  estado: z.string().min(2, "Informe o estado"),
  cidade: z.string().min(2, "Informe a cidade"),
  bairro: z.string().min(2, "Informe o bairro"),
  endereco: z.string().min(5, "Informe o endereço completo"),
  imagemCapa: z.any().optional(),
  descricaoImagem: z.string().trim().max(500, "A descrição da imagem deve ter no máximo 500 caracteres."),
}).superRefine(({ imagemCapa, descricaoImagem }, contexto) => {
  if (imagemCapa && !descricaoImagem) {
    contexto.addIssue({
      code: "custom",
      message: "Informe uma descrição para a imagem de capa.",
      path: ["descricaoImagem"],
    });
  }
});

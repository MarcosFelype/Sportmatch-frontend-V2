import { z } from "zod";

export const competicaoSchema = z
  .object({
    nome: z.string().trim().min(2, "Informe o nome da competição."),
    esporte: z.string().trim().min(1, "Selecione o esporte."),
    modalidade: z.string().trim().min(1, "Selecione a modalidade."),
    categoria: z.string().trim().min(1, "Informe a categoria."),
    formato: z.string().trim().min(1, "Selecione o formato."),
    tipoCompeticao: z.enum(["individual", "coletivo"]),
    tiposAcessibilidade: z.array(z.string()),
    espacoId: z.string().trim().min(1, "Selecione um espaço esportivo cadastrado."),
    dataInicio: z.string().trim().min(1, "Informe a data de início."),
    dataFim: z.string().trim().min(1, "Informe a data de término."),
    horarioInicio: z.string().trim().min(1, "Informe o horário de início."),
    horarioFim: z.string().trim().min(1, "Informe o horário de término."),
    vagas: z.coerce.number().int("Informe um número inteiro de vagas.").min(1, "Informe o número de vagas."),
    equipeMinima: z.coerce.number().int("Informe um número inteiro válido.").min(0, "Informe o mínimo de atletas por equipe."),
    equipeMaxima: z.coerce.number().int("Informe um número inteiro válido.").min(0, "Informe o máximo de atletas por equipe."),
    valorInscricao: z.number({
      invalid_type_error: "Informe o valor da inscrição.",
    }).finite("Informe um valor válido para a inscrição.")
      .min(0, "O valor da inscrição não pode ser negativo."),
    imagemCapa: z.custom<File | null>().optional(),
    descricaoImagem: z.string().trim().max(500, "A descrição da imagem deve ter no máximo 500 caracteres."),
  })
  .refine(
    ({ dataInicio, horarioInicio }) => {
      const inicio = new Date(`${dataInicio}T${horarioInicio}`);
      return Number.isFinite(inicio.getTime()) && inicio > new Date();
    },
    {
      message: "A data e o horário de início devem estar no futuro.",
      path: ["dataInicio"],
    },
  )
  .refine(
    ({ dataInicio, horarioInicio, dataFim, horarioFim }) => {
      const inicio = new Date(`${dataInicio}T${horarioInicio}`);
      const fim = new Date(`${dataFim}T${horarioFim}`);
      return (
        Number.isFinite(inicio.getTime()) &&
        Number.isFinite(fim.getTime()) &&
        fim > inicio
      );
    },
    {
      message: "A competição deve terminar depois de começar.",
      path: ["dataFim"],
    },
  )
  .superRefine(({ tipoCompeticao, equipeMinima, equipeMaxima, imagemCapa, descricaoImagem }, contexto) => {
    if (imagemCapa && !descricaoImagem) {
      contexto.addIssue({
        code: "custom",
        message: "Informe uma descrição para a imagem de capa.",
        path: ["descricaoImagem"],
      });
    }

    if (tipoCompeticao !== "coletivo") return;

    if (equipeMinima < 1) {
      contexto.addIssue({
        code: "custom",
        message: "Informe o mínimo de atletas por equipe.",
        path: ["equipeMinima"],
      });
    }

    if (equipeMaxima < 1) {
      contexto.addIssue({
        code: "custom",
        message: "Informe o máximo de atletas por equipe.",
        path: ["equipeMaxima"],
      });
    } else if (equipeMaxima < equipeMinima) {
      contexto.addIssue({
        code: "custom",
        message: "O máximo de atletas por equipe deve ser maior ou igual ao mínimo.",
        path: ["equipeMaxima"],
      });
    }
  });

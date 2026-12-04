import { z } from "zod";

const inscricaoFormularioSchema = z.object({
  nomeEquipe: z.string().trim(),
  integrantes: z.array(z.string().trim().min(1, "Informe o nome do integrante.")).min(
    1,
    "Informe ao menos um integrante.",
  ),
});

export type InscricaoFormulario = z.infer<typeof inscricaoFormularioSchema>;

export function criarInscricaoSchema(
  minimo: number,
  maximo: number,
  coletiva: boolean,
) {
  return inscricaoFormularioSchema.superRefine((dados, context) => {
    if (dados.integrantes.length < minimo) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Informe ao menos ${minimo} integrantes.`,
        path: ["integrantes"],
      });
    }

    if (dados.integrantes.length > maximo) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: `A equipe pode ter no máximo ${maximo} integrantes.`,
        path: ["integrantes"],
      });
    }

    if (coletiva && !dados.nomeEquipe) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Informe o nome da equipe.",
        path: ["nomeEquipe"],
      });
    }
  });
}

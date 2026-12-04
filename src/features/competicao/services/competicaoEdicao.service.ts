import { competicaoSchema } from "@/features/competicao/schemas/competicao.schema";
import {
  atualizarCompeticao,
  buscarCompeticao,
} from "@/features/competicao/services/competicao.service";
import type { CompeticaoFormValues } from "@/features/competicao/types/competicao";

function converterDataParaFormulario(data: string): string {
  const partes = data.split("/");
  if (partes.length !== 3) return "";
  const [dia, mes, ano] = partes;
  return `${ano}-${mes.padStart(2, "0")}-${dia.padStart(2, "0")}`;
}

function normalizarOpcao(valor: string, opcoes: Record<string, string>): string {
  return opcoes[valor] ?? valor.toLocaleLowerCase("pt-BR");
}

export async function obterDadosParaEdicao(
  id: string,
): Promise<{ formulario: CompeticaoFormValues; imagemUrl: string | null } | null> {
  try {
    const competicao = await buscarCompeticao(id);
    const dados = {
      nome: competicao.nome,
      esporte: normalizarOpcao(competicao.esporte, {
        "Vôlei": "volei",
        Futebol: "futebol",
        Basquete: "basquete",
        Atletismo: "atletismo",
        Handebol: "handebol",
        Futsal: "futsal",
      }),
      modalidade: normalizarOpcao(competicao.modalidade, {
        Masculino: "masculino",
        Feminino: "feminino",
        Misto: "misto",
        "Júnior": "junior",
        Adulto: "adulto",
      }),
      categoria: normalizarOpcao(competicao.categoria, {
        Amador: "amador",
        Profissional: "profissional",
        Universitário: "universitario",
        Infantil: "infantil",
      }),
      formato: normalizarOpcao(competicao.formato, {
        "Mata-mata": "mata-mata",
        "Fase de grupos": "grupos",
        "Todos contra todos": "todos-contra-todos",
        Desafios: "desafios",
      }),
      tipoCompeticao: competicao.tipoCompeticao
        ?? (competicao.atletasPorEquipe.minimo === 1 && competicao.atletasPorEquipe.maximo === 1
          ? "individual"
          : "coletivo"),
      tiposAcessibilidade: competicao.tiposAcessibilidade.map((tipo) =>
        normalizarOpcao(tipo, {
          "Deficiência física": "deficiencia_fisica",
          "Deficiência visual": "deficiencia_visual",
          "Deficiência auditiva": "deficiencia_auditiva",
          "Deficiência intelectual": "deficiencia_intelectual",
          "Deficiência psicossocial": "deficiencia_psicossocial",
          "Deficiência múltipla": "deficiencia_multipla",
          Surdocegueira: "surdocegueira",
          "Transtorno do espectro autista (TEA)": "tea",
          "Mobilidade reduzida": "mobilidade_reduzida",
        }),
      ),
      espacoId: competicao.espacoId,
      dataInicio: converterDataParaFormulario(competicao.dataInicio),
      dataFim: converterDataParaFormulario(competicao.dataFim),
      horarioInicio: competicao.horarioInicio,
      horarioFim: competicao.horarioFim,
      vagas: competicao.tipoCompeticao === "individual"
        ? competicao.limiteAtletas
        : Math.ceil(competicao.limiteAtletas / competicao.atletasPorEquipe.maximo),
      equipeMinima: competicao.atletasPorEquipe.minimo,
      equipeMaxima: competicao.atletasPorEquipe.maximo,
      valorInscricao: competicao.valorInscricao,
      descricaoImagem: competicao.descricaoImagem ?? "",
    };
    const resultado = competicaoSchema.safeParse(dados);
    if (!resultado.success) {
      throw new Error("Os dados da competição não correspondem ao formulário de edição.");
    }
    return {
      formulario: resultado.data,
      imagemUrl: competicao.imagemUrl ?? null,
    };
  } catch (error: unknown) {
    if (error instanceof Error && error.message.includes("404")) {
      return null;
    }
    throw error;
  }
}

export async function salvarCompeticaoEditada(
  id: string,
  dados: CompeticaoFormValues,
): Promise<void> {
  await atualizarCompeticao(id, dados);
}

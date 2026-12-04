import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { espacoSchema } from "../schemas/espaco.schema";
import { CadastroEspacoFormData } from "../types/espaco";
import { espacoService } from "../services/espaco.service";

export function useCadastroEspaco(espacoId?: string) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [isLoadingEspaco, setIsLoadingEspaco] = useState(Boolean(espacoId));
  const [espacoCarregado, setEspacoCarregado] = useState(!espacoId);
  const [imagemAtualUrl, setImagemAtualUrl] = useState<string | null>(null);

  const form = useForm<CadastroEspacoFormData>({
    resolver: zodResolver(espacoSchema),
    defaultValues: {
      nome: "",
      tiposEspaco: ["Quadra Poliesportiva"],
      esportesSuportados: [],
      descricao: "",
      caracteristicasAcessibilidade: [],
      cep: "",
      estado: "",
      cidade: "",
      bairro: "",
      endereco: "",
      imagemCapa: null,
      descricaoImagem: "",
    },
  });
  const { reset } = form;

  useEffect(() => {
    if (!espacoId) return;

    let ativo = true;
    espacoService
      .listarMeus()
      .then((espacos) => {
        if (!ativo) return;

        const espaco = espacos.find(({ id }) => id === espacoId);
        if (!espaco) {
          setFeedbackMessage("Espaço não encontrado ou não pertence à sua conta.");
          return;
        }

        reset({
          nome: espaco.nome,
          tiposEspaco: espaco.tiposEspaco,
          esportesSuportados: espaco.esportesSuportados,
          descricao: espaco.descricao,
          caracteristicasAcessibilidade: espaco.caracteristicasAcessibilidade,
          cep: espaco.cep,
          estado: espaco.estado,
          cidade: espaco.cidade,
          bairro: espaco.bairro,
          endereco: espaco.endereco,
          imagemCapa: null,
          descricaoImagem: espaco.descricaoImagem ?? "",
        });
        setImagemAtualUrl(espaco.imagemUrl);
        setEspacoCarregado(true);
      })
      .catch((error: unknown) => {
        if (ativo) {
          setFeedbackMessage(
            error instanceof Error
              ? error.message
              : "Não foi possível carregar o espaço para edição.",
          );
        }
      })
      .finally(() => {
        if (ativo) setIsLoadingEspaco(false);
      });

    return () => {
      ativo = false;
    };
  }, [espacoId, reset]);

  const onSubmit = async (data: CadastroEspacoFormData) => {
    setIsSubmitting(true);
    setFeedbackMessage(null);
    try {
      if (espacoId) {
        await espacoService.atualizar(espacoId, data);
        router.push(`/espacos/${encodeURIComponent(espacoId)}`);
      } else {
        await espacoService.cadastrar(data);
        router.push("/espacos");
      }
    } catch (error: unknown) {
      setFeedbackMessage(
        error instanceof Error
          ? error.message
          : espacoId
            ? "Não foi possível atualizar o espaço esportivo."
            : "Não foi possível cadastrar o espaço.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    form,
    onSubmit: form.handleSubmit(onSubmit),
    isSubmitting,
    feedbackMessage,
    isLoadingEspaco,
    espacoCarregado,
    imagemAtualUrl,
  };
}

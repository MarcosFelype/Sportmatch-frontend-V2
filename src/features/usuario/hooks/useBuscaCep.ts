"use client";

import { useRef, useState } from "react";

import {
  consultarCep as consultarCepApi,
  type EnderecoPorCep,
} from "@/features/usuario/services/cep.service";

type FeedbackCep = {
  mensagem: string;
  erro: boolean;
};

export function useBuscaCep(onEnderecoEncontrado: (endereco: EnderecoPorCep) => void) {
  const [cepCarregando, setCepCarregando] = useState(false);
  const [feedbackCep, setFeedbackCep] = useState<FeedbackCep | null>(null);
  const consultaAtual = useRef(0);
  const ultimoCepConsultado = useRef<string | null>(null);

  function invalidarConsulta() {
    consultaAtual.current += 1;
    ultimoCepConsultado.current = null;
    setCepCarregando(false);
    setFeedbackCep(null);
  }

  async function consultarCep(cep: string) {
    const cepLimpo = cep.replace(/\D/g, "");
    if (!/^\d{8}$/.test(cepLimpo) || ultimoCepConsultado.current === cepLimpo) {
      return;
    }

    const consultaId = ++consultaAtual.current;
    setCepCarregando(true);
    setFeedbackCep(null);

    try {
      const endereco = await consultarCepApi(cepLimpo);
      if (consultaId !== consultaAtual.current) {
        return;
      }

      onEnderecoEncontrado(endereco);
      ultimoCepConsultado.current = cepLimpo;
      setFeedbackCep({
        mensagem: endereco.logradouro || endereco.bairro
          ? "Endereço, cidade e estado preenchidos. Confira o número."
          : "Cidade e estado preenchidos. Informe o logradouro e o número.",
        erro: false,
      });
    } catch (error) {
      if (consultaId === consultaAtual.current) {
        setFeedbackCep({
          mensagem: error instanceof Error ? error.message : "Não foi possível consultar o CEP.",
          erro: true,
        });
      }
    } finally {
      if (consultaId === consultaAtual.current) {
        setCepCarregando(false);
      }
    }
  }

  return {
    cepCarregando,
    feedbackCep,
    consultarCep,
    invalidarConsulta,
  };
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useInscricoes } from "@/features/competicao/hooks/useInscricoes";

export function RemoverCompeticaoPage({ competicaoId }: { competicaoId: string }) {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [removendo, setRemovendo] = useState(false);
  const { competicoes, carregando, removerCompeticao } = useInscricoes();
  const competicao = competicoes.find(({ id }) => id === competicaoId);

  async function confirmarRemocao() {
    setErro("");
    setRemovendo(true);
    try {
      const removida = await removerCompeticao(competicaoId);
      if (!removida) {
        setErro("Não foi possível remover a competição. Verifique sua permissão e tente novamente.");
        return;
      }
      router.replace("/minhas-competicoes");
    } finally {
      setRemovendo(false);
    }
  }

  if (!competicao && carregando) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#e5ebef] p-5">
        <p role="status" className="text-sm text-[#475569]">Carregando competição...</p>
      </main>
    );
  }

  if (!competicao) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#e5ebef] p-5">
        <section className="w-full max-w-lg rounded-2xl bg-white p-7 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-[#0b2f4f]">Competição não encontrada</h1>
          <p className="mt-3 text-sm text-[#475569]">
            Ela pode ter sido removida ou não está mais disponível.
          </p>
          <Link
            href="/minhas-competicoes"
            className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-[#c2410c] px-5 font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9a3412] focus-visible:ring-offset-2"
          >
            Voltar às competições
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#e5ebef] p-5">
      <section
        aria-labelledby="remover-competicao-titulo"
        className="w-full max-w-xl rounded-2xl border border-red-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <p className="text-sm font-semibold text-red-800">Ação permanente</p>
        <h1 id="remover-competicao-titulo" className="mt-2 text-2xl font-bold text-[#0b2f4f]">
          Remover competição?
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#334155]">
          Você está prestes a remover <strong>{competicao.nome}</strong>. Esta ação também removerá
          as inscrições vinculadas e não pode ser desfeita.
        </p>

        {erro ? (
          <p role="alert" className="mt-4 text-sm font-medium text-red-800">
            {erro}
          </p>
        ) : null}

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Link
            href={`/competicoes/${competicaoId}`}
            className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-4 text-sm font-semibold text-[#173a55] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#173a55] focus-visible:ring-offset-2"
          >
            Cancelar
          </Link>
          <button
            type="button"
            disabled={removendo}
            onClick={() => void confirmarRemocao()}
            className="min-h-11 rounded-lg bg-red-800 px-4 text-sm font-semibold text-white hover:bg-red-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-800 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
          >
            {removendo ? "Removendo..." : "Sim, remover competição"}
          </button>
        </div>
      </section>
    </main>
  );
}

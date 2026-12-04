import { DetalheCompeticaoPage } from "@/features/competicao/components/DetalheCompeticaoPage";

type CompeticaoPageProps = {
  params: Promise<{ id: string }>;
};

export const instant = false;

export default async function CompeticaoPage({ params }: CompeticaoPageProps) {
  const { id } = await params;

  return <DetalheCompeticaoPage competicaoId={id} />;
}

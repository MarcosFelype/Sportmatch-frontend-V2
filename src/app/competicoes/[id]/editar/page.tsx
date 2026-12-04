import { CompeticaoForm } from "@/features/competicao/components/CompeticaoForm";

type EditarCompeticaoPageProps = {
  params: Promise<{ id: string }>;
};

export const instant = false;

export default async function EditarCompeticaoPage({ params }: EditarCompeticaoPageProps) {
  const { id } = await params;

  return <CompeticaoForm competicaoId={id} />;
}

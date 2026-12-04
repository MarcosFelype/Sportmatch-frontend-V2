import { RemoverCompeticaoPage } from "@/features/competicao/components/RemoverCompeticaoPage";

type RemoverCompeticaoRouteProps = {
  params: Promise<{ id: string }>;
};


export default async function RemoverCompeticaoRoute({
  params,
}: RemoverCompeticaoRouteProps) {
  const { id } = await params;

  return <RemoverCompeticaoPage competicaoId={id} />;
}

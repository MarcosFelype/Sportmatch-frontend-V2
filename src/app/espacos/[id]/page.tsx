import { DetalheEspacoPage } from "@/features/espaco/components/DetalheEspacoPage";

type EspacoPageProps = {
  params: Promise<{ id: string }>;
};

export const instant = false;

export default async function EspacoPage({ params }: EspacoPageProps) {
  const { id } = await params;

  return <DetalheEspacoPage key={id} espacoId={id} />;
}

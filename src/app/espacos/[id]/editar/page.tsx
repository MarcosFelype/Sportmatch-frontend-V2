import { EditarEspaco } from "@/features/espaco/components/EditarEspaco";

type EditarEspacoPageProps = {
  params: Promise<{ id: string }>;
};

export const metadata = {
  title: "Editar espaço esportivo | SportMatch",
  description: "Atualização de espaço esportivo",
};

export default async function EditarEspacoPage({ params }: EditarEspacoPageProps) {
  const { id } = await params;

  return <EditarEspaco espacoId={id} />;
}

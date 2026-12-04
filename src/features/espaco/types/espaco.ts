export interface CadastroEspacoFormData {
  nome: string;
  tiposEspaco: string[];
  esportesSuportados: string[];
  descricao: string;
  caracteristicasAcessibilidade: string[];
  cep: string;
  estado: string;
  cidade: string;
  bairro: string;
  endereco: string;
  imagemCapa?: File | null;
  descricaoImagem: string;
}

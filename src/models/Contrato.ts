import { formatarMoeda } from "./Categoria";
import { formatarData } from "./Locacao";

export interface Contrato {
  id?: string;
  numero: string;
  dataEmissao: string;
  termos: string;
  locacaoId: string;
}

export const contratoInicial: Contrato = {
  numero: "",
  dataEmissao: new Date().toISOString().slice(0, 10),
  termos: "",
  locacaoId: "",
};

export function gerarNumeroContrato(quantidadeExistente: number): string {
  const ano = new Date().getFullYear();
  const sequencial = String(quantidadeExistente + 1).padStart(4, "0");
  return `CTR-${ano}-${sequencial}`;
}

export interface DadosTermosContrato {
  numero: string;
  clienteNome: string;
  clienteCpf: string;
  veiculoDescricao: string;
  placa: string;
  categoriaNome: string;
  valorDiaria: number;
  dataRetirada: string;
  dataDevolucaoPrevista: string;
}

export function gerarTermosContrato(dados: DadosTermosContrato): string {
  return (
    `Contrato de locação de veículo nº ${dados.numero} firmado entre AutoGest Locadora e ` +
    `${dados.clienteNome} (CPF ${dados.clienteCpf}). ` +
    `Veículo: ${dados.veiculoDescricao}, placa ${dados.placa}. ` +
    `Retirada em ${formatarData(dados.dataRetirada)} com devolução prevista em ${formatarData(dados.dataDevolucaoPrevista)}. ` +
    `Diária da categoria ${dados.categoriaNome}: ${formatarMoeda(dados.valorDiaria)}. ` +
    `O locatário responsabiliza-se pela conservação do veículo, eventuais infrações de trânsito no período e devolução com o mesmo nível de combustível registrado na vistoria de retirada.`
  );
}

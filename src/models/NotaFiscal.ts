export interface NotaFiscal {
  id?: string;
  numero: string;
  serie: string;
  dataEmissao: string;
  valor: number;
  locacaoId: string;
}

export const notaFiscalInicial: NotaFiscal = {
  numero: "",
  serie: "001",
  dataEmissao: new Date().toISOString().slice(0, 10),
  valor: 0,
  locacaoId: "",
};

export function gerarNumeroNotaFiscal(quantidadeExistente: number): string {
  const ano = new Date().getFullYear();
  const sequencial = String(quantidadeExistente + 1).padStart(4, "0");
  return `NF-${ano}-${sequencial}`;
}

export type StatusLocacao = "ABERTA" | "FINALIZADA" | "CANCELADA";

export interface Locacao {
  id?: string;
  dataRetirada: string;
  dataDevolucaoPrevista: string;
  dataDevolucaoReal?: string;
  kmRetirada: number;
  kmDevolucao?: number;
  valorTotal: number;
  status: StatusLocacao;
  clienteId: string;
  veiculoId: string;
}

export const locacaoInicial: Locacao = {
  dataRetirada: "",
  dataDevolucaoPrevista: "",
  kmRetirada: 0,
  valorTotal: 0,
  status: "ABERTA",
  clienteId: "",
  veiculoId: "",
};

export function calcularDiarias(dataRetirada: string, dataDevolucao: string): number {
  if (!dataRetirada || !dataDevolucao) return 0;
  const inicio = new Date(dataRetirada).getTime();
  const fim = new Date(dataDevolucao).getTime();
  if (Number.isNaN(inicio) || Number.isNaN(fim) || fim <= inicio) return 0;
  const msPorDia = 1000 * 60 * 60 * 24;
  return Math.max(1, Math.ceil((fim - inicio) / msPorDia));
}

export function calcularValorLocacao(
  dataRetirada: string,
  dataDevolucao: string,
  valorDiaria: number
): number {
  const diarias = calcularDiarias(dataRetirada, dataDevolucao);
  return Number((diarias * valorDiaria).toFixed(2));
}

export function labelStatusLocacao(status: StatusLocacao): string {
  switch (status) {
    case "ABERTA":
      return "Aberta";
    case "FINALIZADA":
      return "Finalizada";
    case "CANCELADA":
      return "Cancelada";
  }
}

export function formatarData(dataIso?: string): string {
  if (!dataIso) return "—";
  const parteData = dataIso.slice(0, 10);
  const [ano, mes, dia] = parteData.split("-");
  if (!ano || !mes || !dia) return dataIso;
  return `${dia}/${mes}/${ano}`;
}

export function formatarDataHora(dataIso?: string): string {
  if (!dataIso) return "—";
  const data = new Date(dataIso);
  if (Number.isNaN(data.getTime())) return formatarData(dataIso);
  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

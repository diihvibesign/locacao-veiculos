export type TipoVistoria = "RETIRADA" | "DEVOLUCAO";

export type NivelCombustivel = "RESERVA" | "1/4" | "1/2" | "3/4" | "CHEIO";

export interface Vistoria {
  id?: string;
  tipo: TipoVistoria;
  data: string;
  km: number;
  nivelCombustivel: NivelCombustivel;
  observacoes: string;
  locacaoId: string;
}

export const vistoriaInicial: Vistoria = {
  tipo: "RETIRADA",
  data: "",
  km: 0,
  nivelCombustivel: "CHEIO",
  observacoes: "",
  locacaoId: "",
};

export const OPCOES_COMBUSTIVEL: { value: NivelCombustivel; label: string }[] = [
  { value: "RESERVA", label: "Reserva" },
  { value: "1/4", label: "1/4 de tanque" },
  { value: "1/2", label: "Meio tanque (1/2)" },
  { value: "3/4", label: "3/4 de tanque" },
  { value: "CHEIO", label: "Tanque cheio" },
];

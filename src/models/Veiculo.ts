export type StatusVeiculo = "DISPONIVEL" | "LOCADO" | "EM_MANUTENCAO";

export interface Veiculo {
  id?: string;
  chassi: string;
  placa: string;
  anoFabricacao: number;
  cor: string;
  kmRodado: number;
  modeloId: string;
}

export const veiculoInicial: Veiculo = {
  chassi: "",
  placa: "",
  anoFabricacao: new Date().getFullYear(),
  cor: "",
  kmRodado: 0,
  modeloId: "",
};

export function labelStatusVeiculo(status: StatusVeiculo): string {
  switch (status) {
    case "DISPONIVEL":
      return "Disponível";
    case "LOCADO":
      return "Locado";
    case "EM_MANUTENCAO":
      return "Em manutenção";
  }
}

export function formatarKm(km: number): string {
  return `${km.toLocaleString("pt-BR")} km`;
}

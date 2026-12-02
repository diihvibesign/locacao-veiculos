export interface Manutencao {
  id?: string;
  data: string;
  descricao: string;
  valor: number;
  veiculoId: string;
  emAndamento?: boolean;
}

export const manutencaoInicial: Manutencao = {
  data: new Date().toISOString().slice(0, 10),
  descricao: "",
  valor: 0,
  veiculoId: "",
  emAndamento: false,
};

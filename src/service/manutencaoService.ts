import { api } from "./api";
import type { Manutencao } from "../models/Manutencao";

export const manutencaoService = {
  listar: async (): Promise<Manutencao[]> => (await api.get<Manutencao[]>("/manutencoes")).data,
  listarPorVeiculo: async (veiculoId: string): Promise<Manutencao[]> =>
    (await api.get<Manutencao[]>(`/manutencoes?veiculoId=${encodeURIComponent(veiculoId)}`)).data,
  buscarPorId: async (id: string): Promise<Manutencao> =>
    (await api.get<Manutencao>(`/manutencoes/${id}`)).data,
  criar: async (manutencao: Manutencao): Promise<Manutencao> => {
    const { id: _ignorado, ...dados } = manutencao;
    return (await api.post<Manutencao>("/manutencoes", dados)).data;
  },
  atualizar: async (id: string, manutencao: Manutencao): Promise<Manutencao> =>
    (await api.put<Manutencao>(`/manutencoes/${id}`, { ...manutencao, id })).data,
  excluir: async (id: string): Promise<void> => {
    await api.delete(`/manutencoes/${id}`);
  },
};

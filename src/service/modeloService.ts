import { api } from "./api";
import type { Modelo } from "../models/Modelo";

export const modeloService = {
  listar: async (): Promise<Modelo[]> => (await api.get<Modelo[]>("/modelos")).data,
  buscarPorId: async (id: string): Promise<Modelo> =>
    (await api.get<Modelo>(`/modelos/${id}`)).data,
  criar: async (modelo: Modelo): Promise<Modelo> => {
    const { id: _ignorado, ...dados } = modelo;
    return (await api.post<Modelo>("/modelos", dados)).data;
  },
  atualizar: async (id: string, modelo: Modelo): Promise<Modelo> =>
    (await api.put<Modelo>(`/modelos/${id}`, { ...modelo, id })).data,
  excluir: async (id: string): Promise<void> => {
    await api.delete(`/modelos/${id}`);
  },
};

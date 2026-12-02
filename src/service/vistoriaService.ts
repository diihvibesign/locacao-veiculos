import { api } from "./api";
import type { Vistoria } from "../models/Vistoria";

export const vistoriaService = {
  listar: async (): Promise<Vistoria[]> => (await api.get<Vistoria[]>("/vistorias")).data,
  listarPorLocacao: async (locacaoId: string): Promise<Vistoria[]> =>
    (await api.get<Vistoria[]>(`/vistorias?locacaoId=${encodeURIComponent(locacaoId)}`)).data,
  buscarPorId: async (id: string): Promise<Vistoria> =>
    (await api.get<Vistoria>(`/vistorias/${id}`)).data,
  criar: async (vistoria: Vistoria): Promise<Vistoria> => {
    const { id: _ignorado, ...dados } = vistoria;
    return (await api.post<Vistoria>("/vistorias", dados)).data;
  },
  atualizar: async (id: string, vistoria: Vistoria): Promise<Vistoria> =>
    (await api.put<Vistoria>(`/vistorias/${id}`, { ...vistoria, id })).data,
  excluir: async (id: string): Promise<void> => {
    await api.delete(`/vistorias/${id}`);
  },
};

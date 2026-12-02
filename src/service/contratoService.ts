import { api } from "./api";
import type { Contrato } from "../models/Contrato";

export const contratoService = {
  listar: async (): Promise<Contrato[]> => (await api.get<Contrato[]>("/contratos")).data,
  buscarPorLocacao: async (locacaoId: string): Promise<Contrato | null> => {
    const lista = (
      await api.get<Contrato[]>(`/contratos?locacaoId=${encodeURIComponent(locacaoId)}`)
    ).data;
    return lista[0] ?? null;
  },
  buscarPorId: async (id: string): Promise<Contrato> =>
    (await api.get<Contrato>(`/contratos/${id}`)).data,
  criar: async (contrato: Contrato): Promise<Contrato> => {
    const { id: _ignorado, ...dados } = contrato;
    return (await api.post<Contrato>("/contratos", dados)).data;
  },
  atualizar: async (id: string, contrato: Contrato): Promise<Contrato> =>
    (await api.put<Contrato>(`/contratos/${id}`, { ...contrato, id })).data,
  excluir: async (id: string): Promise<void> => {
    await api.delete(`/contratos/${id}`);
  },
};

import { api } from "./api";
import type { NotaFiscal } from "../models/NotaFiscal";

export const notaFiscalService = {
  listar: async (): Promise<NotaFiscal[]> => (await api.get<NotaFiscal[]>("/notasFiscais")).data,
  buscarPorLocacao: async (locacaoId: string): Promise<NotaFiscal | null> => {
    const lista = (
      await api.get<NotaFiscal[]>(`/notasFiscais?locacaoId=${encodeURIComponent(locacaoId)}`)
    ).data;
    return lista[0] ?? null;
  },
  buscarPorId: async (id: string): Promise<NotaFiscal> =>
    (await api.get<NotaFiscal>(`/notasFiscais/${id}`)).data,
  criar: async (notaFiscal: NotaFiscal): Promise<NotaFiscal> => {
    const { id: _ignorado, ...dados } = notaFiscal;
    return (await api.post<NotaFiscal>("/notasFiscais", dados)).data;
  },
  atualizar: async (id: string, notaFiscal: NotaFiscal): Promise<NotaFiscal> =>
    (await api.put<NotaFiscal>(`/notasFiscais/${id}`, { ...notaFiscal, id })).data,
  excluir: async (id: string): Promise<void> => {
    await api.delete(`/notasFiscais/${id}`);
  },
};

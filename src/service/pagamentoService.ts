import { api } from "./api";
import type { Pagamento } from "../models/Pagamento";

export const pagamentoService = {
  listar: async (): Promise<Pagamento[]> => (await api.get<Pagamento[]>("/pagamentos")).data,
  listarPorLocacao: async (locacaoId: string): Promise<Pagamento[]> =>
    (await api.get<Pagamento[]>(`/pagamentos?locacaoId=${encodeURIComponent(locacaoId)}`)).data,
  buscarPorId: async (id: string): Promise<Pagamento> =>
    (await api.get<Pagamento>(`/pagamentos/${id}`)).data,
  criar: async (pagamento: Pagamento): Promise<Pagamento> => {
    const { id: _ignorado, ...dados } = pagamento;
    return (await api.post<Pagamento>("/pagamentos", dados)).data;
  },
  atualizar: async (id: string, pagamento: Pagamento): Promise<Pagamento> =>
    (await api.put<Pagamento>(`/pagamentos/${id}`, { ...pagamento, id })).data,
  excluir: async (id: string): Promise<void> => {
    await api.delete(`/pagamentos/${id}`);
  },
};

export type FormaPagamento =
  | "PIX"
  | "CARTAO_CREDITO"
  | "CARTAO_DEBITO"
  | "DINHEIRO"
  | "BOLETO";

export type StatusPagamento = "PENDENTE" | "PAGO" | "ESTORNADO";

export interface Pagamento {
  id?: string;
  data: string;
  valor: number;
  forma: FormaPagamento;
  status: StatusPagamento;
  locacaoId: string;
}

export const pagamentoInicial: Pagamento = {
  data: new Date().toISOString().slice(0, 16),
  valor: 0,
  forma: "PIX",
  status: "PAGO",
  locacaoId: "",
};

export const OPCOES_FORMA_PAGAMENTO: { value: FormaPagamento; label: string }[] = [
  { value: "PIX", label: "PIX" },
  { value: "CARTAO_CREDITO", label: "Cartão de Crédito" },
  { value: "CARTAO_DEBITO", label: "Cartão de Débito" },
  { value: "DINHEIRO", label: "Dinheiro" },
  { value: "BOLETO", label: "Boleto Bancário" },
];

export const OPCOES_STATUS_PAGAMENTO: { value: StatusPagamento; label: string }[] = [
  { value: "PAGO", label: "Pago" },
  { value: "PENDENTE", label: "Pendente" },
  { value: "ESTORNADO", label: "Estornado" },
];

export function labelFormaPagamento(forma: FormaPagamento): string {
  const encontrada = OPCOES_FORMA_PAGAMENTO.find((op) => op.value === forma);
  return encontrada ? encontrada.label : forma;
}

export function labelStatusPagamento(status: StatusPagamento): string {
  const encontrado = OPCOES_STATUS_PAGAMENTO.find((op) => op.value === status);
  return encontrado ? encontrado.label : status;
}

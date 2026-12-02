export interface Categoria {
  id?: string;
  nome: string;
  valorLocacao: number;
}

export const categoriaInicial: Categoria = {
  nome: "",
  valorLocacao: 0,
};

export function formatarMoeda(valor: number): string {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

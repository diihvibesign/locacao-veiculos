export interface Cliente {
  id?: string;
  nome: string;
  cpf: string;
  cnh: string;
  validadeCnh: string;
  telefone: string;
  email: string;
  endereco: string;
}

export const clienteInicial: Cliente = {
  nome: "",
  cpf: "",
  cnh: "",
  validadeCnh: "",
  telefone: "",
  email: "",
  endereco: "",
};

export function isCnhVencida(validadeCnh: string, referencia: Date = new Date()): boolean {
  if (!validadeCnh) return true;
  const hojeIso = referencia.toISOString().slice(0, 10);
  return validadeCnh < hojeIso;
}

export function normalizarDocumento(doc: string): string {
  return doc.replace(/\D/g, "");
}

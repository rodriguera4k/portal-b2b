export type StatusPedido = 'pendente' | 'aprovado' | 'enviado' | 'entregue' | 'cancelado';

export interface Usuario {
  nome: string;
  empresa: string | null;
  interno: boolean;
}

export interface Produto {
  id: number;
  codigo: string;
  nome: string;
  categoria: string;
  estoque: number;
  tabelaCentavos: number;
  /** Preço unitário por quantidade mínima, da menor para a maior. */
  faixas: { minimo: number; precoCentavos: number }[];
}

export interface Pedido {
  id: number;
  status: StatusPedido;
  totalCentavos: number;
  criadoEm: string;
  empresa: string;
  comprador: string;
  proximos: StatusPedido[];
  itens: { codigo: string; nome: string; quantidade: number; precoCentavos: number }[];
}

export interface Pagina<T> {
  paginas: number;
  total: number;
  itens: T[];
}

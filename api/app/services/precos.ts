import type { QueryClientContract } from '@adonisjs/lucid/types/database'

/** Preço de um produto para uma empresa: o negociado, se existir, ou a tabela com o desconto geral. */
export function precoDoCliente(
  tabelaCentavos: number,
  descontoPct: number,
  negociadoCentavos?: number
): number {
  return negociadoCentavos ?? Math.round((tabelaCentavos * (100 - descontoPct)) / 100)
}

/** Desconto extra por quantidade do mesmo item, em %, da menor faixa para a maior. */
const FAIXAS = [
  { minimo: 1, extraPct: 0 },
  { minimo: 10, extraPct: 3 },
  { minimo: 50, extraPct: 5 },
]

export interface FaixaDePreco {
  minimo: number
  precoCentavos: number
}

/** Preço unitário em cada faixa de quantidade. O preço negociado é fixo e não recebe o extra. */
export function faixasDePreco(
  tabelaCentavos: number,
  descontoPct: number,
  negociadoCentavos?: number
): FaixaDePreco[] {
  const base = precoDoCliente(tabelaCentavos, descontoPct, negociadoCentavos)
  if (negociadoCentavos !== undefined) return [{ minimo: 1, precoCentavos: base }]
  return FAIXAS.map(({ minimo, extraPct }) => ({
    minimo,
    precoCentavos: Math.round((base * (100 - extraPct)) / 100),
  }))
}

/** Preço unitário para a quantidade pedida. */
export function precoDaQuantidade(faixas: FaixaDePreco[], quantidade: number): number {
  return faixas.findLast((f) => quantidade >= f.minimo)!.precoCentavos
}

/** Preços negociados da empresa, no formato produtoId -> centavos. */
export async function precosNegociados(
  db: QueryClientContract,
  empresaId: number,
  produtoIds: number[]
): Promise<Map<number, number>> {
  const linhas = await db
    .from('precos_especiais')
    .where('empresa_id', empresaId)
    .whereIn('produto_id', produtoIds)
    .select('produto_id', 'preco_centavos')
  return new Map(linhas.map((l) => [l.produto_id, l.preco_centavos]))
}

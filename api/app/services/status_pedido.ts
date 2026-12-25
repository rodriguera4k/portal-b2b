export const STATUS = ['pendente', 'aprovado', 'enviado', 'entregue', 'cancelado'] as const
export type StatusPedido = (typeof STATUS)[number]

const PROXIMOS: Record<StatusPedido, StatusPedido[]> = {
  pendente: ['aprovado', 'cancelado'],
  aprovado: ['enviado', 'cancelado'],
  enviado: ['entregue'],
  entregue: [],
  cancelado: [],
}

/** Para onde o pedido pode ir. O cliente só pode cancelar, e só enquanto o pedido está pendente. */
export function proximosStatus(atual: StatusPedido, interno: boolean): StatusPedido[] {
  if (interno) return PROXIMOS[atual]
  return atual === 'pendente' ? ['cancelado'] : []
}

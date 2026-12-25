import { STATUS } from '#services/status_pedido'
import vine from '@vinejs/vine'

const pagina = () => vine.number().withoutDecimals().min(1).max(10_000).optional()

export const loginValidator = vine.create({
  email: vine.string().trim().email().maxLength(254),
  password: vine.string().maxLength(200),
})

export const listarProdutosValidator = vine.create({
  busca: vine.string().trim().maxLength(100).optional(),
  categoria: vine.string().maxLength(60).optional(),
  pagina: pagina(),
})

export const listarPedidosValidator = vine.create({
  status: vine.enum(STATUS).optional(),
  pagina: pagina(),
})

export const criarPedidoValidator = vine.create({
  itens: vine
    .array(
      vine.object({
        produtoId: vine.number().withoutDecimals().positive().max(2_147_483_647),
        quantidade: vine.number().withoutDecimals().min(1).max(9_999),
      })
    )
    .minLength(1)
    .maxLength(100)
    .distinct('produtoId'),
})

export const mudarStatusValidator = vine.create({ status: vine.enum(STATUS) })

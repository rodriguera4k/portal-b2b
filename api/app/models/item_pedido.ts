import { ItensPedidoSchema } from '#database/schema'
import Produto from '#models/produto'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class ItemPedido extends ItensPedidoSchema {
  static table = 'itens_pedido'

  @belongsTo(() => Produto)
  declare produto: BelongsTo<typeof Produto>
}

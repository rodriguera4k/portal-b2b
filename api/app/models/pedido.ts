import { PedidoSchema } from '#database/schema'
import Empresa from '#models/empresa'
import ItemPedido from '#models/item_pedido'
import User from '#models/user'
import type { StatusPedido } from '#services/status_pedido'
import { belongsTo, column, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'

export default class Pedido extends PedidoSchema {
  @column()
  declare status: StatusPedido

  @belongsTo(() => Empresa)
  declare empresa: BelongsTo<typeof Empresa>

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @hasMany(() => ItemPedido)
  declare itens: HasMany<typeof ItemPedido>
}

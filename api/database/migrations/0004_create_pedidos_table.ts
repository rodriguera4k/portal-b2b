import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('pedidos', (table) => {
      table.increments('id')
      table.integer('empresa_id').notNullable().references('empresas.id').index()
      table.integer('user_id').notNullable().references('users.id')
      table
        .enum('status', ['pendente', 'aprovado', 'enviado', 'entregue', 'cancelado'])
        .notNullable()
        .defaultTo('pendente')
      table.integer('total_centavos').notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()
    })

    this.schema.createTable('itens_pedido', (table) => {
      table.increments('id')
      table.integer('pedido_id').notNullable().references('pedidos.id').onDelete('CASCADE').index()
      table.integer('produto_id').notNullable().references('produtos.id')
      table.integer('quantidade').notNullable()
      // Cópia do preço no momento da compra: o pedido não muda se a tabela mudar
      table.integer('preco_centavos').notNullable()
      table.check('quantidade > 0', [], 'itens_pedido_quantidade_positiva')
    })
  }

  async down() {
    this.schema.dropTable('itens_pedido')
    this.schema.dropTable('pedidos')
  }
}

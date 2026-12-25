import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('produtos', (table) => {
      table.increments('id')
      table.string('codigo', 30).notNullable().unique()
      table.string('nome', 160).notNullable()
      table.string('categoria', 60).notNullable().index()
      // Dinheiro sempre em centavos, para não ter erro de arredondamento
      table.integer('preco_centavos').notNullable()
      table.integer('estoque').notNullable().defaultTo(0)
      table.boolean('ativo').notNullable().defaultTo(true)
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()
      table.check('preco_centavos > 0', [], 'produtos_preco_positivo')
      table.check('estoque >= 0', [], 'produtos_estoque_nao_negativo')
    })

    // Preço negociado de um produto para uma empresa: vale no lugar do desconto geral
    this.schema.createTable('precos_especiais', (table) => {
      table.integer('empresa_id').notNullable().references('empresas.id').onDelete('CASCADE')
      table.integer('produto_id').notNullable().references('produtos.id').onDelete('CASCADE')
      table.integer('preco_centavos').notNullable()
      table.primary(['empresa_id', 'produto_id'])
      table.check('preco_centavos > 0', [], 'precos_especiais_preco_positivo')
    })
  }

  async down() {
    this.schema.dropTable('precos_especiais')
    this.schema.dropTable('produtos')
  }
}

import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('empresas', (table) => {
      table.increments('id')
      table.string('nome', 120).notNullable()
      // Desconto geral da empresa sobre o preço de tabela, em %
      table.integer('desconto').notNullable().defaultTo(0)
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()
      table.check('desconto BETWEEN 0 AND 100', [], 'empresas_desconto_valido')
    })
  }

  async down() {
    this.schema.dropTable('empresas')
  }
}

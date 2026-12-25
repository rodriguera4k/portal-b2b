import Empresa from '#models/empresa'
import Produto from '#models/produto'
import User from '#models/user'
import { BaseSeeder } from '@adonisjs/lucid/seeders'
import db from '@adonisjs/lucid/services/db'

/** Dados fictícios de demonstração. Não roda em produção, porque as senhas são conhecidas. */
export default class extends BaseSeeder {
  static environment = ['development']

  async run() {
    if (await Empresa.first()) return

    const [mercado, padaria] = await Empresa.createMany([
      { nome: 'Mercado Bom Dia', desconto: 10 },
      { nome: 'Padaria Trigo & Cia', desconto: 0 },
    ])
    await User.createMany([
      {
        nome: 'Marina Lopes',
        email: 'cliente@exemplo.com',
        password: 'cliente123',
        empresaId: mercado.id,
      },
      {
        nome: 'Paulo Reis',
        email: 'padaria@exemplo.com',
        password: 'cliente123',
        empresaId: padaria.id,
      },
      {
        nome: 'Equipe de vendas',
        email: 'equipe@exemplo.com',
        password: 'equipe123',
        empresaId: null,
      },
    ])

    const produtos = await Produto.createMany(
      (
        [
          ['MER-001', 'Arroz branco 5 kg', 'Mercearia', 2790, 120],
          ['MER-002', 'Feijão carioca 1 kg', 'Mercearia', 849, 200],
          ['MER-003', 'Farinha de trigo 5 kg', 'Mercearia', 2190, 80],
          ['MER-004', 'Açúcar cristal 5 kg', 'Mercearia', 1950, 90],
          ['MER-005', 'Óleo de soja 900 ml', 'Mercearia', 729, 150],
          ['MER-006', 'Café torrado 500 g', 'Mercearia', 1890, 60],
          ['BEB-001', 'Água mineral 500 ml (fardo 12)', 'Bebidas', 1590, 75],
          ['BEB-002', 'Suco de uva integral 1 L', 'Bebidas', 1690, 40],
          ['BEB-003', 'Refrigerante de guaraná 2 L (fardo 6)', 'Bebidas', 4290, 3],
          ['LIM-001', 'Detergente neutro 500 ml', 'Limpeza', 269, 300],
          ['LIM-002', 'Água sanitária 2 L', 'Limpeza', 549, 110],
          ['LIM-003', 'Papel toalha (pacote 2)', 'Limpeza', 679, 0],
          ['EMB-001', 'Saco de papel kraft (100 un.)', 'Embalagens', 2350, 45],
          ['EMB-002', 'Caixa para bolo 25 cm (50 un.)', 'Embalagens', 5490, 20],
        ] as const
      ).map(([codigo, nome, categoria, precoCentavos, estoque]) => ({
        codigo,
        nome,
        categoria,
        precoCentavos,
        estoque,
        ativo: true,
      }))
    )
    const id = (codigo: string) => produtos.find((p) => p.codigo === codigo)!.id
    await db.table('precos_especiais').multiInsert([
      { empresa_id: mercado.id, produto_id: id('MER-006'), preco_centavos: 1490 },
      { empresa_id: padaria.id, produto_id: id('MER-003'), preco_centavos: 1790 },
    ])
  }
}

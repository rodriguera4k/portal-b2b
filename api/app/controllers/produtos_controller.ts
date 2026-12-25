import Produto from '#models/produto'
import { faixasDePreco, precosNegociados } from '#services/precos'
import { listarProdutosValidator } from '#validators/portal'
import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'

const POR_PAGINA = 12

export default class ProdutosController {
  async index({ auth, request }: HttpContext) {
    const { busca, categoria, pagina = 1 } = await request.validateUsing(listarProdutosValidator)
    const user = auth.getUserOrFail()
    await user.load('empresa')

    const produtos = await Produto.query()
      .where('ativo', true)
      .if(categoria, (q) => q.where('categoria', categoria!))
      .if(busca, (q) => {
        // % e _ digitados pelo usuário valem como texto comum
        const termo = `%${busca!.replace(/[\\%_]/g, '\\$&')}%`
        q.where((w) => w.whereILike('nome', termo).orWhereILike('codigo', termo))
      })
      .orderBy('nome')
      .orderBy('id')
      .paginate(pagina, POR_PAGINA)

    const negociados = user.empresa
      ? await precosNegociados(
          db.connection(),
          user.empresa.id,
          produtos.all().map((p) => p.id)
        )
      : new Map<number, number>()

    return {
      paginas: produtos.lastPage,
      total: produtos.total,
      itens: produtos.all().map((p) => ({
        id: p.id,
        codigo: p.codigo,
        nome: p.nome,
        categoria: p.categoria,
        estoque: p.estoque,
        tabelaCentavos: p.precoCentavos,
        // O primeiro preço é o unitário; os outros valem a partir da quantidade mínima
        faixas: faixasDePreco(p.precoCentavos, user.empresa?.desconto ?? 0, negociados.get(p.id)),
      })),
    }
  }

  async categorias() {
    const linhas = await db
      .from('produtos')
      .where('ativo', true)
      .distinct('categoria')
      .orderBy('categoria')
    return linhas.map((l) => l.categoria as string)
  }
}

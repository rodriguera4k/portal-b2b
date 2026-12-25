import type Pedido from '#models/pedido'
import type User from '#models/user'
import { criarPedido, mudarStatus, pedidosVisiveis } from '#services/pedidos'
import { proximosStatus } from '#services/status_pedido'
import {
  criarPedidoValidator,
  listarPedidosValidator,
  mudarStatusValidator,
} from '#validators/portal'
import type { HttpContext } from '@adonisjs/core/http'

const POR_PAGINA = 10

const resumo = (p: Pedido, user: User) => ({
  id: p.id,
  status: p.status,
  totalCentavos: p.totalCentavos,
  criadoEm: p.createdAt.toISO(),
  empresa: p.empresa.nome,
  comprador: p.user.nome,
  proximos: proximosStatus(p.status, user.interno),
  itens: p.itens.map((i) => ({
    codigo: i.produto.codigo,
    nome: i.produto.nome,
    quantidade: i.quantidade,
    precoCentavos: i.precoCentavos,
  })),
})

export default class PedidosController {
  async index({ auth, request }: HttpContext) {
    const { status, pagina = 1 } = await request.validateUsing(listarPedidosValidator)
    const user = auth.getUserOrFail()
    const pedidos = await pedidosVisiveis(user)
      .if(status, (q) => q.where('status', status!))
      .preload('empresa')
      .preload('user')
      .preload('itens', (q) => q.preload('produto').orderBy('id'))
      .orderBy('id', 'desc')
      .paginate(pagina, POR_PAGINA)

    return {
      paginas: pedidos.lastPage,
      total: pedidos.total,
      itens: pedidos.all().map((p) => resumo(p, user)),
    }
  }

  async store({ auth, request, response }: HttpContext) {
    const { itens } = await request.validateUsing(criarPedidoValidator)
    const pedido = await criarPedido(auth.getUserOrFail(), itens)
    return response.created({ id: pedido.id, totalCentavos: pedido.totalCentavos })
  }

  async status({ auth, params, request }: HttpContext) {
    const { status } = await request.validateUsing(mudarStatusValidator)
    const pedido = await mudarStatus(auth.getUserOrFail(), Number(params.id), status)
    return { id: pedido.id, status: pedido.status }
  }
}

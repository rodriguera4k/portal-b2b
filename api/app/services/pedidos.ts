import Empresa from '#models/empresa'
import Pedido from '#models/pedido'
import Produto from '#models/produto'
import type User from '#models/user'
import { faixasDePreco, precoDaQuantidade, precosNegociados } from '#services/precos'
import { proximosStatus, type StatusPedido } from '#services/status_pedido'
import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'

interface ItemNovo {
  produtoId: number
  quantidade: number
}

const recusar = (mensagem: string, status = 422) => new Exception(mensagem, { status })

/** Pedidos que o usuário pode ver: todos para a equipe interna, só os da empresa para o cliente. */
export function pedidosVisiveis(user: User, client?: TransactionClientContract) {
  return Pedido.query({ client }).if(!user.interno, (q) => q.where('empresa_id', user.empresaId!))
}

export async function criarPedido(user: User, itens: ItemNovo[]): Promise<Pedido> {
  if (user.empresaId === null) throw recusar('Só clientes podem fazer pedidos', 403)
  const empresaId = user.empresaId

  return db.transaction(async (trx) => {
    const ids = itens.map((i) => i.produtoId)
    // Trava os produtos até o fim da transação: dois pedidos não levam a mesma última unidade.
    // A ordem fixa por id evita que dois pedidos travem um ao outro.
    const produtos = await Produto.query({ client: trx })
      .whereIn('id', ids)
      .where('ativo', true)
      .orderBy('id')
      .forUpdate()
    const porId = new Map(produtos.map((p) => [p.id, p]))
    const empresa = await Empresa.findOrFail(empresaId, { client: trx })
    const negociados = await precosNegociados(trx, empresaId, ids)

    const linhas = itens.map(({ produtoId, quantidade }) => {
      const produto = porId.get(produtoId)
      if (!produto) throw recusar('Um dos produtos não está mais disponível')
      if (produto.estoque < quantidade) {
        throw recusar(`${produto.nome}: só temos ${produto.estoque} em estoque`)
      }
      produto.estoque -= quantidade
      const faixas = faixasDePreco(
        produto.precoCentavos,
        empresa.desconto,
        negociados.get(produtoId)
      )
      const precoCentavos = precoDaQuantidade(faixas, quantidade)
      return { produtoId, quantidade, precoCentavos }
    })

    for (const produto of produtos) await produto.save()
    const pedido = await Pedido.create(
      {
        empresaId,
        userId: user.id,
        status: 'pendente',
        totalCentavos: linhas.reduce((soma, l) => soma + l.precoCentavos * l.quantidade, 0),
      },
      { client: trx }
    )
    await pedido.related('itens').createMany(linhas)
    return pedido
  })
}

export async function mudarStatus(user: User, id: number, novo: StatusPedido): Promise<Pedido> {
  return db.transaction(async (trx) => {
    const pedido = await pedidosVisiveis(user, trx).where('id', id).forUpdate().first()
    if (!pedido) throw recusar('Pedido não encontrado', 404)
    if (!proximosStatus(pedido.status, user.interno).includes(novo)) {
      throw recusar(`Não é possível mudar de ${pedido.status} para ${novo}`)
    }

    if (novo === 'cancelado') {
      // Devolve ao estoque o que o pedido tinha reservado
      const itens = await pedido.related('itens').query().orderBy('produto_id')
      for (const item of itens) {
        await trx.from('produtos').where('id', item.produtoId).increment('estoque', item.quantidade)
      }
    }
    pedido.status = novo
    await pedido.save()
    return pedido
  })
}

import Empresa from '#models/empresa'
import Produto from '#models/produto'
import User from '#models/user'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import { test } from '@japa/runner'

async function cenario() {
  const [a, b] = await Empresa.createMany([
    { nome: 'Empresa A', desconto: 10 },
    { nome: 'Empresa B', desconto: 0 },
  ])
  const [clienteA, clienteB, equipe] = await User.createMany([
    { nome: 'Ana', email: 'a@exemplo.com', password: 'senha-a', empresaId: a.id },
    { nome: 'Bia', email: 'b@exemplo.com', password: 'senha-b', empresaId: b.id },
    { nome: 'Equipe', email: 'e@exemplo.com', password: 'senha-e', empresaId: null },
  ])
  const [arroz, cafe] = await Produto.createMany([
    {
      codigo: 'ARZ',
      nome: 'Arroz',
      categoria: 'Mercearia',
      precoCentavos: 1000,
      estoque: 5,
      ativo: true,
    },
    {
      codigo: 'CAF',
      nome: 'Café 100%',
      categoria: 'Mercearia',
      precoCentavos: 2000,
      estoque: 5,
      ativo: true,
    },
  ])
  await db
    .table('precos_especiais')
    .insert({ empresa_id: a.id, produto_id: cafe.id, preco_centavos: 1500 })
  return { clienteA, clienteB, equipe, arroz, cafe }
}

test.group('API', (group) => {
  group.each.setup(async () => {
    const limpar = await testUtils.db().truncate()
    await limpar() // também antes, caso uma execução anterior tenha sido interrompida
    return limpar
  })

  test('login devolve um token que funciona até o logout', async ({ client, assert }) => {
    await cenario()
    const login = await client
      .post('/api/login')
      .json({ email: 'a@exemplo.com', password: 'senha-a' })
    login.assertStatus(200)
    const { token, usuario } = login.body()
    assert.deepEqual(usuario, { nome: 'Ana', empresa: 'Empresa A', interno: false })

    ;(await client.get('/api/produtos').bearerToken(token)).assertStatus(200)
    ;(await client.post('/api/logout').bearerToken(token)).assertStatus(204)
    ;(await client.get('/api/produtos').bearerToken(token)).assertStatus(401)
  })

  test('recusa senha errada e acesso sem login', async ({ client }) => {
    await cenario()
    ;(await client.post('/api/login').json({ email: 'a@exemplo.com', password: 'x' })).assertStatus(
      400
    )
    ;(await client.get('/api/pedidos')).assertStatus(401)
  })

  test('catálogo mostra o preço de cada empresa e busca % como texto', async ({
    client,
    assert,
  }) => {
    const { clienteA, clienteB } = await cenario()
    const precos = async (u: User) =>
      (await client.get('/api/produtos').loginAs(u))
        .body()
        .itens.map((p: any) => p.faixas[0].precoCentavos)
    assert.deepEqual(await precos(clienteA), [900, 1500])
    assert.deepEqual(await precos(clienteB), [1000, 2000])

    const busca = await client.get('/api/produtos').qs({ busca: '0%' }).loginAs(clienteA)
    assert.deepEqual(
      busca.body().itens.map((p: any) => p.codigo),
      ['CAF']
    )
  })

  test('pedido calcula o total no servidor e baixa o estoque', async ({ client, assert }) => {
    const { clienteA, arroz, cafe } = await cenario()
    const r = await client
      .post('/api/pedidos')
      .loginAs(clienteA)
      .json({
        itens: [
          { produtoId: arroz.id, quantidade: 2, precoCentavos: 1 },
          { produtoId: cafe.id, quantidade: 1 },
        ],
      })
    r.assertStatus(201)
    assert.equal(r.body().totalCentavos, 2 * 900 + 1500)
    await arroz.refresh()
    assert.equal(arroz.estoque, 3)
  })

  test('pedido grande recebe o desconto por quantidade', async ({ client, assert }) => {
    const { clienteA, arroz } = await cenario()
    await arroz.merge({ estoque: 50 }).save()
    const r = await client
      .post('/api/pedidos')
      .loginAs(clienteA)
      .json({ itens: [{ produtoId: arroz.id, quantidade: 10 }] })
    assert.equal(r.body().totalCentavos, 10 * 873)
  })

  test('sem estoque de um item, nada é gravado', async ({ client, assert }) => {
    const { clienteA, arroz, cafe } = await cenario()
    const r = await client
      .post('/api/pedidos')
      .loginAs(clienteA)
      .json({
        itens: [
          { produtoId: arroz.id, quantidade: 1 },
          { produtoId: cafe.id, quantidade: 6 },
        ],
      })
    r.assertStatus(422)
    await arroz.refresh()
    assert.equal(arroz.estoque, 5)
  })

  test('dois pedidos ao mesmo tempo não vendem a mesma unidade', async ({ client, assert }) => {
    const { clienteA, clienteB, arroz } = await cenario()
    const comprar = (u: User) =>
      client
        .post('/api/pedidos')
        .loginAs(u)
        .json({ itens: [{ produtoId: arroz.id, quantidade: 4 }] })
    const respostas = await Promise.all([comprar(clienteA), comprar(clienteB)])
    assert.deepEqual(respostas.map((r) => r.status()).sort(), [201, 422])
    await arroz.refresh()
    assert.equal(arroz.estoque, 1)
  })

  test('cancelar devolve o estoque uma única vez', async ({ client, assert }) => {
    const { clienteA, arroz } = await cenario()
    const { id } = (
      await client
        .post('/api/pedidos')
        .loginAs(clienteA)
        .json({ itens: [{ produtoId: arroz.id, quantidade: 2 }] })
    ).body()
    const cancelar = () =>
      client.patch(`/api/pedidos/${id}/status`).loginAs(clienteA).json({ status: 'cancelado' })
    ;(await cancelar()).assertStatus(200)
    ;(await cancelar()).assertStatus(422)
    await arroz.refresh()
    assert.equal(arroz.estoque, 5)
  })

  test('cada um só vê e altera o que pode', async ({ client, assert }) => {
    const { clienteA, clienteB, equipe, arroz } = await cenario()
    const itens = [{ produtoId: arroz.id, quantidade: 1 }]
    const { id } = (await client.post('/api/pedidos').loginAs(clienteA).json({ itens })).body()
    const mudar = (u: User, status: string) =>
      client.patch(`/api/pedidos/${id}/status`).loginAs(u).json({ status })

    assert.equal((await client.get('/api/pedidos').loginAs(clienteB)).body().total, 0)
    assert.equal((await client.get('/api/pedidos').loginAs(equipe)).body().total, 1)
    ;(await mudar(clienteB, 'cancelado')).assertStatus(404)
    ;(await mudar(clienteA, 'aprovado')).assertStatus(422)
    ;(await mudar(equipe, 'aprovado')).assertStatus(200)
    ;(await client.post('/api/pedidos').loginAs(equipe).json({ itens })).assertStatus(403)
  })

  test('recusa carrinho vazio, produto repetido e quantidade inválida', async ({ client }) => {
    const { clienteA, arroz } = await cenario()
    const item = (quantidade: number) => ({ produtoId: arroz.id, quantidade })
    for (const itens of [[], [item(1), item(1)], [item(0)], [item(1.5)]]) {
      ;(await client.post('/api/pedidos').loginAs(clienteA).json({ itens })).assertStatus(422)
    }
  })
})

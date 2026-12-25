import { faixasDePreco, precoDaQuantidade, precoDoCliente } from '#services/precos'
import { proximosStatus } from '#services/status_pedido'
import { test } from '@japa/runner'

test.group('Preço do cliente', () => {
  test('aplica o desconto geral e arredonda o centavo', ({ assert }) => {
    assert.equal(precoDoCliente(1000, 10), 900)
    assert.equal(precoDoCliente(849, 10), 764)
  })
  test('usa o preço negociado sem somar o desconto', ({ assert }) => {
    assert.equal(precoDoCliente(1000, 10, 700), 700)
  })
})

test.group('Desconto por quantidade', () => {
  test('muda nas faixas de 10 e 50, sobre o preço do cliente', ({ assert }) => {
    const faixas = faixasDePreco(1000, 10)
    assert.deepEqual(
      [1, 9, 10, 49, 50].map((q) => precoDaQuantidade(faixas, q)),
      [900, 900, 873, 873, 855]
    )
  })
  test('não mexe no preço negociado', ({ assert }) => {
    assert.equal(precoDaQuantidade(faixasDePreco(1000, 10, 700), 50), 700)
  })
})

test.group('Status do pedido', () => {
  test('cliente só cancela pedido pendente', ({ assert }) => {
    assert.deepEqual(proximosStatus('pendente', false), ['cancelado'])
    assert.deepEqual(proximosStatus('aprovado', false), [])
  })
  test('pedido entregue ou cancelado não muda mais', ({ assert }) => {
    assert.isEmpty(proximosStatus('entregue', true))
    assert.isEmpty(proximosStatus('cancelado', true))
  })
})

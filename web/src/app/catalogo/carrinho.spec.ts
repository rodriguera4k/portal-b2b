import { Produto } from '../modelos';
import { Carrinho } from './carrinho';

const produto = (id: number, precoCentavos: number, estoque: number): Produto => ({
  id,
  faixas: [
    { minimo: 1, precoCentavos },
    { minimo: 10, precoCentavos: precoCentavos - 100 },
  ],
  estoque,
  codigo: `P${id}`,
  nome: `Produto ${id}`,
  categoria: 'Teste',
  tabelaCentavos: precoCentavos,
});

describe('Carrinho', () => {
  it('soma o mesmo produto e calcula o total', () => {
    const c = new Carrinho();
    c.adicionar(produto(1, 900, 10));
    c.adicionar(produto(1, 900, 10));
    c.adicionar(produto(2, 1500, 10));
    expect(c.itens().map((i) => i.quantidade)).toEqual([2, 1]);
    expect(c.totalCentavos()).toBe(3300);
  });

  it('mantém a quantidade entre 1 e o estoque', () => {
    const c = new Carrinho();
    c.adicionar(produto(1, 900, 3));
    c.definir(1, 50);
    expect(c.quantidade(1)).toBe(3);
    c.definir(1, NaN);
    expect(c.quantidade(1)).toBe(1);
  });

  it('usa o preço da faixa quando a quantidade chega no mínimo', () => {
    const c = new Carrinho();
    c.adicionar(produto(1, 900, 20));
    c.definir(1, 9);
    expect(c.totalCentavos()).toBe(9 * 900);
    c.definir(1, 10);
    expect(c.totalCentavos()).toBe(10 * 800);
  });

  it('não aceita produto sem estoque', () => {
    const c = new Carrinho();
    c.adicionar(produto(1, 900, 0));
    expect(c.itens()).toEqual([]);
  });
});

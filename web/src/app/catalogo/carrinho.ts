import { computed, Injectable, signal } from '@angular/core';
import { Produto } from '../modelos';

export interface ItemCarrinho {
  produto: Produto;
  quantidade: number;
}

/** Preço unitário na quantidade pedida. As faixas vêm prontas da API. */
export const precoUnitario = ({ produto, quantidade }: ItemCarrinho): number =>
  produto.faixas.findLast((f) => quantidade >= f.minimo)!.precoCentavos;

@Injectable({ providedIn: 'root' })
export class Carrinho {
  private readonly lista = signal<ItemCarrinho[]>([]);
  readonly itens = this.lista.asReadonly();
  /** Só para mostrar na tela: quem calcula o valor do pedido é a API. */
  readonly totalCentavos = computed(() =>
    this.lista().reduce((soma, i) => soma + precoUnitario(i) * i.quantidade, 0),
  );

  quantidade(produtoId: number): number {
    return this.lista().find((i) => i.produto.id === produtoId)?.quantidade ?? 0;
  }

  adicionar(produto: Produto): void {
    const atual = this.lista().find((i) => i.produto.id === produto.id);
    if (atual) return this.definir(produto.id, atual.quantidade + 1);
    if (produto.estoque > 0) this.lista.update((l) => [...l, { produto, quantidade: 1 }]);
  }

  /** Ajusta a quantidade, entre 1 e o estoque. */
  definir(produtoId: number, quantidade: number): void {
    this.lista.update((l) =>
      l.map((i) =>
        i.produto.id === produtoId
          ? {
              ...i,
              quantidade: Math.min(Math.max(Math.trunc(quantidade) || 1, 1), i.produto.estoque),
            }
          : i,
      ),
    );
  }

  remover(produtoId: number): void {
    this.lista.update((l) => l.filter((i) => i.produto.id !== produtoId));
  }

  limpar(): void {
    this.lista.set([]);
  }
}

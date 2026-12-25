import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { catchError, debounceTime, EMPTY, of, switchMap } from 'rxjs';
import { Api, mensagemDeErro } from '../api';
import { Pagina, Produto } from '../modelos';
import { ReaisPipe } from '../reais.pipe';
import { Sessao } from '../sessao/sessao';
import { Carrinho, precoUnitario } from './carrinho';

@Component({
  selector: 'app-catalogo',
  imports: [ReaisPipe],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css',
})
export class Catalogo {
  private readonly api = inject(Api);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly carrinho = inject(Carrinho);
  protected readonly precoUnitario = precoUnitario;
  protected readonly usuario = inject(Sessao).usuario;
  protected readonly filtro = signal({ busca: '', categoria: '', pagina: 1 });
  protected readonly resultado = signal<Pagina<Produto> | null>(null);
  protected readonly erro = signal('');
  protected readonly enviando = signal(false);
  protected readonly categorias = toSignal(this.api.categorias().pipe(catchError(() => of([]))), {
    initialValue: [] as string[],
  });
  protected readonly podeComprar = computed(() => !this.usuario()?.interno);

  constructor() {
    toObservable(this.filtro)
      .pipe(
        debounceTime(250),
        switchMap((f) =>
          this.api.produtos(f).pipe(
            catchError((e) => {
              this.erro.set(mensagemDeErro(e));
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((r) => {
        this.resultado.set(r);
        this.erro.set('');
      });
  }

  protected filtrar(mudanca: { busca?: string; categoria?: string }): void {
    this.filtro.update((f) => ({ ...f, ...mudanca, pagina: 1 }));
  }

  protected irPara(pagina: number): void {
    this.filtro.update((f) => ({ ...f, pagina }));
  }

  protected finalizar(): void {
    this.enviando.set(true);
    const itens = this.carrinho
      .itens()
      .map((i) => ({ produtoId: i.produto.id, quantidade: i.quantidade }));
    this.api
      .criarPedido(itens)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.carrinho.limpar();
          this.router.navigateByUrl('/pedidos');
        },
        error: (e) => {
          this.enviando.set(false);
          this.erro.set(mensagemDeErro(e));
        },
      });
  }
}

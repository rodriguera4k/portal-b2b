import { DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, Subject, switchMap } from 'rxjs';
import { Api, mensagemDeErro } from '../api';
import { Pagina, Pedido, StatusPedido } from '../modelos';
import { ReaisPipe } from '../reais.pipe';
import { Sessao } from '../sessao/sessao';

const NOMES: Record<StatusPedido, string> = {
  pendente: 'Pendente',
  aprovado: 'Aprovado',
  enviado: 'Enviado',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
};
const ACOES: Record<StatusPedido, string> = {
  pendente: '',
  aprovado: 'Aprovar',
  enviado: 'Marcar como enviado',
  entregue: 'Marcar como entregue',
  cancelado: 'Cancelar pedido',
};

@Component({
  selector: 'app-pedidos',
  imports: [DatePipe, ReaisPipe],
  templateUrl: './pedidos.html',
  styleUrl: './pedidos.css',
})
export class Pedidos {
  private readonly api = inject(Api);
  private readonly destroyRef = inject(DestroyRef);
  private readonly recarregar = new Subject<void>();

  protected readonly nomes = NOMES;
  protected readonly acoes = ACOES;
  protected readonly status = Object.keys(NOMES) as StatusPedido[];
  protected readonly usuario = inject(Sessao).usuario;
  protected readonly filtro = signal({ status: '', pagina: 1 });
  protected readonly resultado = signal<Pagina<Pedido> | null>(null);
  protected readonly erro = signal('');

  constructor() {
    this.recarregar
      .pipe(
        switchMap(() => {
          const { status, pagina } = this.filtro();
          return this.api.pedidos(status ? { status, pagina } : { pagina }).pipe(
            catchError((e) => {
              this.erro.set(mensagemDeErro(e));
              return EMPTY;
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((r) => this.resultado.set(r));
    this.recarregar.next();
  }

  protected filtrar(mudanca: { status?: string; pagina: number }): void {
    this.filtro.update((f) => ({ ...f, ...mudanca }));
    this.erro.set('');
    this.recarregar.next();
  }

  protected mudar(pedido: Pedido, novo: StatusPedido): void {
    if (novo === 'cancelado' && !confirm(`Cancelar o pedido ${pedido.id}?`)) return;
    this.api
      .mudarStatus(pedido.id, novo)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.erro.set('');
          this.recarregar.next();
        },
        error: (e) => {
          this.erro.set(mensagemDeErro(e));
          this.recarregar.next(); // outra pessoa pode ter mudado o pedido
        },
      });
  }
}

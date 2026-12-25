import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Pagina, Pedido, Produto, StatusPedido, Usuario } from './modelos';

@Injectable({ providedIn: 'root' })
export class Api {
  private readonly http = inject(HttpClient);

  login = (email: string, password: string) =>
    this.http.post<{ token: string; usuario: Usuario }>('/api/login', { email, password });
  logout = () => this.http.post<void>('/api/logout', {});

  produtos = (params: { busca?: string; categoria?: string; pagina: number }) =>
    this.http.get<Pagina<Produto>>('/api/produtos', { params });
  categorias = () => this.http.get<string[]>('/api/categorias');

  pedidos = (params: { status?: string; pagina: number }) =>
    this.http.get<Pagina<Pedido>>('/api/pedidos', { params });
  criarPedido = (itens: { produtoId: number; quantidade: number }[]) =>
    this.http.post<{ id: number; totalCentavos: number }>('/api/pedidos', { itens });
  mudarStatus = (id: number, status: StatusPedido) =>
    this.http.patch<{ id: number; status: StatusPedido }>(`/api/pedidos/${id}/status`, { status });
}

export function mensagemDeErro(e: unknown): string {
  if (!(e instanceof HttpErrorResponse) || e.status === 0 || e.status >= 500) {
    return 'O portal não respondeu. Tente de novo em instantes.';
  }
  return e.error?.message ?? 'Não foi possível concluir. Confira os dados.';
}

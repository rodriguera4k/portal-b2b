import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { tap } from 'rxjs';
import { Usuario } from '../modelos';

const CHAVE = 'sessao';
interface Dados {
  token: string;
  usuario: Usuario;
}

/** Guarda o login desta aba. O sessionStorage é apagado quando ela fecha. */
@Injectable({ providedIn: 'root' })
export class Sessao {
  private readonly dados = signal<Dados | null>(
    JSON.parse(sessionStorage.getItem(CHAVE) ?? 'null'),
  );
  readonly usuario = computed(() => this.dados()?.usuario ?? null);
  readonly token = computed(() => this.dados()?.token ?? null);

  entrar(dados: Dados): void {
    sessionStorage.setItem(CHAVE, JSON.stringify(dados));
    this.dados.set(dados);
  }

  sair(): void {
    sessionStorage.removeItem(CHAVE);
    this.dados.set(null);
  }
}

export const exigeLogin: CanActivateFn = () =>
  inject(Sessao).token() ? true : inject(Router).createUrlTree(['/entrar']);

/** Envia o token e volta para o login quando a sessão vence. */
export const comToken: HttpInterceptorFn = (req, next) => {
  const sessao = inject(Sessao);
  const router = inject(Router);
  const token = sessao.token();
  if (!token) return next(req);
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(
    tap({
      error: (e) => {
        if (e instanceof HttpErrorResponse && e.status === 401) {
          sessao.sair();
          router.navigateByUrl('/entrar');
        }
      },
    }),
  );
};

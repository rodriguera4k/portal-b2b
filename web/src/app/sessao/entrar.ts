import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Api, mensagemDeErro } from '../api';
import { Sessao } from './sessao';

@Component({
  selector: 'app-entrar',
  imports: [ReactiveFormsModule],
  template: `
    <form class="cartao" [formGroup]="form" (ngSubmit)="entrar()">
      <img src="icone.svg" alt="" width="44" height="44" />
      <h1>Portal B2B</h1>
      <p class="suave">Entre com o acesso da sua empresa.</p>
      <label>E-mail <input type="email" formControlName="email" autocomplete="username" /></label>
      <label
        >Senha <input type="password" formControlName="password" autocomplete="current-password"
      /></label>
      @if (erro()) {
        <p class="erro" role="alert">{{ erro() }}</p>
      }
      <button class="principal" [disabled]="enviando()">Entrar</button>
    </form>
  `,
  styles: `
    :host {
      display: grid;
      place-items: center;
      min-height: 100vh;
      padding: 20px;
    }
    form {
      width: min(380px, 100%);
      padding: 32px;
      display: grid;
      gap: 14px;
    }
  `,
})
export class Entrar {
  private readonly api = inject(Api);
  private readonly sessao = inject(Sessao);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly erro = signal('');
  protected readonly enviando = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  protected entrar(): void {
    if (this.form.invalid) return this.erro.set('Preencha o e-mail e a senha.');
    const { email, password } = this.form.getRawValue();
    this.enviando.set(true);
    this.api
      .login(email, password)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (dados) => {
          this.sessao.entrar(dados);
          this.router.navigateByUrl(dados.usuario.interno ? '/pedidos' : '/');
        },
        error: (e) => {
          this.enviando.set(false);
          const recusado = e instanceof HttpErrorResponse && e.status === 400;
          this.erro.set(recusado ? 'E-mail ou senha incorretos.' : mensagemDeErro(e));
        },
      });
  }
}

import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Api } from './api';
import { Carrinho } from './catalogo/carrinho';
import { Sessao } from './sessao/sessao';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    @if (sessao.usuario(); as u) {
      <header>
        <a class="marca" routerLink="/"
          ><img src="icone.svg" alt="" width="28" height="28" /> Portal B2B</a
        >
        <nav aria-label="Principal">
          <a routerLink="/" routerLinkActive="ativo" [routerLinkActiveOptions]="{ exact: true }"
            >Catálogo</a
          >
          <a routerLink="/pedidos" routerLinkActive="ativo">Pedidos</a>
        </nav>
        <span class="quem">{{ u.nome }}{{ u.empresa ? ' · ' + u.empresa : '' }}</span>
        <button type="button" (click)="sair()">Sair</button>
      </header>
    }
    <!-- Um outlet só: com dois, entrar ou sair recriaria a página aberta -->
    <main [class.pagina]="sessao.usuario()"><router-outlet /></main>
  `,
  styles: `
    header {
      position: sticky;
      top: 0;
      z-index: 1;
      display: flex;
      align-items: center;
      gap: 24px;
      flex-wrap: wrap;
      padding: 10px 28px;
      background: var(--marca);
      color: #fff;
    }
    header a {
      color: inherit;
      text-decoration: none;
    }
    .marca {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 700;
      font-size: 17px;
    }
    nav {
      display: flex;
      gap: 18px;
    }
    nav a {
      padding: 4px 0;
      border-bottom: 2px solid transparent;
    }
    nav a.ativo {
      border-color: var(--destaque);
    }
    .quem {
      margin-left: auto;
      font-size: 14px;
    }
    header button {
      background: none;
      color: #fff;
      border-color: #ffffff66;
    }
    header :focus-visible {
      outline-color: #fff;
    }
    .pagina {
      max-width: 1240px;
      margin: 0 auto;
      padding: 28px;
    }
  `,
})
export class App {
  private readonly api = inject(Api);
  private readonly router = inject(Router);
  private readonly carrinho = inject(Carrinho);
  protected readonly sessao = inject(Sessao);

  protected sair(): void {
    // Sai da tela na hora; se a API não responder, o token vence sozinho
    this.api.logout().subscribe({ error: () => {} });
    this.sessao.sair();
    this.carrinho.limpar();
    this.router.navigateByUrl('/entrar');
  }
}

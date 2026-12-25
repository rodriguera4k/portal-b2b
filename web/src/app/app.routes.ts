import { Routes } from '@angular/router';
import { exigeLogin } from './sessao/sessao';

export const routes: Routes = [
  {
    path: 'entrar',
    title: 'Entrar · Portal B2B',
    loadComponent: () => import('./sessao/entrar').then((m) => m.Entrar),
  },
  {
    path: '',
    pathMatch: 'full',
    title: 'Catálogo · Portal B2B',
    canActivate: [exigeLogin],
    loadComponent: () => import('./catalogo/catalogo').then((m) => m.Catalogo),
  },
  {
    path: 'pedidos',
    title: 'Pedidos · Portal B2B',
    canActivate: [exigeLogin],
    loadComponent: () => import('./pedidos/pedidos').then((m) => m.Pedidos),
  },
  { path: '**', redirectTo: '' },
];

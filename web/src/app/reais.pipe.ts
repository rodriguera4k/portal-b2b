import { Pipe, PipeTransform } from '@angular/core';

const formato = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** Mostra um valor em centavos como R$. */
@Pipe({ name: 'reais' })
export class ReaisPipe implements PipeTransform {
  transform(centavos: number): string {
    return formato.format(centavos / 100);
  }
}

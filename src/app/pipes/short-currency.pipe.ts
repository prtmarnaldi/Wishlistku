import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'shortCurrency',
  standalone: false
})
export class ShortCurrencyPipe implements PipeTransform {
  transform(value: number | null | undefined, currency: string = 'Rp'): string {
    if (value === null || value === undefined) return '0';
    
    if (value >= 1000000000) {
      return `${currency} ${(value / 1000000000).toFixed(1).replace('.0', '')} M`;
    } else if (value >= 1000000) {
      return `${currency} ${(value / 1000000).toFixed(1).replace('.0', '')} jt`;
    } else if (value >= 1000) {
      return `${currency} ${(value / 1000).toFixed(1).replace('.0', '')} rb`;
    }
    
    return `${currency} ${value}`;
  }
}

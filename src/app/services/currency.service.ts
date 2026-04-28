import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CurrencyService {
  constructor() { }
  async convert(amount: number, fromCurrency: string, toCurrency: string): Promise<number> {
    return amount;
  }
}

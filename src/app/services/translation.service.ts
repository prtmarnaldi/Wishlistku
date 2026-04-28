import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TranslationService {
  constructor() { }
  async translate(text: string, targetLang: string, sourceLang: string = 'id'): Promise<string> {
    return text;
  }
}

import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {

  private _storage: Storage | null = null;
  
  private isDarkModeObj = new BehaviorSubject<boolean>(false);
  public isDarkMode$ = this.isDarkModeObj.asObservable();

  private isSystemModeObj = new BehaviorSubject<boolean>(true);
  public isSystemMode$ = this.isSystemModeObj.asObservable();

  constructor(private storage: Storage) {
    this.init();
  }

  async init() {
    this._storage = await this.storage.create();
    
    // Load preferences
    const systemPref = await this._storage.get('theme_system');
    const darkPref = await this._storage.get('theme_dark');

    // Default is system theme
    const useSystem = systemPref !== null ? systemPref : true;
    this.isSystemModeObj.next(useSystem);

    if (useSystem) {
      this.applySystemTheme();
      // Listen for OS theme changes
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
        if (this.isSystemModeObj.value) {
          this.applyTheme(e.matches);
        }
      });
    } else {
      const useDark = darkPref !== null ? darkPref : false;
      this.applyTheme(useDark);
    }
  }

  public async setSystemMode(enable: boolean) {
    this.isSystemModeObj.next(enable);
    if (this._storage) {
       await this._storage.set('theme_system', enable);
    }

    if (enable) {
      this.applySystemTheme();
    } else {
      // If turning system off, keep current mode statically
      await this.setDarkMode(this.isDarkModeObj.value);
    }
  }

  public async setDarkMode(enable: boolean) {
    // If setting dark mode manually, system mode must be turned off
    if (this.isSystemModeObj.value) {
      this.isSystemModeObj.next(false);
      if (this._storage) await this._storage.set('theme_system', false);
    }

    this.applyTheme(enable);
    if (this._storage) {
       await this._storage.set('theme_dark', enable);
    }
  }

  private applySystemTheme() {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    this.applyTheme(prefersDark);
  }

  private applyTheme(isDark: boolean) {
    this.isDarkModeObj.next(isDark);
    
    // View Transition API
    const doc = document as any;
    if (doc.startViewTransition) {
      doc.startViewTransition(() => {
        this.toggleDarkClass(isDark);
      });
    } else {
      this.toggleDarkClass(isDark);
    }
  }

  private toggleDarkClass(isDark: boolean) {
    document.documentElement.classList.toggle('ion-palette-dark', isDark);
    document.body.classList.add('theme-switching');
    setTimeout(() => {
      document.body.classList.remove('theme-switching');
    }, 500);
  }
}

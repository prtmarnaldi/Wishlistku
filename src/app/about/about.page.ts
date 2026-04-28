import { Component, OnInit } from '@angular/core';
import { ToastController, AlertController } from '@ionic/angular';
import { LanguageService } from '../services/language.service';

@Component({
  selector: 'app-about',
  templateUrl: './about.page.html',
  styleUrls: ['./about.page.scss'],
  standalone: false,
})
export class AboutPage implements OnInit {

  appVersion = '1.0.0';
  buildNumber = '542';
  currentYear = new Date().getFullYear();

  constructor(
    private toastCtrl: ToastController,
    private alertCtrl: AlertController,
    private languageService: LanguageService
  ) {}

  t(key: string, params: any = {}): string {
    return this.languageService.translate(key, params);
  }

  ngOnInit() {}

  async openLink(type: 'terms' | 'privacy' | 'help') {
    const urls: Record<string, string> = {
      terms: 'https://wishlistku.app/terms',
      privacy: 'https://wishlistku.app/privacy',
      help: 'https://wishlistku.app/help'
    };

    const labels: Record<string, string> = {
      terms: this.t('TERMS_CONDITIONS'),
      privacy: this.t('PRIVACY_POLICY'),
      help: this.t('HELP_FAQ')
    };

    const alert = await this.alertCtrl.create({
      header: labels[type],
      message: this.t('APP_OFFICIAL_MSG'),
      buttons: [
        { text: this.t('CLOSE'), role: 'cancel' },
        { text: 'Open Web', handler: () => { window.open(urls[type], '_blank'); } }
      ]
    });
    await alert.present();
  }

  async rateApp() {
    const alert = await this.alertCtrl.create({
      header: `⭐ ${this.t('RATE_APP')}`,
      message: this.t('RATE_DESC'),
      buttons: [
        { text: this.t('CANCEL'), role: 'cancel' },
        {
          text: `⭐ ${this.t('RATE_APP')}`,
          handler: async () => {
            const toast = await this.toastCtrl.create({
              message: `🙏 ${this.t('PROFILE_SAVED')}`, // Or add specific thank you
              duration: 2500, position: 'top', color: 'warning',
              icon: 'star-outline'
            });
            await toast.present();
          }
        }
      ]
    });
    await alert.present();
  }

  async shareApp() {
    const toast = await this.toastCtrl.create({
      message: `📤 ${this.t('FEATURE_SOON')}`,
      duration: 2000, position: 'bottom', color: 'primary',
      icon: 'share-social-outline'
    });
    await toast.present();
  }
}

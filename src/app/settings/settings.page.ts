import { Component, OnInit } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { AlertController } from '@ionic/angular';
import { Router } from '@angular/router';
import { LanguageService } from '../services/language.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
  standalone: false,
})
export class SettingsPage implements OnInit {

  profileName: string = 'Dreamer';
  profileUsername: string = 'admin';
  profileAvatarUrl: string = '';

  constructor(
    private storage: Storage,
    private alertCtrl: AlertController,
    private router: Router,
    private languageService: LanguageService,
    private authService: AuthService
  ) {}

  ngOnInit() {}

  t(key: string): string {
    return this.languageService.translate(key);
  }

  // Dipanggil SETIAP KALI halaman ditampilkan — termasuk saat balik dari Edit Profil
  async ionViewWillEnter() {
    await this.loadProfile();
  }

  private async loadProfile() {
    const store = await this.storage.create();
    const profileData = await store.get('user_profile');

    if (profileData) {
      this.profileName  = profileData.name  || 'Dreamer';
      this.profileUsername = profileData.username || 'admin';
      // Gunakan foto yang disimpan, fallback ke UI Avatars
      this.profileAvatarUrl = profileData.avatarUrl
        || `https://ui-avatars.com/api/?name=${encodeURIComponent(this.profileName)}&background=a78bfa&color=fff&size=128`;
    } else {
      this.profileAvatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(this.profileName)}&background=a78bfa&color=fff&size=128`;
    }


  }

  async confirmLogout() {
    const alert = await this.alertCtrl.create({
      header: this.t('LOGOUT_CONFIRM_HEADER'),
      message: this.t('LOGOUT_CONFIRM_MSG'),
      buttons: [
        { text: this.t('CANCEL'), role: 'cancel' },
        {
          text: this.t('YES_LOGOUT'),
          cssClass: 'danger-btn',
          handler: () => { 
            this.authService.logout();
            this.router.navigate(['/login']); 
          }
        }
      ]
    });
    await alert.present();
  }
}

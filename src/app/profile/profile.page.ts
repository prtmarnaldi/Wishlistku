import { Component, OnInit } from '@angular/core';
import { ToastController, AlertController } from '@ionic/angular';
import { Storage } from '@ionic/storage-angular';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { WishlistService } from '../services/wishlist.service';
import { LanguageService } from '../services/language.service';

@Component({
  selector: 'app-profile',
  templateUrl: 'profile.page.html',
  styleUrls: ['profile.page.scss'],
  standalone: false
})
export class ProfilePage implements OnInit {

  private _storage: Storage | null = null;

  profileName: string = 'Dreamer';
  profileUsername: string = 'admin';
  profilePhone: string = '';
  profileAvatarUrl: string = 'https://ui-avatars.com/api/?name=Dreamer&background=a78bfa&color=fff&size=128';
  defaultMonthlyTarget: number | null = null;

  // Stats mini
  totalWishlists: number = 0;
  achievedCount: number = 0;
  totalSaved: number = 0;

  constructor(
    private toastCtrl: ToastController,
    private alertCtrl: AlertController,
    private storage: Storage,
    private wishlistService: WishlistService,
    private languageService: LanguageService
  ) {}

  t(key: string): string {
    return this.languageService.translate(key);
  }

  async ngOnInit() {
    const storage = await this.storage.create();
    this._storage = storage;

    const profileData = await this._storage.get('user_profile');
    if (profileData) {
      this.profileName = profileData.name || 'Dreamer';
      this.profileUsername = profileData.username || 'admin';
      this.profilePhone = profileData.phone || '';
      this.defaultMonthlyTarget = profileData.defaultMonthlyTarget || null;
      if (profileData.avatarUrl) {
        this.profileAvatarUrl = profileData.avatarUrl;
      }
    }

    // Subscribe to wishlist stats
    this.wishlistService.items$.subscribe(items => {
      this.totalWishlists = items.length;
      this.achievedCount = items.filter(i => i.status === 'achieved').length;
      this.totalSaved = items.reduce((sum, i) => sum + i.savedAmount, 0);
    });
  }

  async takePicture() {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Photos
      });

      if (image && image.dataUrl) {
        this.profileAvatarUrl = image.dataUrl;

        // Auto-save foto langsung ke storage agar Settings ikut terupdate
        if (this._storage) {
          const existing = await this._storage.get('user_profile') || {};
          await this._storage.set('user_profile', {
            ...existing,
            avatarUrl: this.profileAvatarUrl
          });
        }

        const toast = await this.toastCtrl.create({
          message: `📸 ${this.t('PHOTO_UPDATED')}`,
          duration: 2000,
          position: 'bottom',
          color: 'success',
          icon: 'checkmark-circle-outline'
        });
        await toast.present();
      }
    } catch (e) {
      console.log('Cancelled image capture', e);
    }
  }

  async saveProfile() {
    if (this._storage) {
      await this._storage.set('user_profile', {
        name: this.profileName,
        username: this.profileUsername,
        phone: this.profilePhone,
        avatarUrl: this.profileAvatarUrl,
        defaultMonthlyTarget: this.defaultMonthlyTarget
      });
    }

    const toast = await this.toastCtrl.create({
      message: `✅ ${this.t('PROFILE_SAVED')}`,
      duration: 2000,
      position: 'bottom',
      color: 'success',
      icon: 'checkmark-circle-outline'
    });
 
    await toast.present();
  }

  async changePassword() {
    const alert = await this.alertCtrl.create({
      header: `🔐 ${this.t('CHANGE_PASSWORD')}`,
      inputs: [
        { name: 'oldPassword', type: 'password', placeholder: this.t('OLD_PASSWORD') },
        { name: 'newPassword', type: 'password', placeholder: this.t('NEW_PASSWORD') },
        { name: 'confirmPassword', type: 'password', placeholder: this.t('REPEAT_NEW_PASSWORD') }
      ],
      buttons: [
        { text: this.t('CANCEL'), role: 'cancel' },
        {
          text: this.t('SAVE'),
          handler: (data) => {
            if (data.newPassword === data.confirmPassword && data.newPassword !== '') {
              this.showSuccessToast(this.t('PASSWORD_CHANGED'));
              return true;
            } else {
              this.showErrorToast(this.t('PASSWORD_ERROR'));
              return false;
            }
          }
        }
      ]
    });
    await alert.present();
  }

  get currencySymbol() {
    return this.wishlistService.currentCurrencySymbol;
  }

  formatCurrency(value: number): string {
    const million = this.t('MILLION_SUFFIX');
    const thousand = this.t('THOUSAND_SUFFIX');
    if (value >= 1000000) return this.currencySymbol + ' ' + (value / 1000000).toFixed(1) + million;
    if (value >= 1000) return this.currencySymbol + ' ' + (value / 1000).toFixed(0) + thousand;
    return this.currencySymbol + ' ' + value;
  }

  private async showSuccessToast(msg: string) {
    const toast = await this.toastCtrl.create({
      message: msg, duration: 2500, color: 'success', icon: 'shield-checkmark-outline'
    });
    await toast.present();
  }

  private async showErrorToast(msg: string) {
    const toast = await this.toastCtrl.create({
      message: msg, duration: 2500, color: 'danger', icon: 'warning-outline'
    });
    await toast.present();
  }
}

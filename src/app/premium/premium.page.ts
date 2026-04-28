import { Component, OnInit } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';
import { Storage } from '@ionic/storage-angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-premium',
  templateUrl: './premium.page.html',
  styleUrls: ['./premium.page.scss'],
  standalone: false,
})
export class PremiumPage implements OnInit {

  isPremium: boolean = false;
  selectedPlan: 'monthly' | 'yearly' = 'yearly';

  plans = {
    monthly: { price: 'Rp 29.000', period: '/ bulan', saving: '' },
    yearly:  { price: 'Rp 249.000', period: '/ tahun', saving: 'Hemat 28%!' }
  };

  constructor(
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private storage: Storage,
    private router: Router
  ) {}

  async ngOnInit() {
    const store = await this.storage.create();
    this.isPremium = (await store.get('is_premium')) || false;
  }

  async confirmUpgrade() {
    if (this.isPremium) {
      const toast = await this.toastCtrl.create({
        message: '✨ Kamu sudah menjadi anggota Premium!',
        duration: 2500, position: 'top', color: 'warning',
        icon: 'diamond-outline'
      });
      await toast.present();
      return;
    }

    const planLabel = this.selectedPlan === 'monthly'
      ? 'Rp 29.000/bulan' : 'Rp 249.000/tahun';

    const alert = await this.alertCtrl.create({
      header: '🚀 Konfirmasi Upgrade',
      message: `Aktifkan WishlistKu PRO dengan harga ${planLabel}?`,
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Ya, Upgrade!',
          handler: async () => {
            const store = await this.storage.create();
            await store.set('is_premium', true);
            this.isPremium = true;
            const toast = await this.toastCtrl.create({
              message: '🎉 Selamat! Kamu kini anggota Premium!',
              duration: 3500, position: 'top', color: 'warning',
              icon: 'trophy-outline'
            });
            await toast.present();
          }
        }
      ]
    });
    await alert.present();
  }
}

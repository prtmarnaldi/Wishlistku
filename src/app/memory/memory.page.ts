import { Component, OnInit } from '@angular/core';
import { AlertController, ToastController, LoadingController } from '@ionic/angular';
import { Storage } from '@ionic/storage-angular';
import { WishlistService } from '../services/wishlist.service';

@Component({
  selector: 'app-memory',
  templateUrl: './memory.page.html',
  styleUrls: ['./memory.page.scss'],
  standalone: false,
})
export class MemoryPage implements OnInit {

  wishlistCount: number = 0;
  historyCount: number = 0;

  // Simulated storage usage (in MB)
  appDataMB: number = 0;
  cacheDataMB: number = 0;
  totalMB: number = 100;

  get appDataPct(): number { return (this.appDataMB / this.totalMB) * 100; }
  get cacheDataPct(): number { return (this.cacheDataMB / this.totalMB) * 100; }
  get freePct(): number { return 100 - this.appDataPct - this.cacheDataPct; }
  get freeMB(): number { return this.totalMB - this.appDataMB - this.cacheDataMB; }

  constructor(
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController,
    private storage: Storage,
    private wishlistService: WishlistService
  ) {}

  async ngOnInit() {
    this.wishlistService.items$.subscribe(items => {
      this.wishlistCount = items.length;
      this.historyCount = items.reduce((sum, item) => sum + (item.savingHistory?.length || 0), 0);
      // Simulate app data size based on content
      this.appDataMB = Math.max(5, Math.round(this.wishlistCount * 2.5 + this.historyCount * 0.5));
      this.cacheDataMB = Math.round(this.wishlistCount * 8); // image caches
    });
  }

  async clearCache() {
    const alert = await this.alertCtrl.create({
      header: '🗑️ Bersihkan Cache?',
      message: `Cache gambar (${this.cacheDataMB}MB) akan dihapus. Data wishlist dan profil kamu aman.`,
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Ya, Bersihkan',
          cssClass: 'danger-btn',
          handler: async () => {
            const loading = await this.loadingCtrl.create({
              message: 'Membersihkan cache...', duration: 1500, spinner: 'crescent'
            });
            await loading.present();
            await loading.onDidDismiss();
            // Simulate cache clear
            this.cacheDataMB = 0;
            const toast = await this.toastCtrl.create({
              message: `✅ Cache berhasil dibersihkan!`,
              duration: 2500, position: 'top', color: 'success',
              icon: 'checkmark-circle-outline'
            });
            await toast.present();
          }
        }
      ]
    });
    await alert.present();
  }

  async clearAllData() {
    const alert = await this.alertCtrl.create({
      header: '⚠️ Reset Semua Data?',
      message: 'Ini akan menghapus semua wishlist, riwayat, dan pengaturan. Tindakan ini tidak bisa dibatalkan!',
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Reset',
          cssClass: 'danger-btn',
          handler: async () => {
            const store = await this.storage.create();
            await store.clear();
            const toast = await this.toastCtrl.create({
              message: '🔄 Data direset. Silakan login ulang.',
              duration: 3000, position: 'top', color: 'danger'
            });
            await toast.present();
          }
        }
      ]
    });
    await alert.present();
  }
}

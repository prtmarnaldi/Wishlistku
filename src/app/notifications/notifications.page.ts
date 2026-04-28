import { Component, OnInit } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { ToastController } from '@ionic/angular';

interface NotifSettings {
  dailyReminder: boolean;
  weeklyReminder: boolean;
  achievementAlert: boolean;
  deadlineWarning: boolean;
}

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.page.html',
  styleUrls: ['./notifications.page.scss'],
  standalone: false,
})
export class NotificationsPage implements OnInit {

  private _storage: Storage | null = null;
  private NOTIF_KEY = 'notif_settings';

  settings: NotifSettings = {
    dailyReminder: true,
    weeklyReminder: true,
    achievementAlert: true,
    deadlineWarning: true
  };

  constructor(
    private storage: Storage,
    private toastCtrl: ToastController
  ) {}

  async ngOnInit() {
    const store = await this.storage.create();
    this._storage = store;

    const saved = await this._storage.get(this.NOTIF_KEY);
    if (saved) {
      this.settings = { ...this.settings, ...saved };
    }
  }

  async onToggleChange(key: keyof NotifSettings, event: any) {
    this.settings[key] = event.detail.checked;
    await this.saveSettings();

    const label = this.getLabel(key);
    const status = this.settings[key] ? 'diaktifkan' : 'dinonaktifkan';
    const toast = await this.toastCtrl.create({
      message: `${label} ${status}`,
      duration: 2000,
      position: 'bottom',
      color: this.settings[key] ? 'success' : 'medium',
      icon: this.settings[key] ? 'notifications-outline' : 'notifications-off-outline'
    });
    await toast.present();
  }

  private async saveSettings() {
    if (this._storage) {
      await this._storage.set(this.NOTIF_KEY, this.settings);
    }
  }

  private getLabel(key: keyof NotifSettings): string {
    const labels: Record<keyof NotifSettings, string> = {
      dailyReminder: 'Pengingat harian',
      weeklyReminder: 'Ringkasan mingguan',
      achievementAlert: 'Notifikasi pencapaian',
      deadlineWarning: 'Peringatan deadline'
    };
    return labels[key];
  }
}

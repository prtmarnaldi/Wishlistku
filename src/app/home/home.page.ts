import { Component, OnInit } from '@angular/core';
import { ModalController, AlertController, ToastController } from '@ionic/angular';
import { WishlistItem, WishlistService } from '../services/wishlist.service';
import { ItemModalComponent } from './item-modal/item-modal.component';
import { SaveModalComponent } from './save-modal/save-modal.component';
import { HistoryModalComponent } from './history-modal/history-modal.component';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Storage } from '@ionic/storage-angular';
import { LanguageService } from '../services/language.service';
import { Subscription } from 'rxjs';
import { OnDestroy } from '@angular/core';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit, OnDestroy {
  segment: 'active' | 'achieved' = 'active';
  items$!: Observable<WishlistItem[]>;
  totalSavings$!: Observable<number>;
  totalTarget$!: Observable<number>;
  userName: string = 'Dreamer';
  defaultMonthlyTarget: number | null = null;
  currentLang: string = 'id';
  private subs = new Subscription();

  get currencySymbol() {
    return this.wishlistService.currentCurrencySymbol;
  }

  t(key: string, params: any = {}): string {
    return this.languageService.translate(key, params);
  }

  constructor(
    private wishlistService: WishlistService,
    private modalCtrl: ModalController,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private storage: Storage,
    private languageService: LanguageService
  ) { }

  async ngOnInit() {
    this.currentLang = 'id';

    this.items$ = this.wishlistService.getItems();

    this.totalSavings$ = this.items$.pipe(
      map(items => items.reduce((acc, item) => acc + item.savedAmount, 0))
    );

    this.totalTarget$ = this.items$.pipe(
      map(items => items.reduce((acc, item) => acc + item.targetPrice, 0))
    );

    this.subs.add(
      this.wishlistService.addWishlistRequest$.subscribe(requested => {
        if (requested) {
          this.openItemModal();
          this.wishlistService.clearAddWishlistRequest();
        }
      })
    );

    await this.loadUserProfile();
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
  }

  // Refresh greeting + monthlyTarget setiap tab home ditampilkan
  async ionViewWillEnter() {
    await this.loadUserProfile();
  }

  private async loadUserProfile() {
    const store = await this.storage.create();
    const profileData = await store.get('user_profile');
    if (profileData?.name) {
      this.userName = profileData.name.split(' ')[0];
    }
    if (profileData?.defaultMonthlyTarget) {
      this.defaultMonthlyTarget = profileData.defaultMonthlyTarget;
    }
  }

  getFilteredItems(items: WishlistItem[] | null): WishlistItem[] {
    if (!items) return [];
    const filtered = items.filter(item => item.status === this.segment);

    // Sort: high priority first, then by progress descending
    const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
    return filtered.sort((a, b) => {
      const pA = priorityOrder[a.priority || 'medium'] ?? 1;
      const pB = priorityOrder[b.priority || 'medium'] ?? 1;
      if (pA !== pB) return pA - pB;
      return this.getPercentage(b) - this.getPercentage(a);
    });
  }

  getPercentage(item: WishlistItem): number {
    return Math.min(item.savedAmount / item.targetPrice, 1);
  }

  getEstimatedMonths(item: WishlistItem): string {
    // Gunakan monthlyTarget item, jika tidak ada pakai defaultMonthlyTarget profil
    const monthly = item.monthlyTarget || this.defaultMonthlyTarget || undefined;
    const months = this.wishlistService.getEstimatedMonths(item, monthly ?? undefined);
    if (months <= 0) return this.t('READY_TO_BUY');
    if (months === 999) return this.t('SET_SAVING_TARGET');
    return `~${months} ${this.t('MONTHS_LEFT')}`;
  }

  async openItemModal(item?: WishlistItem) {
    const modal = await this.modalCtrl.create({
      component: ItemModalComponent,
      componentProps: { item },
      breakpoints: [0, 0.9, 1],
      initialBreakpoint: 0.9
    });

    await modal.present();

    const { data, role } = await modal.onWillDismiss();

    if (role === 'confirm' && data) {
      if (item) {
        this.wishlistService.updateItem(item.id, data);
      } else {
        this.wishlistService.addItem(data);
      }
    }
  }

  async openSaveModal(item: WishlistItem) {
    const modal = await this.modalCtrl.create({
      component: SaveModalComponent,
      componentProps: { item },
      breakpoints: [0, 0.55, 0.8],
      initialBreakpoint: 0.55
    });

    await modal.present();

    const { data, role } = await modal.onWillDismiss();

    if (role === 'confirm' && data) {
      this.wishlistService.addSavings(item.id, data.amount, data.note);
      this.showMotivationToast(item);
    }
  }

  async openHistoryModal(item: WishlistItem) {
    const modal = await this.modalCtrl.create({
      component: HistoryModalComponent,
      componentProps: { item },
      breakpoints: [0, 0.7, 1],
      initialBreakpoint: 0.7
    });
    await modal.present();
  }

  async showMotivationToast(item: WishlistItem) {
    const percent = Math.floor(this.getPercentage(item) * 100);

    let message = this.t('MOTIVATION_KEEP_GOING', { pct: percent, name: item.name });
    let color = 'primary';
    let icon = 'rocket-outline';

    if (percent >= 100) {
      message = this.t('MOTIVATION_ACHIEVED', { name: item.name });
      color = 'success';
      icon = 'trophy-outline';
    } else if (percent >= 75) {
      message = this.t('MOTIVATION_ALMOST_THERE', { pct: percent, name: item.name });
      color = 'warning';
      icon = 'flame-outline';
    }

    const toast = await this.toastCtrl.create({
      message,
      duration: 3500,
      position: 'top',
      color,
      icon,
      cssClass: 'motivational-toast'
    });

    await toast.present();
  }

  async deleteItem(item: WishlistItem) {
    const alert = await this.alertCtrl.create({
      header: `🗑️ ${this.t('DELETE_ITEM_HEADER')}`,
      message: this.t('DELETE_ITEM_MSG', { name: item.name }),
      buttons: [
        { text: this.t('CANCEL'), role: 'cancel' },
        {
          text: this.t('DELETE'),
          role: 'destructive',
          handler: () => { this.wishlistService.deleteItem(item.id); }
        }
      ]
    });

    await alert.present();
  }

  getPriorityColor(priority?: string): string {
    switch (priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#94a3b8';
    }
  }

  getPriorityLabel(priority?: string): string {
    switch (priority) {
      case 'high': return `🔴 ${this.t('HIGH')}`;
      case 'medium': return `🟡 ${this.t('MEDIUM')}`;
      case 'low': return `🟢 ${this.t('LOW')}`;
      default: return '';
    }
  }

  getRemainingAmount(item: WishlistItem): number {
    return Math.max(item.targetPrice - item.savedAmount, 0);
  }

  getCategoryLabel(category: string): string {
    // Jika sudah berupa ID (dimulai dengan CAT_), langsung terjemahkan
    if (category.startsWith('CAT_')) {
      return this.t(category);
    }

    // Pemetaan untuk data lama (backward compatibility)
    const catMap: Record<string, string> = {
      'Handphone': 'CAT_HANDPHONE',
      'Laptop': 'CAT_LAPTOP',
      'Motor': 'CAT_MOTOR',
      'Mobil': 'CAT_MOBIL',
      'Fashion': 'CAT_FASHION',
      'Travel': 'CAT_LIBURAN',
      'Electronics': 'CAT_ELECTRONICS',
      'Gadget': 'CAT_GADGET',
      'Beauty': 'CAT_BEAUTY',
      'Home': 'CAT_HOME',
      'Other': 'CAT_OTHER'
    };
    return this.t(catMap[category] || 'CAT_OTHER');
  }
}

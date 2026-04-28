import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { take } from 'rxjs/operators';
import { Storage } from '@ionic/storage-angular';
import { AuthService } from './auth.service';

export interface SavingRecord {
  date: string;   // ISO string
  amount: number;
  note?: string;
}

export interface WishlistItem {
  id: string;
  name: string;
  targetPrice: number;
  savedAmount: number;
  imageUrl: string;
  category: string;
  targetDate: string;
  status: 'active' | 'achieved';
  monthlyTarget?: number;   // Target nabung per bulan (Rp)
  notes?: string;           // Catatan tambahan
  priority?: 'low' | 'medium' | 'high';
  savingHistory?: SavingRecord[];
}

export interface WishlistStats {
  totalItems: number;
  achievedItems: number;
  totalSaved: number;
  totalTarget: number;
  overallProgress: number;
  categoryBreakdown: { category: string; count: number; saved: number }[];
  monthlySavings: { month: string; amount: number }[];
}

@Injectable({
  providedIn: 'root'
})
export class WishlistService {

  private _storage: Storage | null = null;
  private STORAGE_KEY_PREFIX = 'wishlists_data_';
  public currentCurrencySymbol: string = 'Rp';

  private items: WishlistItem[] = [];

  private itemsSubject = new BehaviorSubject<WishlistItem[]>([]);
  public items$ = this.itemsSubject.asObservable();

  private addWishlistRequestSubject = new BehaviorSubject<boolean>(false);
  public addWishlistRequest$ = this.addWishlistRequestSubject.asObservable();

  constructor(
    private storage: Storage,
    private authService: AuthService
  ) {
    this.init();
  }

  async init() {
    const storage = await this.storage.create();
    this._storage = storage;

    // Listen to user changes to load user-specific data
    this.authService.getUser().subscribe(async user => {
      if (user) {
        await this.loadUserData(user.id);
      } else {
        this.items = [];
        this.updateSubject();
      }
    });

    // Selalu gunakan Rp
    this.currentCurrencySymbol = 'Rp';
  }

  private async loadUserData(userId: string) {
    if (!this._storage) return;
    
    const key = this.STORAGE_KEY_PREFIX + userId;
    const storedItems = await this._storage.get(key);
    
    if (storedItems) {
      this.items = storedItems;
    } else {
      // New user starts with empty list
      this.items = [];
      
      // If this is the tester account, add some sample data
      if (userId === 'tester_id') {
        this.items = [
          {
            id: 'sample-1',
            name: 'PlayStation 5',
            targetPrice: 8500000,
            savedAmount: 4500000,
            imageUrl: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?q=80&w=500',
            category: 'Elektronik',
            targetDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'active',
            priority: 'high',
            notes: 'Tabung dari bonus proyek',
            savingHistory: [
              { date: new Date().toISOString(), amount: 4500000, note: 'Saldo awal' }
            ]
          },
          {
            id: 'sample-2',
            name: 'Liburan ke Jepang',
            targetPrice: 25000000,
            savedAmount: 25000000,
            imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=500',
            category: 'Travel',
            targetDate: new Date().toISOString(),
            status: 'achieved',
            priority: 'medium',
            notes: 'Sudah tercapai!',
            savingHistory: [
              { date: new Date().toISOString(), amount: 25000000, note: 'Pelunasan' }
            ]
          }
        ];
      }
      
      await this._storage.set(key, this.items);
    }
    this.updateSubject();
  }

  private get currentStorageKey(): string {
    // This is a bit tricky since we don't have the user ID synchronously easily here
    // but we can manage it by always passing it or getting it from a property
    return ''; // We'll update the save method to handle this
  }

  private async saveToStorage() {
    if (this._storage) {
      this.authService.getUser().pipe(take(1)).subscribe(async user => {
        if (user) {
          const key = this.STORAGE_KEY_PREFIX + user.id;
          await this._storage?.set(key, this.items);
        }
      });
    }
  }

  updateCurrencySymbol(code: string) {
    this.currentCurrencySymbol = 'Rp';
  }

  getItems() {
    return this.itemsSubject.asObservable();
  }

  requestAddWishlist() {
    this.addWishlistRequestSubject.next(true);
  }

  clearAddWishlistRequest() {
    this.addWishlistRequestSubject.next(false);
  }

  async addItem(item: Omit<WishlistItem, 'id' | 'status'>) {
    const newItem: WishlistItem = {
      ...item,
      id: Date.now().toString(),
      status: item.savedAmount >= item.targetPrice ? 'achieved' : 'active',
      savingHistory: item.savedAmount > 0 ? [{
        date: new Date().toISOString(),
        amount: item.savedAmount,
        note: 'Tabungan awal'
      }] : []
    };
    this.items.push(newItem);
    this.updateSubject();
    await this.saveToStorage();
  }

  async updateItem(id: string, updatedData: Partial<WishlistItem>) {
    const index = this.items.findIndex(i => i.id === id);
    if (index > -1) {
      this.items[index] = { ...this.items[index], ...updatedData };
      if (this.items[index].savedAmount >= this.items[index].targetPrice) {
        this.items[index].status = 'achieved';
      }
      this.updateSubject();
      await this.saveToStorage();
    }
  }

  async deleteItem(id: string) {
    this.items = this.items.filter(i => i.id !== id);
    this.updateSubject();
    await this.saveToStorage();
  }

  async addSavings(id: string, amount: number, note?: string) {
    const item = this.items.find(i => i.id === id);
    if (item) {
      item.savedAmount += amount;
      if (item.savedAmount >= item.targetPrice) {
        item.status = 'achieved';
      }
      // Tambahkan ke riwayat
      if (!item.savingHistory) item.savingHistory = [];
      item.savingHistory.push({
        date: new Date().toISOString(),
        amount,
        note: note || ''
      });
      this.updateSubject();
      await this.saveToStorage();
    }
  }

  private updateSubject() {
    this.itemsSubject.next([...this.items]);
  }

  getEstimatedMonths(item: WishlistItem, savingPerMonth?: number): number {
    const remaining = item.targetPrice - item.savedAmount;
    if (remaining <= 0) return 0;
    const monthly = savingPerMonth || item.monthlyTarget || (item.targetPrice * 0.1);
    if (monthly <= 0) return 999;
    return Math.ceil(remaining / monthly);
  }

  getStats(): WishlistStats {
    const items = this.items;
    const totalSaved = items.reduce((a, i) => a + i.savedAmount, 0);
    const totalTarget = items.reduce((a, i) => a + i.targetPrice, 0);
    const achievedItems = items.filter(i => i.status === 'achieved').length;

    // Category breakdown
    const catMap: { [key: string]: { count: number; saved: number } } = {};
    items.forEach(item => {
      if (!catMap[item.category]) catMap[item.category] = { count: 0, saved: 0 };
      catMap[item.category].count++;
      catMap[item.category].saved += item.savedAmount;
    });
    const categoryBreakdown = Object.entries(catMap).map(([category, v]) => ({ category, ...v }));

    // Monthly savings (last 6 months across all items)
    const monthMap: { [key: string]: number } = {};
    items.forEach(item => {
      (item.savingHistory || []).forEach(record => {
        const d = new Date(record.date);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        monthMap[key] = (monthMap[key] || 0) + record.amount;
      });
    });

    const sortedMonths = Object.entries(monthMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, amount]) => ({ month, amount }));

    return {
      totalItems: items.length,
      achievedItems,
      totalSaved,
      totalTarget,
      overallProgress: totalTarget > 0 ? totalSaved / totalTarget : 0,
      categoryBreakdown,
      monthlySavings: sortedMonths
    };
  }
}

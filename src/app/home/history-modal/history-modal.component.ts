import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { WishlistItem, SavingRecord, WishlistService } from '../../services/wishlist.service';
import { LanguageService } from '../../services/language.service';

@Component({
  selector: 'app-history-modal',
  templateUrl: './history-modal.component.html',
  styleUrls: ['./history-modal.component.scss'],
  standalone: false
})
export class HistoryModalComponent implements OnInit {
  @Input() item!: WishlistItem;

  sortedHistory: SavingRecord[] = [];
  currentLang: string = 'id';

  constructor(
    private modalCtrl: ModalController,
    public languageService: LanguageService,
    private wishlistService: WishlistService
  ) {}

  get currencySymbol() {
    return this.wishlistService.currentCurrencySymbol;
  }

  t(key: string, params: any = {}): string {
    return this.languageService.translate(key, params);
  }
  ngOnInit() {
    // Sort history newest first
    this.sortedHistory = [...(this.item.savingHistory || [])].reverse();
    this.currentLang = 'id';
  }

  formatDate(isoString: string): string {
    const d = new Date(isoString);
    const day = String(d.getDate()).padStart(2, '0');
    const monthNames: Record<string, string[]> = {
      'id': ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'],
      'en': ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      'ja': ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
    };
    const months = monthNames[this.currentLang] || monthNames['id'];
    return `${day} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }

  formatTime(isoString: string): string {
    const d = new Date(isoString);
    const locale = this.currentLang === 'ja' ? 'ja-JP' : this.currentLang === 'en' ? 'en-US' : 'id-ID';
    return d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  }

  getCategoryLabel(category: string): string {
    const catMap: Record<string, string> = {
      'Handphone': 'CAT_HANDPHONE',
      'Laptop': 'CAT_LAPTOP',
      'Motor': 'CAT_MOTOR',
      'Mobil': 'CAT_MOBIL',
      'Fashion': 'CAT_FASHION',
      'Travel': 'CAT_TRAVEL',
      'Electronics': 'CAT_ELECTRONICS',
      'Beauty': 'CAT_BEAUTY',
      'Home': 'CAT_HOME',
      'Other': 'CAT_OTHER'
    };
    const key = catMap[category];
    return key ? this.t(key) : category;
  }

  close() {
    return this.modalCtrl.dismiss(null, 'cancel');
  }
}

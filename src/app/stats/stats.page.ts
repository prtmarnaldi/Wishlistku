import { Component, OnInit } from '@angular/core';
import { WishlistService, WishlistStats, WishlistItem } from '../services/wishlist.service';
import { LanguageService } from '../services/language.service';

@Component({
  selector: 'app-stats',
  templateUrl: './stats.page.html',
  styleUrls: ['./stats.page.scss'],
  standalone: false
})
export class StatsPage implements OnInit {

  stats: WishlistStats | null = null;
  items: WishlistItem[] = [];
  currentYear: number = new Date().getFullYear();
  currentLang: string = 'id';

  // Bar chart max value for scaling
  get maxMonthlyAmount(): number {
    if (!this.stats || !this.stats.monthlySavings.length) return 1;
    return Math.max(...this.stats.monthlySavings.map(m => m.amount));
  }

  constructor(
    private wishlistService: WishlistService,
    private languageService: LanguageService
  ) {}

  get currencySymbol() {
    return this.wishlistService.currentCurrencySymbol;
  }

  t(key: string): string {
    return this.languageService.translate(key);
  }

  ngOnInit() {
    this.currentLang = 'id';

    this.wishlistService.items$.subscribe(items => {
      this.items = items;
      this.stats = this.wishlistService.getStats();
    });
  }

  formatMonth(monthStr: string): string {
    const monthNames: Record<string, string[]> = {
      'id': ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'],
      'en': ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      'ja': ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
    };
    const months = monthNames[this.currentLang] || monthNames['id'];
    const parts = monthStr.split('-');
    const monthIndex = parseInt(parts[1], 10) - 1;
    return months[monthIndex];
  }

  formatCurrency(value: number): string {
    const million = this.t('MILLION_SUFFIX');
    const thousand = this.t('THOUSAND_SUFFIX');

    if (value >= 1000000) {
      return this.currencySymbol + ' ' + (value / 1000000).toFixed(1) + million;
    } else if (value >= 1000) {
      return this.currencySymbol + ' ' + (value / 1000).toFixed(0) + thousand;
    }
    return this.currencySymbol + ' ' + value;
  }

  getBarHeight(amount: number): number {
    if (this.maxMonthlyAmount === 0) return 0;
    return (amount / this.maxMonthlyAmount) * 100;
  }

  getCategoryColor(index: number): string {
    const colors = ['#7c3aed', '#db2777', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];
    return colors[index % colors.length];
  }

  getTopItems(): WishlistItem[] {
    return [...this.items]
      .filter(i => i.status === 'active')
      .sort((a, b) => {
        const pctA = a.savedAmount / a.targetPrice;
        const pctB = b.savedAmount / b.targetPrice;
        return pctB - pctA;
      })
      .slice(0, 3);
  }

  getPercentage(item: WishlistItem): number {
    return Math.min((item.savedAmount / item.targetPrice) * 100, 100);
  }

  getPriorityLabel(p?: string): string {
    switch (p) {
      case 'high': return this.t('PRIORITY_HIGH');
      case 'medium': return this.t('PRIORITY_MEDIUM');
      case 'low': return this.t('PRIORITY_LOW');
      default: return '-';
    }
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

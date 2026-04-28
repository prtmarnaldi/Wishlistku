import { Component } from '@angular/core';
import { WishlistService } from '../services/wishlist.service';
import { LanguageService } from '../services/language.service';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  standalone: false
})
export class TabsPage {
  constructor(
    private wishlistService: WishlistService,
    private languageService: LanguageService
  ) {}

  t(key: string): string {
    return this.languageService.translate(key);
  }

  openAddWishlistModal() {
    this.wishlistService.requestAddWishlist();
  }
}


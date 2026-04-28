import { NgModule } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HomePage } from './home.page';

import { HomePageRoutingModule } from './home-routing.module';
import { ItemModalComponent } from './item-modal/item-modal.component';
import { SaveModalComponent } from './save-modal/save-modal.component';
import { HistoryModalComponent } from './history-modal/history-modal.component';
import { ShortCurrencyPipe } from '../pipes/short-currency.pipe';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    HomePageRoutingModule
  ],
  declarations: [HomePage, ItemModalComponent, SaveModalComponent, HistoryModalComponent, ShortCurrencyPipe],
  providers: [CurrencyPipe]
})
export class HomePageModule {}


import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { WishlistItem } from '../../services/wishlist.service';
import { LanguageService } from '../../services/language.service';

@Component({
  selector: 'app-save-modal',
  templateUrl: './save-modal.component.html',
  styleUrls: ['./save-modal.component.scss'],
  standalone: false
})
export class SaveModalComponent implements OnInit {
  @Input() item?: WishlistItem;

  saveForm!: FormGroup;

  constructor(
    private modalCtrl: ModalController,
    private fb: FormBuilder,
    private languageService: LanguageService
  ) { }

  t(key: string, params: any = {}): string {
    return this.languageService.translate(key, params);
  }

  ngOnInit() {
    this.saveForm = this.fb.group({
      amount: [null, [Validators.required, Validators.min(1)]],
      note: ['']
    });
  }

  cancel() {
    return this.modalCtrl.dismiss(null, 'cancel');
  }

  confirm() {
    if (this.saveForm.valid) {
      return this.modalCtrl.dismiss({
        amount: this.saveForm.value.amount,
        note: this.saveForm.value.note || ''
      }, 'confirm');
    }
    return;
  }
}

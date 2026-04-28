import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { WishlistItem } from '../../services/wishlist.service';
import { LanguageService } from '../../services/language.service';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

@Component({
  selector: 'app-item-modal',
  templateUrl: './item-modal.component.html',
  styleUrls: ['./item-modal.component.scss'],
  standalone: false
})
export class ItemModalComponent implements OnInit {

  @Input() item: WishlistItem | null = null;
  itemForm!: FormGroup;
  selectedImagePreview: string | undefined;
  minDate: string = '';
  maxDate: string = '';

  get categories() {
    return [
      { id: 'CAT_HANDPHONE', label: this.t('CAT_HANDPHONE') },
      { id: 'CAT_LAPTOP', label: this.t('CAT_LAPTOP') },
      { id: 'CAT_MOTOR', label: this.t('CAT_MOTOR') },
      { id: 'CAT_MOBIL', label: this.t('CAT_MOBIL') },
      { id: 'CAT_FASHION', label: this.t('CAT_FASHION') },
      { id: 'CAT_GADGET', label: this.t('CAT_GADGET') },
      { id: 'CAT_LIBURAN', label: this.t('CAT_LIBURAN') },
      { id: 'CAT_ELECTRONICS', label: this.t('CAT_ELECTRONICS') },
      { id: 'CAT_BEAUTY', label: this.t('CAT_BEAUTY') },
      { id: 'CAT_HOME', label: this.t('CAT_HOME') },
      { id: 'CAT_OTHER', label: this.t('CAT_OTHER') }
    ];
  }

  get priorities() {
    return [
      { value: 'high', label: this.t('HIGH'), icon: '🔴' },
      { value: 'medium', label: this.t('MEDIUM'), icon: '🟡' },
      { value: 'low', label: this.t('LOW'), icon: '🟢' }
    ];
  }

  constructor(
    private modalCtrl: ModalController,
    private fb: FormBuilder,
    private languageService: LanguageService
  ) { }

  t(key: string, params: any = {}): string {
    return this.languageService.translate(key, params);
  }

  ngOnInit() {
    const jakartaTime = new Date(new Date().toLocaleString("en-US", {timeZone: "Asia/Jakarta"}));
    const year = jakartaTime.getFullYear();
    const month = String(jakartaTime.getMonth() + 1).padStart(2, '0');
    const day = String(jakartaTime.getDate()).padStart(2, '0');

    const localNow = `${year}-${month}-${day}T00:00:00+07:00`;
    this.minDate = `${year}-${month}-${day}`;
    this.maxDate = `${year + 50}-12-31`;

    this.selectedImagePreview = this.item?.imageUrl || '';

    this.itemForm = this.fb.group({
      name: [this.item?.name || '', Validators.required],
      targetPrice: [this.item?.targetPrice || null, [Validators.required, Validators.min(1)]],
      savedAmount: [this.item?.savedAmount || 0, [Validators.min(0)]],
      imageUrl: [this.item?.imageUrl || '', Validators.required],
      category: [this.item?.category || 'CAT_OTHER', Validators.required],
      targetDate: [this.item?.targetDate || localNow, Validators.required],
      monthlyTarget: [this.item?.monthlyTarget || null, [Validators.min(0)]],
      priority: [this.item?.priority || 'medium'],
      notes: [this.item?.notes || '']
    });
  }

  async takePicture() {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Photos
      });

      if (image && image.dataUrl) {
        this.selectedImagePreview = image.dataUrl;
        this.itemForm.patchValue({ imageUrl: image.dataUrl });
      }
    } catch (e) {
      console.log('User cancelled or error picking image', e);
    }
  }

  cancel() {
    return this.modalCtrl.dismiss(null, 'cancel');
  }

  confirm() {
    if (this.itemForm.valid) {
      return this.modalCtrl.dismiss(this.itemForm.value, 'confirm');
    }
    return;
  }
}

import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent, IonButton, IonInput, IonItem,
  IonText, IonSpinner, IonSelect, IonSelectOption, ToastController,
} from '@ionic/angular/standalone';
import { BizService } from '../../services/biz.service';

const CATEGORIES = ['African', 'Fast Food', 'Pizza', 'Chicken', 'Drinks', 'Bakery', 'Other'];

@Component({
  selector: 'app-biz-setup',
  templateUrl: './biz-setup.page.html',
  styleUrls: ['./biz-setup.page.scss'],
  imports: [
    ReactiveFormsModule,
    IonContent, IonButton, IonInput, IonItem,
    IonText, IonSpinner, IonSelect, IonSelectOption,
  ],
})
export class BizSetupPage {
  loading = false;
  categories = CATEGORIES;

  form = this.fb.nonNullable.group({
    name:        ['', [Validators.required, Validators.minLength(2)]],
    category:    ['', Validators.required],
    city:        ['', Validators.required],
    address:     [''],
    phone:       [''],
    description: [''],
  });

  constructor(
    private fb: FormBuilder,
    private bizService: BizService,
    private router: Router,
    private toastCtrl: ToastController,
  ) {}

  async create() {
    if (this.form.invalid || this.loading) return;
    this.loading = true;
    const v = this.form.getRawValue();
    try {
      await this.bizService.createBusiness({
        name: v.name, category: v.category, city: v.city,
        address: v.address, phone: v.phone, description: v.description,
      });
      this.router.navigateByUrl('/biz-dashboard', { replaceUrl: true });
    } catch {
      const t = await this.toastCtrl.create({
        message: 'Failed to create business. Please try again.',
        duration: 3000, color: 'danger', position: 'bottom',
      });
      t.present();
    } finally {
      this.loading = false;
    }
  }
}

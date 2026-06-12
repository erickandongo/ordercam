import { Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonContent, IonButton, IonInput, IonItem,
  IonText, IonSpinner, IonSelect, IonSelectOption, IonIcon, ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBackOutline } from 'ionicons/icons';
import { BizService } from '../../services/biz.service';

const CATEGORIES = ['African', 'Fast Food', 'Pizza', 'Chicken', 'Drinks', 'Bakery', 'Starter', 'Dessert', 'Other'];

@Component({
  selector: 'app-biz-meal-form',
  templateUrl: './biz-meal-form.page.html',
  styleUrls: ['./biz-meal-form.page.scss'],
  imports: [
    ReactiveFormsModule,
    IonContent, IonButton, IonInput, IonItem,
    IonText, IonSpinner, IonSelect, IonSelectOption, IonIcon,
  ],
})
export class BizMealFormPage implements OnInit {
  editId: string | null = null;
  loading = false;
  loadingData = false;
  categories = CATEGORIES;

  form = this.fb.nonNullable.group({
    name:        ['', [Validators.required, Validators.minLength(2)]],
    description: [''],
    price:       [0, [Validators.required, Validators.min(1)]],
    category:    ['', Validators.required],
    currency:    ['XAF'],
  });

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private bizService: BizService,
    private toastCtrl: ToastController,
  ) {
    addIcons({ arrowBackOutline });
  }

  async ngOnInit() {
    this.editId = this.route.snapshot.queryParamMap.get('id');
    if (this.editId) {
      this.loadingData = true;
      try {
        const business = await this.bizService.getMyBusiness();
        const meals = await this.bizService.getMeals(business._id);
        const existing = meals.find(m => m._id === this.editId);
        if (existing) {
          this.form.patchValue({
            name: existing.name,
            description: existing.description ?? '',
            price: existing.price,
            category: existing.category,
            currency: existing.currency,
          });
        }
      } catch {
        // ignore, form stays empty
      } finally {
        this.loadingData = false;
      }
    }
  }

  get isEdit() { return !!this.editId; }

  async save() {
    if (this.form.invalid || this.loading) return;
    this.loading = true;
    const v = this.form.getRawValue();
    try {
      if (this.editId) {
        await this.bizService.updateMeal(this.editId, v);
      } else {
        await this.bizService.createMeal(v);
      }
      const t = await this.toastCtrl.create({
        message: this.editId ? 'Meal updated.' : 'Meal added.',
        duration: 2000, color: 'success', position: 'bottom',
      });
      t.present();
      this.router.navigate(['/biz-menu']);
    } catch {
      const t = await this.toastCtrl.create({
        message: 'Failed to save meal. Please try again.',
        duration: 3000, color: 'danger', position: 'bottom',
      });
      t.present();
    } finally {
      this.loading = false;
    }
  }

  goBack() { this.router.navigate(['/biz-menu']); }
}

import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonContent, IonSpinner, IonText, IonButton, IonIcon,
  AlertController, ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, arrowBackOutline, createOutline, trashOutline, toggleOutline } from 'ionicons/icons';
import { BizService } from '../../services/biz.service';
import { Meal } from '../../services/meal.service';
import { Business } from '../../services/business.service';

@Component({
  selector: 'app-biz-menu',
  templateUrl: './biz-menu.page.html',
  styleUrls: ['./biz-menu.page.scss'],
  imports: [IonContent, IonSpinner, IonText, IonButton, IonIcon],
})
export class BizMenuPage implements OnInit {
  meals: Meal[] = [];
  business: Business | null = null;
  loading = true;
  error = false;

  constructor(
    private bizService: BizService,
    private router: Router,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
  ) {
    addIcons({ addOutline, arrowBackOutline, createOutline, trashOutline, toggleOutline });
  }

  async ngOnInit() {
    await this.load();
  }

  async load() {
    this.loading = true;
    this.error = false;
    try {
      this.business = await this.bizService.getMyBusiness();
      this.meals = await this.bizService.getMeals(this.business._id);
    } catch {
      this.error = true;
    } finally {
      this.loading = false;
    }
  }

  goBack() { this.router.navigate(['/biz-dashboard']); }
  addMeal() { this.router.navigate(['/biz-meal-form']); }
  editMeal(id: string) { this.router.navigate(['/biz-meal-form'], { queryParams: { id } }); }

  async toggleAvailable(meal: Meal) {
    try {
      const updated = await this.bizService.updateMeal(meal._id, { isAvailable: !meal.isAvailable });
      const idx = this.meals.findIndex(m => m._id === meal._id);
      if (idx >= 0) this.meals[idx] = updated;
    } catch {
      const t = await this.toastCtrl.create({ message: 'Failed to update meal.', duration: 2000, color: 'danger', position: 'bottom' });
      t.present();
    }
  }

  async confirmDelete(meal: Meal) {
    const alert = await this.alertCtrl.create({
      header: 'Delete meal',
      message: `Are you sure you want to delete "${meal.name}"?`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => this.deleteMeal(meal._id),
        },
      ],
    });
    await alert.present();
  }

  private async deleteMeal(id: string) {
    try {
      await this.bizService.deleteMeal(id);
      this.meals = this.meals.filter(m => m._id !== id);
      const t = await this.toastCtrl.create({ message: 'Meal deleted.', duration: 2000, color: 'success', position: 'bottom' });
      t.present();
    } catch {
      const t = await this.toastCtrl.create({ message: 'Failed to delete meal.', duration: 2000, color: 'danger', position: 'bottom' });
      t.present();
    }
  }
}

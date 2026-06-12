import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonContent, IonSpinner, IonText, IonButton, IonIcon,
  ToastController, AlertController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBackOutline, cartOutline, addOutline, removeOutline } from 'ionicons/icons';
import { MealService, Meal } from '../../services/meal.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-meal-detail',
  templateUrl: './meal-detail.page.html',
  styleUrls: ['./meal-detail.page.scss'],
  imports: [IonContent, IonSpinner, IonText, IonButton, IonIcon],
})
export class MealDetailPage implements OnInit {
  meal: Meal | null = null;
  loading = true;
  error = false;
  quantity = 1;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private mealService: MealService,
    private cart: CartService,
    private toastCtrl: ToastController,
    private alertCtrl: AlertController,
  ) {
    addIcons({ arrowBackOutline, cartOutline, addOutline, removeOutline });
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.mealService.getById(id).subscribe({
      next: meal => { this.meal = meal; this.loading = false; },
      error: () => { this.error = true; this.loading = false; },
    });
  }

  goBack() { history.back(); }

  adjustQty(delta: number) {
    this.quantity = Math.max(1, this.quantity + delta);
  }

  async addToCart() {
    if (!this.meal) return;

    const business = this.meal.business as { _id: string; name: string; city: string };
    const businessId = business._id;
    const businessName = business.name;

    for (let i = 0; i < this.quantity; i++) {
      const result = this.cart.addItem(this.meal, businessId, businessName);

      if (result === 'different_business') {
        const alert = await this.alertCtrl.create({
          header: 'Different restaurant',
          message: `Your cart has items from "${this.cart.snapshot?.businessName}". Clear cart and start a new order from ${businessName}?`,
          buttons: [
            { text: 'Cancel', role: 'cancel' },
            {
              text: 'Clear & Add',
              handler: () => {
                this.cart.clearAndAdd(this.meal!, businessId, businessName);
                this.showToast(`${this.meal!.name} added to cart`);
                this.router.navigateByUrl('/cart');
              },
            },
          ],
        });
        await alert.present();
        return;
      }
    }

    this.showToast(`${this.meal.name} added to cart`);
    this.router.navigateByUrl('/cart');
  }

  private async showToast(message: string) {
    const t = await this.toastCtrl.create({
      message, duration: 2000, position: 'bottom', color: 'success',
    });
    t.present();
  }

  get total(): number {
    return (this.meal?.price ?? 0) * this.quantity;
  }

  get businessName(): string {
    const b = this.meal?.business;
    return typeof b === 'object' ? b.name : '';
  }
}

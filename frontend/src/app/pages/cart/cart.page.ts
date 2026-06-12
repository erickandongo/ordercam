import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonContent, IonButton, IonIcon, IonText, IonItem,
  IonInput, IonTextarea, IonSpinner, ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBackOutline, trashOutline, addOutline, removeOutline, cartOutline } from 'ionicons/icons';
import { CartService, CartItem } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss'],
  imports: [
    ReactiveFormsModule,
    IonContent, IonButton, IonIcon, IonText, IonItem,
    IonInput, IonTextarea, IonSpinner,
  ],
})
export class CartPage implements OnInit {
  items: CartItem[] = [];
  businessName = '';
  loading = false;

  form = this.fb.nonNullable.group({
    deliveryAddress: ['', Validators.required],
    note: [''],
  });

  constructor(
    private fb: FormBuilder,
    public cart: CartService,
    private orderService: OrderService,
    private router: Router,
    private toastCtrl: ToastController,
  ) {
    addIcons({ arrowBackOutline, trashOutline, addOutline, removeOutline, cartOutline });
  }

  ngOnInit() {
    const snapshot = this.cart.snapshot;
    this.items = snapshot?.items ?? [];
    this.businessName = snapshot?.businessName ?? '';
  }

  updateQty(mealId: string, delta: number) {
    const item = this.items.find(i => i.meal._id === mealId);
    if (!item) return;
    const newQty = item.quantity + delta;
    this.cart.updateQuantity(mealId, newQty);
    this.items = this.cart.snapshot?.items ?? [];
  }

  remove(mealId: string) {
    this.cart.removeItem(mealId);
    this.items = this.cart.snapshot?.items ?? [];
  }

  get total(): number {
    return this.cart.total;
  }

  async placeOrder() {
    if (this.form.invalid || this.loading || this.items.length === 0) return;
    this.loading = true;

    try {
      const snap = this.cart.snapshot!;
      const order = await this.orderService.create({
        businessId: snap.businessId,
        items: snap.items.map(i => ({ mealId: i.meal._id, quantity: i.quantity })),
        deliveryAddress: this.form.controls.deliveryAddress.value,
        note: this.form.controls.note.value,
      });
      this.cart.clear();
      this.router.navigate(['/order', order._id, 'tracking'], { replaceUrl: true });
    } catch (err: any) {
      const msg = err.status === 401
        ? 'Please log out and log back in, then try again.'
        : 'Failed to place order. Please try again.';
      const t = await this.toastCtrl.create({ message: msg, duration: 3500, color: 'danger', position: 'bottom' });
      t.present();
    } finally {
      this.loading = false;
    }
  }

  goBack() { history.back(); }
}

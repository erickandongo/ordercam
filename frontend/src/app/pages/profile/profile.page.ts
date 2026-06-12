import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonContent, IonButton, IonInput, IonItem,
  IonText, IonSpinner, IonIcon, ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBackOutline, logOutOutline, createOutline, checkmarkOutline } from 'ionicons/icons';
import { AuthService, BackendUser } from '../../services/auth.service';
import { OrderService, Order } from '../../services/order.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  imports: [ReactiveFormsModule, IonContent, IonButton, IonInput, IonItem, IonText, IonSpinner, IonIcon],
})
export class ProfilePage implements OnInit {
  user: BackendUser | null = null;
  orders: Order[] = [];
  loadingOrders = true;
  editing = false;
  saving = false;

  form = this.fb.nonNullable.group({
    firstName:   ['', Validators.required],
    lastName:    ['', Validators.required],
    phoneNumber: [''],
  });

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private orderService: OrderService,
    private router: Router,
    private toastCtrl: ToastController,
  ) {
    addIcons({ arrowBackOutline, logOutOutline, createOutline, checkmarkOutline });
  }

  async ngOnInit() {
    this.user = this.auth.backendUser$.value ?? null;
    if (this.user) {
      this.form.patchValue({
        firstName: this.user.firstName,
        lastName:  this.user.lastName,
        phoneNumber: this.user.phoneNumber,
      });
    }
    try {
      this.orders = (await this.orderService.getMyOrders()).slice(0, 5);
    } catch { /* ignore */ }
    this.loadingOrders = false;
  }

  async saveProfile() {
    if (this.form.invalid || this.saving) return;
    this.saving = true;
    try {
      await this.auth.updateMe(this.form.getRawValue());
      this.user = this.auth.backendUser$.value ?? null;
      this.editing = false;
      const t = await this.toastCtrl.create({ message: 'Profile updated.', duration: 2000, color: 'success', position: 'bottom' });
      t.present();
    } catch {
      const t = await this.toastCtrl.create({ message: 'Failed to update profile.', duration: 2000, color: 'danger', position: 'bottom' });
      t.present();
    } finally { this.saving = false; }
  }

  async logout() {
    await this.auth.logout();
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  goBack() { this.router.navigate(['/home']); }

  orderStatusColor(status: string): string {
    const map: Record<string, string> = {
      pending: '#F5A623', confirmed: '#2196F3', preparing: '#9C27B0',
      ready: '#4CAF50', delivered: '#888', cancelled: '#E53935',
    };
    return map[status] ?? '#888';
  }
}

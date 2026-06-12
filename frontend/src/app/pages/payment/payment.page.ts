import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonContent, IonButton, IonInput, IonItem,
  IonText, IonSpinner, IonIcon, ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBackOutline, checkmarkCircleOutline, timeOutline } from 'ionicons/icons';
import { OrderService, Order } from '../../services/order.service';
import { PaymentService, Payment } from '../../services/payment.service';

@Component({
  selector: 'app-payment',
  templateUrl: './payment.page.html',
  styleUrls: ['./payment.page.scss'],
  imports: [
    ReactiveFormsModule,
    IonContent, IonButton, IonInput, IonItem,
    IonText, IonSpinner, IonIcon,
  ],
})
export class PaymentPage implements OnInit {
  order: Order | null = null;
  payment: Payment | null = null;
  loading = true;
  submitting = false;
  selectedMethod: 'mtn_momo' | 'orange_money' = 'mtn_momo';

  form = this.fb.nonNullable.group({
    phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9]{8,15}$/)]],
  });

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private orderService: OrderService,
    private paymentService: PaymentService,
    private toastCtrl: ToastController,
  ) {
    addIcons({ arrowBackOutline, checkmarkCircleOutline, timeOutline });
  }

  async ngOnInit() {
    const orderId = this.route.snapshot.paramMap.get('id')!;
    try {
      const [order, payment] = await Promise.all([
        this.orderService.getById(orderId),
        this.paymentService.getByOrderId(orderId),
      ]);
      this.order = order;
      this.payment = payment;
    } catch {
      // order fetch failure — go back
    } finally {
      this.loading = false;
    }
  }

  get businessName(): string {
    const b = this.order?.business;
    return typeof b === 'object' ? b.name : '';
  }

  async pay() {
    if (this.form.invalid || this.submitting || !this.order) return;
    this.submitting = true;
    try {
      this.payment = await this.paymentService.initiate(
        this.order._id,
        this.selectedMethod,
        this.form.controls.phone.value,
      );
    } catch (err: any) {
      const t = await this.toastCtrl.create({
        message: 'Payment initiation failed. Please try again.',
        duration: 3000, color: 'danger', position: 'bottom',
      });
      t.present();
    } finally {
      this.submitting = false;
    }
  }

  goHome() {
    this.router.navigateByUrl('/home', { replaceUrl: true });
  }

  goBack() { history.back(); }
}

import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonContent, IonSpinner, IonText, IonButton, IonIcon,
  IonRefresher, IonRefresherContent, ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBackOutline, checkmarkOutline } from 'ionicons/icons';
import { BizService } from '../../services/biz.service';
import { Payment } from '../../services/payment.service';

@Component({
  selector: 'app-biz-payments',
  templateUrl: './biz-payments.page.html',
  styleUrls: ['./biz-payments.page.scss'],
  imports: [IonContent, IonSpinner, IonText, IonButton, IonIcon, IonRefresher, IonRefresherContent],
})
export class BizPaymentsPage implements OnInit {
  payments: Payment[] = [];
  loading = true;
  error = false;
  confirming: string | null = null;

  constructor(
    private bizService: BizService,
    private router: Router,
    private toastCtrl: ToastController,
  ) {
    addIcons({ arrowBackOutline, checkmarkOutline });
  }

  ngOnInit() { this.load(); }

  async load(event?: any) {
    this.loading = !event;
    this.error = false;
    try {
      this.payments = await this.bizService.getBusinessPayments();
    } catch {
      this.error = true;
    } finally {
      this.loading = false;
      event?.target?.complete();
    }
  }

  async confirm(payment: Payment) {
    if (this.confirming) return;
    this.confirming = payment._id;
    try {
      const updated = await this.bizService.confirmPayment(payment._id);
      const idx = this.payments.findIndex(p => p._id === payment._id);
      if (idx >= 0) this.payments[idx] = updated;
      const t = await this.toastCtrl.create({ message: 'Payment confirmed.', duration: 2000, color: 'success', position: 'bottom' });
      t.present();
    } catch {
      const t = await this.toastCtrl.create({ message: 'Failed to confirm payment.', duration: 2000, color: 'danger', position: 'bottom' });
      t.present();
    } finally {
      this.confirming = null;
    }
  }

  customerName(p: Payment): string {
    const c = p.customer as any;
    return typeof c === 'object' ? `${c.firstName} ${c.lastName}`.trim() : 'Customer';
  }

  methodLabel(method: string): string {
    return method === 'mtn_momo' ? 'MTN MoMo' : 'Orange Money';
  }

  goBack() { this.router.navigate(['/biz-dashboard']); }
}

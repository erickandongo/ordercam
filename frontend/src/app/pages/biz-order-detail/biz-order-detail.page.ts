import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonContent, IonSpinner, IonText, IonButton, IonIcon, ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBackOutline, checkmarkOutline, closeOutline } from 'ionicons/icons';
import { BizService } from '../../services/biz.service';
import { Order } from '../../services/order.service';

interface StatusAction { label: string; next: string; color: string; }

@Component({
  selector: 'app-biz-order-detail',
  templateUrl: './biz-order-detail.page.html',
  styleUrls: ['./biz-order-detail.page.scss'],
  imports: [IonContent, IonSpinner, IonText, IonButton, IonIcon],
})
export class BizOrderDetailPage implements OnInit {
  order: Order | null = null;
  loading = true;
  error = false;
  updating = false;

  readonly STATUS_LABELS: Record<string, string> = {
    pending: 'Pending', confirmed: 'Confirmed', preparing: 'Preparing',
    ready: 'Ready for pickup', delivered: 'Delivered', cancelled: 'Cancelled',
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private bizService: BizService,
    private toastCtrl: ToastController,
  ) {
    addIcons({ arrowBackOutline, checkmarkOutline, closeOutline });
  }

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    try {
      this.order = await this.bizService.getOrder(id);
    } catch {
      this.error = true;
    } finally {
      this.loading = false;
    }
  }

  get nextAction(): StatusAction | null {
    if (!this.order) return null;
    const map: Record<string, StatusAction> = {
      pending:   { label: 'Accept Order',   next: 'confirmed', color: '#4CAF50' },
      confirmed: { label: 'Start Preparing', next: 'preparing', color: '#9C27B0' },
      preparing: { label: 'Mark as Ready',   next: 'ready',    color: '#2196F3' },
      ready:     { label: 'Mark Delivered',  next: 'delivered', color: '#4CAF50' },
    };
    return map[this.order.status] ?? null;
  }

  get canReject(): boolean {
    return !!this.order && ['pending', 'confirmed'].includes(this.order.status);
  }

  async advance() {
    if (!this.nextAction || !this.order || this.updating) return;
    this.updating = true;
    try {
      this.order = await this.bizService.updateOrderStatus(this.order._id, this.nextAction.next);
      const t = await this.toastCtrl.create({ message: 'Order status updated.', duration: 2000, color: 'success', position: 'bottom' });
      t.present();
    } catch {
      const t = await this.toastCtrl.create({ message: 'Failed to update status.', duration: 2000, color: 'danger', position: 'bottom' });
      t.present();
    } finally {
      this.updating = false;
    }
  }

  async reject() {
    if (!this.order || this.updating) return;
    this.updating = true;
    try {
      this.order = await this.bizService.updateOrderStatus(this.order._id, 'cancelled');
      const t = await this.toastCtrl.create({ message: 'Order rejected.', duration: 2000, color: 'warning', position: 'bottom' });
      t.present();
    } catch {
      const t = await this.toastCtrl.create({ message: 'Failed to reject order.', duration: 2000, color: 'danger', position: 'bottom' });
      t.present();
    } finally {
      this.updating = false;
    }
  }

  customerName(): string {
    const c = this.order?.customer as any;
    return typeof c === 'object' ? `${c.firstName} ${c.lastName}`.trim() : 'Customer';
  }

  customerPhone(): string {
    const c = this.order?.customer as any;
    return typeof c === 'object' ? c.phoneNumber ?? '' : '';
  }

  goBack() { this.router.navigate(['/biz-orders']); }
}

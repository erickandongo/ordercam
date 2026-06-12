import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonContent, IonSpinner, IonText, IonButton, IonRefresher, IonRefresherContent, IonIcon,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBackOutline } from 'ionicons/icons';
import { BizService } from '../../services/biz.service';
import { Order } from '../../services/order.service';

@Component({
  selector: 'app-biz-orders',
  templateUrl: './biz-orders.page.html',
  styleUrls: ['./biz-orders.page.scss'],
  imports: [IonContent, IonSpinner, IonText, IonButton, IonRefresher, IonRefresherContent, IonIcon],
})
export class BizOrdersPage implements OnInit {
  orders: Order[] = [];
  loading = true;
  error = false;

  constructor(
    private bizService: BizService,
    private router: Router,
  ) {
    addIcons({ arrowBackOutline });
  }

  ngOnInit() { this.load(); }

  async load(event?: any) {
    this.loading = !event;
    this.error = false;
    try {
      this.orders = await this.bizService.getBusinessOrders();
    } catch {
      this.error = true;
    } finally {
      this.loading = false;
      event?.target?.complete();
    }
  }

  goBack() { this.router.navigate(['/biz-dashboard']); }
  goToOrder(id: string) { this.router.navigate(['/biz-order', id]); }

  statusColor(status: string): string {
    const map: Record<string, string> = {
      pending: '#F5A623', confirmed: '#2196F3', preparing: '#9C27B0',
      ready: '#4CAF50', delivered: '#888', cancelled: '#E53935',
    };
    return map[status] ?? '#888';
  }

  customerName(order: Order): string {
    const c = order.customer as any;
    return typeof c === 'object' ? `${c.firstName} ${c.lastName}`.trim() : 'Customer';
  }

  itemSummary(order: Order): string {
    return order.items.map(i => `${i.name} ×${i.quantity}`).join(', ');
  }

  timeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'Just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  }
}

import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent, IonSpinner, IonText, IonButton, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { homeOutline, checkmarkCircleOutline, closeCircleOutline, cardOutline, starOutline } from 'ionicons/icons';
import { OrderService, Order } from '../../services/order.service';

interface StatusStep {
  key: string;
  label: string;
}

const STEPS: StatusStep[] = [
  { key: 'pending',   label: 'Order placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'ready',     label: 'Ready' },
  { key: 'delivered', label: 'Delivered' },
];

@Component({
  selector: 'app-order-tracking',
  templateUrl: './order-tracking.page.html',
  styleUrls: ['./order-tracking.page.scss'],
  imports: [IonContent, IonSpinner, IonText, IonButton, IonIcon],
})
export class OrderTrackingPage implements OnInit {
  order: Order | null = null;
  loading = true;
  error = false;
  steps = STEPS;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private orderService: OrderService,
  ) {
    addIcons({ homeOutline, checkmarkCircleOutline, closeCircleOutline, cardOutline, starOutline });
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.orderService.getById(id).then(order => {
      this.order = order;
      this.loading = false;
    }).catch(() => {
      this.error = true;
      this.loading = false;
    });
  }

  get isCancelled(): boolean {
    return this.order?.status === 'cancelled';
  }

  get currentStepIndex(): number {
    return STEPS.findIndex(s => s.key === this.order?.status);
  }

  stepState(index: number): 'done' | 'active' | 'pending' {
    if (index < this.currentStepIndex) return 'done';
    if (index === this.currentStepIndex) return 'active';
    return 'pending';
  }

  get businessName(): string {
    const b = this.order?.business;
    return typeof b === 'object' ? b.name : '';
  }

  goToPayment() {
    this.router.navigate(['/order', this.order!._id, 'payment']);
  }

  goToReview() {
    this.router.navigate(['/review-form'], { queryParams: { orderId: this.order!._id } });
  }

  goHome() {
    this.router.navigateByUrl('/home', { replaceUrl: true });
  }
}

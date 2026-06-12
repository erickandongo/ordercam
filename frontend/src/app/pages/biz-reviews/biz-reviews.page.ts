import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonContent, IonSpinner, IonText, IonButton, IonIcon,
  IonRefresher, IonRefresherContent, AlertController, ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBackOutline, trashOutline } from 'ionicons/icons';
import { ReviewService, Review } from '../../services/review.service';
import { BizService } from '../../services/biz.service';

@Component({
  selector: 'app-biz-reviews',
  templateUrl: './biz-reviews.page.html',
  styleUrls: ['./biz-reviews.page.scss'],
  imports: [IonContent, IonSpinner, IonText, IonButton, IonIcon, IonRefresher, IonRefresherContent],
})
export class BizReviewsPage implements OnInit {
  reviews: Review[] = [];
  loading = true;
  businessId = '';

  constructor(
    private router: Router,
    private reviewService: ReviewService,
    private bizService: BizService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
  ) {
    addIcons({ arrowBackOutline, trashOutline });
  }

  async ngOnInit() {
    await this.load();
  }

  async load(event?: any) {
    try {
      if (!this.businessId) {
        const biz = await this.bizService.getMyBusiness();
        this.businessId = biz._id;
      }
      this.reviews = await this.reviewService.getByBusiness(this.businessId);
    } catch { /**/ }
    this.loading = false;
    event?.target?.complete();
  }

  async confirmDelete(r: Review) {
    const alert = await this.alertCtrl.create({
      header: 'Delete review?',
      message: 'This will remove the review permanently.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete', role: 'destructive',
          handler: async () => {
            try {
              await this.reviewService.delete(r._id);
              this.reviews = this.reviews.filter(x => x._id !== r._id);
            } catch {
              const t = await this.toastCtrl.create({ message: 'Failed to delete.', duration: 2000, color: 'danger', position: 'bottom' });
              t.present();
            }
          },
        },
      ],
    });
    await alert.present();
  }

  customerName(r: Review): string {
    return typeof r.customer === 'object' ? r.customer.firstName : 'Customer';
  }

  averageRating(): number {
    if (!this.reviews.length) return 0;
    return this.reviews.reduce((s, r) => s + r.rating, 0) / this.reviews.length;
  }

  goBack() { this.router.navigate(['/biz-dashboard']); }
}

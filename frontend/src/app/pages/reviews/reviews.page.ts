import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SlicePipe } from '@angular/common';
import { IonContent, IonSpinner, IonButton, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBackOutline, starOutline, star } from 'ionicons/icons';
import { ReviewService, Review } from '../../services/review.service';

@Component({
  selector: 'app-reviews',
  templateUrl: './reviews.page.html',
  styleUrls: ['./reviews.page.scss'],
  imports: [SlicePipe, IonContent, IonSpinner, IonButton, IonIcon],
})
export class ReviewsPage implements OnInit {
  reviews: Review[] = [];
  loading = true;
  businessId = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private reviewService: ReviewService,
  ) {
    addIcons({ arrowBackOutline, starOutline, star });
  }

  async ngOnInit() {
    this.businessId = this.route.snapshot.paramMap.get('businessId') ?? '';
    try {
      this.reviews = await this.reviewService.getByBusiness(this.businessId);
    } catch { /**/ }
    this.loading = false;
  }

  stars(rating: number): number[] {
    return Array.from({ length: 5 }, (_, i) => i + 1);
  }

  customerName(r: Review): string {
    return typeof r.customer === 'object' ? r.customer.firstName : 'Customer';
  }

  goBack() { history.back(); }
}

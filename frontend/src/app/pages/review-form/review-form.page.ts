import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonContent, IonButton, IonTextarea, IonItem, IonSpinner, IonIcon, ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBackOutline, star, starOutline } from 'ionicons/icons';
import { ReviewService } from '../../services/review.service';

@Component({
  selector: 'app-review-form',
  templateUrl: './review-form.page.html',
  styleUrls: ['./review-form.page.scss'],
  imports: [ReactiveFormsModule, IonContent, IonButton, IonTextarea, IonItem, IonSpinner, IonIcon],
})
export class ReviewFormPage implements OnInit {
  orderId = '';
  selectedRating = 0;
  saving = false;
  stars = [1, 2, 3, 4, 5];

  form = this.fb.nonNullable.group({
    comment: ['', Validators.maxLength(500)],
  });

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private reviewService: ReviewService,
    private toastCtrl: ToastController,
  ) {
    addIcons({ arrowBackOutline, star, starOutline });
  }

  ngOnInit() {
    this.orderId = this.route.snapshot.queryParamMap.get('orderId') ?? '';
  }

  setRating(n: number) { this.selectedRating = n; }

  async submit() {
    if (!this.selectedRating || this.saving) return;
    this.saving = true;
    try {
      await this.reviewService.create(this.orderId, this.selectedRating, this.form.value.comment ?? '');
      const t = await this.toastCtrl.create({ message: 'Review submitted! Thank you.', duration: 2000, color: 'success', position: 'bottom' });
      t.present();
      this.router.navigate(['/order', this.orderId, 'tracking'], { replaceUrl: true });
    } catch (e: any) {
      const msg = e?.error?.message ?? 'Failed to submit review.';
      const t = await this.toastCtrl.create({ message: msg, duration: 3000, color: 'danger', position: 'bottom' });
      t.present();
    } finally {
      this.saving = false;
    }
  }

  goBack() { history.back(); }
}

import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonContent, IonSpinner, IonText, IonButton, IonIcon, IonToggle, ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  restaurantOutline, listOutline, logOutOutline,
  chevronForwardOutline, storefrontOutline, cardOutline,
  starOutline, barChartOutline, languageOutline,
} from 'ionicons/icons';
import { BizService } from '../../services/biz.service';
import { AuthService } from '../../services/auth.service';
import { LangService } from '../../services/lang.service';
import { Business } from '../../services/business.service';

@Component({
  selector: 'app-biz-dashboard',
  templateUrl: './biz-dashboard.page.html',
  styleUrls: ['./biz-dashboard.page.scss'],
  imports: [IonContent, IonSpinner, IonText, IonButton, IonIcon, IonToggle],
})
export class BizDashboardPage implements OnInit {
  business: Business | null = null;
  loading = true;
  error = false;
  toggling = false;

  constructor(
    private bizService: BizService,
    private auth: AuthService,
    public lang: LangService,
    private router: Router,
    private toastCtrl: ToastController,
  ) {
    addIcons({ restaurantOutline, listOutline, logOutOutline, chevronForwardOutline, storefrontOutline, cardOutline, starOutline, barChartOutline, languageOutline });
  }

  ngOnInit() {
    this.load();
  }

  async load() {
    this.loading = true;
    this.error = false;
    try {
      this.business = await this.bizService.getMyBusiness();
    } catch {
      this.error = true;
    } finally {
      this.loading = false;
    }
  }

  async toggleOpen(event: any) {
    if (!this.business || this.toggling) return;
    this.toggling = true;
    try {
      this.business = await this.bizService.toggleOpen(this.business._id, event.detail.checked);
    } catch {
      const t = await this.toastCtrl.create({ message: 'Failed to update status.', duration: 2000, color: 'danger', position: 'bottom' });
      t.present();
    } finally {
      this.toggling = false;
    }
  }

  goToMenu()     { this.router.navigate(['/biz-menu']); }
  goToOrders()   { this.router.navigate(['/biz-orders']); }
  goToPayments() { this.router.navigate(['/biz-payments']); }
  goToReviews()  { this.router.navigate(['/biz-reviews']); }
  goToStats()    { this.router.navigate(['/biz-stats']); }

  async logout() {
    await this.auth.logout();
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}

import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonSpinner, IonText, IonButton, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { peopleOutline, storefrontOutline, listOutline, logOutOutline, chevronForwardOutline } from 'ionicons/icons';
import { AdminService } from '../../services/admin.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.page.html',
  styleUrls: ['./admin-dashboard.page.scss'],
  imports: [IonContent, IonSpinner, IonText, IonButton, IonIcon],
})
export class AdminDashboardPage implements OnInit {
  analytics: any = null;
  loading = true;

  constructor(
    private adminService: AdminService,
    private auth: AuthService,
    private router: Router,
  ) {
    addIcons({ peopleOutline, storefrontOutline, listOutline, logOutOutline, chevronForwardOutline });
  }

  async ngOnInit() {
    try {
      this.analytics = await this.adminService.getAnalytics();
    } catch { /**/ }
    this.loading = false;
  }

  goToUsers()      { this.router.navigate(['/admin-users']); }
  goToBusinesses() { this.router.navigate(['/admin-businesses']); }

  async logout() {
    await this.auth.logout();
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}

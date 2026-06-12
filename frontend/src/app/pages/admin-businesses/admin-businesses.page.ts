import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonContent, IonSpinner, IonText, IonButton, IonIcon,
  IonRefresher, IonRefresherContent, ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBackOutline, checkmarkOutline, closeOutline } from 'ionicons/icons';
import { AdminService } from '../../services/admin.service';

@Component({
  selector: 'app-admin-businesses',
  templateUrl: './admin-businesses.page.html',
  styleUrls: ['./admin-businesses.page.scss'],
  imports: [IonContent, IonSpinner, IonText, IonButton, IonIcon, IonRefresher, IonRefresherContent],
})
export class AdminBusinessesPage implements OnInit {
  businesses: any[] = [];
  loading = true;

  constructor(
    private adminService: AdminService,
    private router: Router,
    private toastCtrl: ToastController,
  ) {
    addIcons({ arrowBackOutline, checkmarkOutline, closeOutline });
  }

  async ngOnInit() { await this.load(); }

  async load(event?: any) {
    try {
      this.businesses = await this.adminService.getBusinesses();
    } catch { /**/ }
    this.loading = false;
    event?.target?.complete();
  }

  async approve(biz: any, approve: boolean) {
    try {
      await this.adminService.approveBusiness(biz._id, approve);
      biz.isApproved = approve;
      const t = await this.toastCtrl.create({
        message: approve ? 'Business approved.' : 'Business rejected.',
        duration: 2000, color: approve ? 'success' : 'warning', position: 'bottom',
      });
      t.present();
    } catch {
      const t = await this.toastCtrl.create({ message: 'Action failed.', duration: 2000, color: 'danger', position: 'bottom' });
      t.present();
    }
  }

  ownerName(biz: any): string {
    return typeof biz.owner === 'object' ? `${biz.owner.firstName} ${biz.owner.lastName}` : 'Unknown';
  }

  goBack() { this.router.navigate(['/admin-dashboard']); }
}

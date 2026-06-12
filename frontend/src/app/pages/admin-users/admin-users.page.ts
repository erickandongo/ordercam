import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent, IonSpinner, IonText, IonButton, IonIcon,
  IonSearchbar, IonRefresher, IonRefresherContent, AlertController, ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBackOutline, personOutline, banOutline, trashOutline, checkmarkOutline } from 'ionicons/icons';
import { AdminService } from '../../services/admin.service';

@Component({
  selector: 'app-admin-users',
  templateUrl: './admin-users.page.html',
  styleUrls: ['./admin-users.page.scss'],
  imports: [FormsModule, IonContent, IonSpinner, IonText, IonButton, IonIcon, IonSearchbar, IonRefresher, IonRefresherContent],
})
export class AdminUsersPage implements OnInit {
  users: any[] = [];
  loading = true;
  search = '';

  constructor(
    private adminService: AdminService,
    private router: Router,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
  ) {
    addIcons({ arrowBackOutline, personOutline, banOutline, trashOutline, checkmarkOutline });
  }

  async ngOnInit() { await this.load(); }

  async load(event?: any) {
    try {
      this.users = await this.adminService.getUsers(this.search);
    } catch { /**/ }
    this.loading = false;
    event?.target?.complete();
  }

  async toggleBlock(user: any) {
    const newBlocked = !user.isBlocked;
    const alert = await this.alertCtrl.create({
      header: newBlocked ? 'Block user?' : 'Unblock user?',
      message: `${newBlocked ? 'Block' : 'Unblock'} ${user.firstName} ${user.lastName}?`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Confirm',
          handler: async () => {
            try {
              await this.adminService.blockUser(user._id, newBlocked);
              user.isBlocked = newBlocked;
            } catch {
              const t = await this.toastCtrl.create({ message: 'Action failed.', duration: 2000, color: 'danger', position: 'bottom' });
              t.present();
            }
          },
        },
      ],
    });
    await alert.present();
  }

  async deleteUser(user: any) {
    const alert = await this.alertCtrl.create({
      header: 'Delete user?',
      message: `This will permanently delete ${user.firstName} ${user.lastName}.`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete', role: 'destructive',
          handler: async () => {
            try {
              await this.adminService.deleteUser(user._id);
              this.users = this.users.filter(u => u._id !== user._id);
            } catch {
              const t = await this.toastCtrl.create({ message: 'Delete failed.', duration: 2000, color: 'danger', position: 'bottom' });
              t.present();
            }
          },
        },
      ],
    });
    await alert.present();
  }

  roleColor(role: string): string {
    return role === 'admin' ? '#9C27B0' : role === 'business' ? '#FF6B35' : '#2196F3';
  }

  goBack() { this.router.navigate(['/admin-dashboard']); }
}

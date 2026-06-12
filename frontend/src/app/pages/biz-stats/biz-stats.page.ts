import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonSpinner, IonText, IonButton, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBackOutline, refreshOutline } from 'ionicons/icons';
import { BizService } from '../../services/biz.service';

@Component({
  selector: 'app-biz-stats',
  templateUrl: './biz-stats.page.html',
  styleUrls: ['./biz-stats.page.scss'],
  imports: [IonContent, IonSpinner, IonText, IonButton, IonIcon],
})
export class BizStatsPage implements OnInit {
  stats: any = null;
  loading = true;
  error = false;

  statusItems = [
    { key: 'pending',   label: 'Pending',   color: '#F5A623' },
    { key: 'confirmed', label: 'Confirmed', color: '#2196F3' },
    { key: 'preparing', label: 'Preparing', color: '#9C27B0' },
    { key: 'ready',     label: 'Ready',     color: '#4CAF50' },
    { key: 'delivered', label: 'Delivered', color: '#888' },
    { key: 'cancelled', label: 'Cancelled', color: '#E53935' },
  ];

  constructor(
    private router: Router,
    private bizService: BizService,
  ) {
    addIcons({ arrowBackOutline, refreshOutline });
  }

  async ngOnInit() {
    await this.load();
  }

  async load() {
    this.loading = true;
    this.error = false;
    try {
      this.stats = await this.bizService.getMyStats();
    } catch {
      this.error = true;
    } finally {
      this.loading = false;
    }
  }

  goBack() { this.router.navigate(['/biz-dashboard']); }
}

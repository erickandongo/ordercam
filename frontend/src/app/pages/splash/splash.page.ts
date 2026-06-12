import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { IonContent } from '@ionic/angular/standalone';
import { filter, take, firstValueFrom } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-splash',
  templateUrl: './splash.page.html',
  styleUrls: ['./splash.page.scss'],
  imports: [IonContent],
})
export class SplashPage implements OnInit {
  constructor(
    private auth: AuthService,
    private router: Router,
    private http: HttpClient,
  ) {}

  ngOnInit() {
    setTimeout(async () => {
      const firebaseUser = await firstValueFrom(
        this.auth.user$.pipe(filter(u => u !== undefined), take(1)),
      );

      if (!firebaseUser) {
        const seen = localStorage.getItem('onboarding_seen');
        this.router.navigateByUrl(seen ? '/login' : '/onboarding', { replaceUrl: true });
        return;
      }

      const backendUser = await firstValueFrom(
        this.auth.backendUser$.pipe(filter(u => u !== undefined), take(1)),
      );

      if (!backendUser) {
        this.router.navigateByUrl('/login', { replaceUrl: true });
        return;
      }

      if (backendUser.role === 'admin') {
        this.router.navigateByUrl('/admin-dashboard', { replaceUrl: true });
      } else if (backendUser.role === 'business') {
        try {
          const token = await this.auth.getToken();
          await firstValueFrom(
            this.http.get(`${environment.apiUrl}/businesses/mine`, {
              headers: new HttpHeaders({ Authorization: `Bearer ${token ?? ''}` }),
            }),
          );
          this.router.navigateByUrl('/biz-dashboard', { replaceUrl: true });
        } catch {
          this.router.navigateByUrl('/biz-setup', { replaceUrl: true });
        }
      } else {
        this.router.navigateByUrl('/home', { replaceUrl: true });
      }
    }, 2000);
  }
}

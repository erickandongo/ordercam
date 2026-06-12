import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonContent, IonButton, IonInput, IonItem,
  IonText, IonSpinner, IonIcon, ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { eyeOutline, eyeOffOutline, logoGoogle } from 'ionicons/icons';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [
    ReactiveFormsModule, RouterLink,
    IonContent, IonButton, IonInput, IonItem,
    IonText, IonSpinner, IonIcon,
  ],
})
export class LoginPage {
  loading = false;
  showPassword = false;

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private toastCtrl: ToastController,
  ) {
    addIcons({ eyeOutline, eyeOffOutline, logoGoogle });
  }

  async signIn() {
    if (this.form.invalid || this.loading) return;
    this.loading = true;
    try {
      await this.auth.loginWithEmail(
        this.form.controls.email.value,
        this.form.controls.password.value,
      );
      this.redirectByRole();
    } catch (err: any) {
      this.showToast(this.errorMessage(err.code));
    } finally {
      this.loading = false;
    }
  }

  async googleSignIn() {
    if (this.loading) return;
    this.loading = true;
    try {
      await this.auth.loginWithGoogle();
      this.redirectByRole();
    } catch (err: any) {
      if (err.code !== 'auth/popup-closed-by-user') {
        this.showToast(this.errorMessage(err.code));
      }
    } finally {
      this.loading = false;
    }
  }

  private redirectByRole() {
    const role = this.auth.backendUser$.value?.role;
    if (role === 'admin') {
      this.router.navigateByUrl('/admin-dashboard', { replaceUrl: true });
    } else if (role === 'business') {
      this.router.navigateByUrl('/biz-dashboard', { replaceUrl: true });
    } else {
      this.router.navigateByUrl('/home', { replaceUrl: true });
    }
  }

  private async showToast(message: string) {
    const t = await this.toastCtrl.create({
      message, duration: 3000, position: 'bottom', color: 'danger',
    });
    t.present();
  }

  private errorMessage(code: string): string {
    const map: Record<string, string> = {
      'auth/invalid-credential': 'Invalid email or password.',
      'auth/user-not-found': 'No account found with this email.',
      'auth/wrong-password': 'Incorrect password.',
      'auth/too-many-requests': 'Too many attempts. Try again later.',
      'auth/network-request-failed': 'Check your internet connection.',
    };
    return map[code] ?? 'Sign in failed. Please try again.';
  }
}

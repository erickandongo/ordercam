import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonContent, IonButton, IonInput, IonItem,
  IonText, IonSpinner, IonIcon, ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { eyeOutline, eyeOffOutline, arrowBackOutline, personOutline, storefrontOutline } from 'ionicons/icons';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  imports: [
    ReactiveFormsModule, RouterLink,
    IonContent, IonButton, IonInput, IonItem,
    IonText, IonSpinner, IonIcon,
  ],
})
export class RegisterPage {
  loading = false;
  showPassword = false;
  selectedRole: 'customer' | 'business' = 'customer';

  form = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName:  ['', [Validators.required, Validators.minLength(2)]],
    email:     ['', [Validators.required, Validators.email]],
    password:  ['', [Validators.required, Validators.minLength(6)]],
    phone:     ['', [Validators.pattern(/^\+?[0-9]{8,15}$/)]],
  });

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private toastCtrl: ToastController,
  ) {
    addIcons({ eyeOutline, eyeOffOutline, arrowBackOutline, personOutline, storefrontOutline });
  }

  async signUp() {
    if (this.form.invalid || this.loading) return;
    this.loading = true;
    const { firstName, lastName, email, password, phone } = this.form.controls;
    try {
      await this.auth.register(
        email.value, password.value,
        firstName.value, lastName.value, phone.value,
        this.selectedRole,
      );
      if (this.selectedRole === 'business') {
        this.router.navigateByUrl('/biz-setup', { replaceUrl: true });
      } else {
        this.router.navigateByUrl('/home', { replaceUrl: true });
      }
    } catch (err: any) {
      this.showToast(this.errorMessage(err.code));
    } finally {
      this.loading = false;
    }
  }

  private async showToast(message: string) {
    const t = await this.toastCtrl.create({
      message, duration: 3500, position: 'bottom', color: 'danger',
    });
    t.present();
  }

  private errorMessage(code: string): string {
    const map: Record<string, string> = {
      'auth/email-already-in-use': 'An account with this email already exists.',
      'auth/weak-password': 'Password must be at least 6 characters.',
      'auth/invalid-email': 'Enter a valid email address.',
      'auth/network-request-failed': 'Check your internet connection.',
    };
    return map[code] ?? 'Registration failed. Please try again.';
  }
}

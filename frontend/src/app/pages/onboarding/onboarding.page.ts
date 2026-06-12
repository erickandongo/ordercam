import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonButton } from '@ionic/angular/standalone';

interface Slide {
  title: string;
  description: string;
  emoji: string;
}

@Component({
  selector: 'app-onboarding',
  templateUrl: './onboarding.page.html',
  styleUrls: ['./onboarding.page.scss'],
  imports: [IonContent, IonButton],
})
export class OnboardingPage {
  index = 0;

  slides: Slide[] = [
    {
      emoji: '🍽️',
      title: 'Discover local restaurants',
      description: 'Find the best food spots in Douala, Yaoundé and beyond — from street food to fine dining.',
    },
    {
      emoji: '🛒',
      title: 'Order in seconds',
      description: 'Browse menus, add meals to your cart, and place your order with just a few taps.',
    },
    {
      emoji: '📱',
      title: 'Pay with MTN or Orange',
      description: 'Secure mobile money payments. Pay with MTN MoMo or Orange Money — no card needed.',
    },
  ];

  get isLast(): boolean {
    return this.index === this.slides.length - 1;
  }

  constructor(private router: Router) {}

  next() {
    if (this.isLast) {
      this.finish();
    } else {
      this.index++;
    }
  }

  skip() {
    this.finish();
  }

  private finish() {
    localStorage.setItem('onboarding_seen', '1');
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}

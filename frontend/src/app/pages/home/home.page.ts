import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonContent, IonSearchbar, IonChip, IonLabel,
  IonSpinner, IonText, IonRefresher, IonRefresherContent, IonBadge, IonIcon,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { cartOutline, logOutOutline, languageOutline, personCircleOutline } from 'ionicons/icons';
import { AuthService } from '../../services/auth.service';
import { BusinessService, Business } from '../../services/business.service';
import { CartService } from '../../services/cart.service';
import { LangService } from '../../services/lang.service';

const CATEGORIES = ['All', 'African', 'Fast Food', 'Pizza', 'Chicken', 'Drinks'];

const CATEGORY_COLORS: Record<string, string> = {
  'African':   '#7B3F00',
  'Fast Food': '#E55A00',
  'Pizza':     '#C0392B',
  'Chicken':   '#C8860A',
  'Drinks':    '#2E86AB',
};

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  imports: [
    IonContent, IonSearchbar, IonChip, IonLabel,
    IonSpinner, IonText, IonRefresher, IonRefresherContent, IonBadge, IonIcon,
  ],
})
export class HomePage implements OnInit {
  greeting = 'there';
  businesses: Business[] = [];
  loading = true;
  error = false;
  selectedCategory = 'All';
  searchQuery = '';
  categories = CATEGORIES;

  constructor(
    private auth: AuthService,
    private businessService: BusinessService,
    private router: Router,
    public cart: CartService,
    public lang: LangService,
  ) {
    addIcons({ cartOutline, logOutOutline, languageOutline, personCircleOutline });
  }

  ngOnInit() {
    const name = this.auth.user$.value?.displayName?.split(' ')[0];
    if (name) this.greeting = name;
    this.load();
  }

  load(event?: any) {
    this.loading = !event;
    this.error = false;
    this.businessService
      .getAll({ category: this.selectedCategory, search: this.searchQuery })
      .subscribe({
        next: data => {
          this.businesses = data;
          this.loading = false;
          event?.target?.complete();
        },
        error: () => {
          this.error = true;
          this.loading = false;
          event?.target?.complete();
        },
      });
  }

  selectCategory(cat: string) {
    this.selectedCategory = cat;
    this.load();
  }

  onSearch(event: any) {
    this.searchQuery = event.detail.value ?? '';
    this.load();
  }

  goToBusiness(id: string) {
    this.router.navigate(['/business', id]);
  }

  goToCart() {
    this.router.navigateByUrl('/cart');
  }

  goToProfile() {
    this.router.navigateByUrl('/profile');
  }

  async logout() {
    await this.auth.logout();
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  categoryColor(category: string): string {
    return CATEGORY_COLORS[category] ?? '#FF6B35';
  }

  initials(name: string): string {
    return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  }

  stars(rating: number): string {
    return '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));
  }
}

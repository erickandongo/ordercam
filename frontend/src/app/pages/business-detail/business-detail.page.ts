import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonContent, IonSpinner, IonText, IonButton, IonIcon,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowBackOutline, starOutline, callOutline, locationOutline, chevronForwardOutline } from 'ionicons/icons';
import { BusinessService, Business } from '../../services/business.service';
import { MealService, Meal } from '../../services/meal.service';

@Component({
  selector: 'app-business-detail',
  templateUrl: './business-detail.page.html',
  styleUrls: ['./business-detail.page.scss'],
  imports: [IonContent, IonSpinner, IonText, IonButton, IonIcon],
})
export class BusinessDetailPage implements OnInit {
  business: Business | null = null;
  meals: Meal[] = [];
  loading = true;
  error = false;

  readonly CATEGORY_COLORS: Record<string, string> = {
    'African':   '#7B3F00',
    'Fast Food': '#E55A00',
    'Pizza':     '#C0392B',
    'Chicken':   '#C8860A',
    'Drinks':    '#2E86AB',
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private businessService: BusinessService,
    private mealService: MealService,
  ) {
    addIcons({ arrowBackOutline, starOutline, callOutline, locationOutline, chevronForwardOutline });
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    Promise.all([
      this.businessService.getById(id).toPromise(),
      this.mealService.getByBusiness(id).toPromise(),
    ]).then(([business, meals]) => {
      this.business = business!;
      this.meals = meals!;
      this.loading = false;
    }).catch(() => {
      this.error = true;
      this.loading = false;
    });
  }

  goBack() {
    this.router.navigateByUrl('/home');
  }

  goToReviews() {
    this.router.navigate(['/reviews', this.business!._id]);
  }

  goToMeal(id: string) {
    this.router.navigate(['/meal', id]);
  }

  initials(name: string): string {
    return name.split(' ').map(w => w[0] ?? '').join('').slice(0, 2).toUpperCase();
  }

  bannerColor(): string {
    return this.CATEGORY_COLORS[this.business?.category ?? ''] ?? '#FF6B35';
  }

  stars(rating: number): string {
    return '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));
  }

  groupedMeals(): { category: string; meals: Meal[] }[] {
    const map = new Map<string, Meal[]>();
    for (const meal of this.meals) {
      const cat = meal.category || 'Menu';
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(meal);
    }
    return Array.from(map.entries()).map(([category, meals]) => ({ category, meals }));
  }
}

import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Meal } from './meal.service';

export interface CartItem {
  meal: Meal;
  quantity: number;
}

export interface Cart {
  businessId: string;
  businessName: string;
  items: CartItem[];
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private _cart$ = new BehaviorSubject<Cart | null>(null);
  readonly cart$ = this._cart$.asObservable();

  get snapshot(): Cart | null {
    return this._cart$.value;
  }

  get itemCount(): number {
    return this._cart$.value?.items.reduce((sum, i) => sum + i.quantity, 0) ?? 0;
  }

  get total(): number {
    return this._cart$.value?.items.reduce((sum, i) => sum + i.meal.price * i.quantity, 0) ?? 0;
  }

  /** Returns 'added' or 'different_business' */
  addItem(meal: Meal, businessId: string, businessName: string): 'added' | 'different_business' {
    const current = this._cart$.value;

    if (current && current.businessId !== businessId) {
      return 'different_business';
    }

    if (!current) {
      this._cart$.next({ businessId, businessName, items: [{ meal, quantity: 1 }] });
      return 'added';
    }

    const items = [...current.items];
    const idx = items.findIndex(i => i.meal._id === meal._id);

    if (idx >= 0) {
      items[idx] = { ...items[idx], quantity: items[idx].quantity + 1 };
    } else {
      items.push({ meal, quantity: 1 });
    }

    this._cart$.next({ ...current, items });
    return 'added';
  }

  updateQuantity(mealId: string, quantity: number) {
    const current = this._cart$.value;
    if (!current) return;
    const items = current.items
      .map(i => i.meal._id === mealId ? { ...i, quantity } : i)
      .filter(i => i.quantity > 0);
    this._cart$.next(items.length ? { ...current, items } : null);
  }

  removeItem(mealId: string) {
    this.updateQuantity(mealId, 0);
  }

  clearAndAdd(meal: Meal, businessId: string, businessName: string) {
    this._cart$.next({ businessId, businessName, items: [{ meal, quantity: 1 }] });
  }

  clear() {
    this._cart$.next(null);
  }
}

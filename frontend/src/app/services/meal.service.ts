import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Meal {
  _id: string;
  business: string | { _id: string; name: string; city: string };
  name: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  image: string | null;
  isAvailable: boolean;
}

@Injectable({ providedIn: 'root' })
export class MealService {
  private url = `${environment.apiUrl}/meals`;

  constructor(private http: HttpClient) {}

  getByBusiness(businessId: string): Observable<Meal[]> {
    const params = new HttpParams().set('businessId', businessId);
    return this.http
      .get<{ success: boolean; data: Meal[] }>(this.url, { params })
      .pipe(map(r => r.data));
  }

  getById(id: string): Observable<Meal> {
    return this.http
      .get<{ success: boolean; data: Meal }>(`${this.url}/${id}`)
      .pipe(map(r => r.data));
  }
}

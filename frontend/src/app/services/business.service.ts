import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Business {
  _id: string;
  name: string;
  description: string;
  category: string;
  address: string;
  city: string;
  phone: string;
  logo: string | null;
  coverImage: string | null;
  isApproved: boolean;
  isOpen: boolean;
  averageRating: number;
  totalReviews: number;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class BusinessService {
  private url = `${environment.apiUrl}/businesses`;

  constructor(private http: HttpClient) {}

  getAll(filters?: { city?: string; category?: string; search?: string }): Observable<Business[]> {
    let params = new HttpParams();
    if (filters?.category && filters.category !== 'All') params = params.set('category', filters.category);
    if (filters?.search) params = params.set('search', filters.search);

    return this.http
      .get<{ success: boolean; data: Business[] }>(this.url, { params })
      .pipe(map(r => r.data));
  }

  getById(id: string): Observable<Business> {
    return this.http
      .get<{ success: boolean; data: Business }>(`${this.url}/${id}`)
      .pipe(map(r => r.data));
  }
}

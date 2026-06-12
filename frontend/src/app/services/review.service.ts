import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { lastValueFrom, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

export interface Review {
  _id: string;
  order: string;
  business: string;
  customer: { _id: string; firstName: string } | string;
  rating: number;
  comment: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private url = `${environment.apiUrl}/reviews`;

  constructor(private http: HttpClient, private auth: AuthService) {}

  private async h(): Promise<HttpHeaders> {
    const token = await this.auth.getToken();
    return new HttpHeaders({ Authorization: `Bearer ${token ?? ''}` });
  }

  async create(orderId: string, rating: number, comment: string): Promise<Review> {
    const r: any = await lastValueFrom(
      this.http.post(this.url, { orderId, rating, comment }, { headers: await this.h() }),
    );
    return r.data;
  }

  async getByBusiness(businessId: string): Promise<Review[]> {
    const r: any = await lastValueFrom(
      this.http.get(`${this.url}/business/${businessId}`),
    );
    return r.data;
  }

  async getMyReview(orderId: string): Promise<Review | null> {
    try {
      const r: any = await lastValueFrom(
        this.http.get(`${this.url}/order/${orderId}/mine`, { headers: await this.h() }),
      );
      return r.data;
    } catch { return null; }
  }

  async delete(id: string): Promise<void> {
    await lastValueFrom(
      this.http.delete(`${this.url}/${id}`, { headers: await this.h() }),
    );
  }
}

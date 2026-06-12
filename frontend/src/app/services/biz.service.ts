import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { lastValueFrom, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import { Business } from './business.service';
import { Meal } from './meal.service';
import { Order } from './order.service';
import { Payment } from './payment.service';

@Injectable({ providedIn: 'root' })
export class BizService {
  constructor(private http: HttpClient, private auth: AuthService) {}

  private async h(): Promise<HttpHeaders> {
    const token = await this.auth.getToken();
    return new HttpHeaders({ Authorization: `Bearer ${token ?? ''}` });
  }

  async getMyBusiness(): Promise<Business> {
    const r: any = await lastValueFrom(
      this.http.get(`${environment.apiUrl}/businesses/mine`, { headers: await this.h() }),
    );
    return r.data;
  }

  async createBusiness(data: {
    name: string; description?: string; category: string;
    address?: string; city: string; phone?: string;
  }): Promise<Business> {
    const r: any = await lastValueFrom(
      this.http.post(`${environment.apiUrl}/businesses`, data, { headers: await this.h() }),
    );
    return r.data;
  }

  async updateBusiness(id: string, data: Partial<Business>): Promise<Business> {
    const r: any = await lastValueFrom(
      this.http.put(`${environment.apiUrl}/businesses/${id}`, data, { headers: await this.h() }),
    );
    return r.data;
  }

  async toggleOpen(id: string, isOpen: boolean): Promise<Business> {
    const r: any = await lastValueFrom(
      this.http.put(`${environment.apiUrl}/businesses/${id}/status`, { isOpen }, { headers: await this.h() }),
    );
    return r.data;
  }

  async getMeals(businessId: string): Promise<Meal[]> {
    return lastValueFrom(
      this.http
        .get<any>(`${environment.apiUrl}/meals?businessId=${businessId}&all=true`)
        .pipe(map(r => r.data)),
    );
  }

  async createMeal(data: {
    name: string; description?: string; price: number;
    category: string; currency?: string;
  }): Promise<Meal> {
    const r: any = await lastValueFrom(
      this.http.post(`${environment.apiUrl}/meals`, data, { headers: await this.h() }),
    );
    return r.data;
  }

  async updateMeal(id: string, data: Partial<Meal>): Promise<Meal> {
    const r: any = await lastValueFrom(
      this.http.put(`${environment.apiUrl}/meals/${id}`, data, { headers: await this.h() }),
    );
    return r.data;
  }

  async deleteMeal(id: string): Promise<void> {
    await lastValueFrom(
      this.http.delete(`${environment.apiUrl}/meals/${id}`, { headers: await this.h() }),
    );
  }

  async getBusinessOrders(): Promise<Order[]> {
    const r: any = await lastValueFrom(
      this.http.get(`${environment.apiUrl}/orders/business`, { headers: await this.h() }),
    );
    return r.data;
  }

  async getOrder(id: string): Promise<Order> {
    const r: any = await lastValueFrom(
      this.http.get(`${environment.apiUrl}/orders/${id}`, { headers: await this.h() }),
    );
    return r.data;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    const r: any = await lastValueFrom(
      this.http.put(`${environment.apiUrl}/orders/${id}/status`, { status }, { headers: await this.h() }),
    );
    return r.data;
  }

  async getMyStats(): Promise<any> {
    const r: any = await lastValueFrom(
      this.http.get(`${environment.apiUrl}/businesses/mine/stats`, { headers: await this.h() }),
    );
    return r.data;
  }

  async getBusinessPayments(): Promise<Payment[]> {
    const r: any = await lastValueFrom(
      this.http.get(`${environment.apiUrl}/payments/business`, { headers: await this.h() }),
    );
    return r.data;
  }

  async confirmPayment(id: string): Promise<Payment> {
    const r: any = await lastValueFrom(
      this.http.put(`${environment.apiUrl}/payments/${id}/confirm`, {}, { headers: await this.h() }),
    );
    return r.data;
  }
}

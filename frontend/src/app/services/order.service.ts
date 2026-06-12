import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

export interface OrderItem {
  meal: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  _id: string;
  customer: { _id: string; firstName: string; lastName: string; phoneNumber: string } | string;
  business: { _id: string; name: string; city: string; category: string; phone: string } | string;
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  deliveryAddress: string;
  note: string;
  paidAt: string | null;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private url = `${environment.apiUrl}/orders`;

  constructor(private http: HttpClient, private auth: AuthService) {}

  private async headers(): Promise<HttpHeaders> {
    const token = await this.auth.getToken();
    return new HttpHeaders({ Authorization: `Bearer ${token ?? ''}` });
  }

  async create(payload: {
    businessId: string;
    items: { mealId: string; quantity: number }[];
    deliveryAddress: string;
    note?: string;
  }): Promise<Order> {
    const headers = await this.headers();
    return lastValueFrom(
      this.http
        .post<{ success: boolean; data: Order }>(this.url, payload, { headers })
        .pipe(map(r => r.data)),
    );
  }

  async getMyOrders(): Promise<Order[]> {
    const headers = await this.headers();
    return lastValueFrom(
      this.http
        .get<{ success: boolean; data: Order[] }>(`${this.url}/my`, { headers })
        .pipe(map(r => r.data)),
    );
  }

  async getById(id: string): Promise<Order> {
    const headers = await this.headers();
    return lastValueFrom(
      this.http
        .get<{ success: boolean; data: Order }>(`${this.url}/${id}`, { headers })
        .pipe(map(r => r.data)),
    );
  }
}

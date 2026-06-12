import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { lastValueFrom, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

export interface Payment {
  _id: string;
  order: string;
  customer: string | { _id: string; firstName: string; lastName: string; phoneNumber: string };
  business: string | { _id: string; name: string };
  amount: number;
  method: 'mtn_momo' | 'orange_money';
  phone: string;
  status: 'processing' | 'paid' | 'failed';
  transactionId: string | null;
  paidAt: string | null;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private url = `${environment.apiUrl}/payments`;

  constructor(private http: HttpClient, private auth: AuthService) {}

  private async h(): Promise<HttpHeaders> {
    const token = await this.auth.getToken();
    return new HttpHeaders({ Authorization: `Bearer ${token ?? ''}` });
  }

  async initiate(orderId: string, method: 'mtn_momo' | 'orange_money', phone: string): Promise<Payment> {
    const r: any = await lastValueFrom(
      this.http.post(this.url, { orderId, method, phone }, { headers: await this.h() }),
    );
    return r.data;
  }

  async getByOrderId(orderId: string): Promise<Payment | null> {
    try {
      const r: any = await lastValueFrom(
        this.http.get(`${this.url}/order/${orderId}`, { headers: await this.h() }),
      );
      return r.data;
    } catch {
      return null;
    }
  }

  async getById(id: string): Promise<Payment> {
    const r: any = await lastValueFrom(
      this.http.get(`${this.url}/${id}`, { headers: await this.h() }),
    );
    return r.data;
  }
}

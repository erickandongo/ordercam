import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private url = `${environment.apiUrl}/admin`;

  constructor(private http: HttpClient, private auth: AuthService) {}

  private async h(): Promise<HttpHeaders> {
    const token = await this.auth.getToken();
    return new HttpHeaders({ Authorization: `Bearer ${token ?? ''}` });
  }

  async getUsers(search = '', role = ''): Promise<any[]> {
    let q = '?limit=50';
    if (search) q += `&search=${encodeURIComponent(search)}`;
    if (role)   q += `&role=${role}`;
    const r: any = await lastValueFrom(
      this.http.get(`${this.url}/users${q}`, { headers: await this.h() }),
    );
    return r.data;
  }

  async blockUser(id: string, isBlocked: boolean): Promise<any> {
    const r: any = await lastValueFrom(
      this.http.put(`${this.url}/users/${id}/block`, { isBlocked }, { headers: await this.h() }),
    );
    return r.data;
  }

  async deleteUser(id: string): Promise<void> {
    await lastValueFrom(this.http.delete(`${this.url}/users/${id}`, { headers: await this.h() }));
  }

  async getBusinesses(approved?: boolean): Promise<any[]> {
    const q = approved !== undefined ? `?approved=${approved}` : '';
    const r: any = await lastValueFrom(
      this.http.get(`${this.url}/businesses${q}`, { headers: await this.h() }),
    );
    return r.data;
  }

  async approveBusiness(id: string, isApproved: boolean): Promise<any> {
    const r: any = await lastValueFrom(
      this.http.put(`${this.url}/businesses/${id}/approve`, { isApproved }, { headers: await this.h() }),
    );
    return r.data;
  }

  async getAnalytics(): Promise<any> {
    const r: any = await lastValueFrom(
      this.http.get(`${this.url}/analytics`, { headers: await this.h() }),
    );
    return r.data;
  }
}

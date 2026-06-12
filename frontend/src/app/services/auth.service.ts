import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth, Auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { BehaviorSubject, lastValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';

export interface BackendUser {
  _id: string;
  firebaseUid: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  role: 'customer' | 'business' | 'admin';
  profilePicture: string | null;
  preferredLang: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth: Auth;

  /** undefined = loading, null = not logged in, FirebaseUser = logged in */
  readonly user$ = new BehaviorSubject<FirebaseUser | null | undefined>(undefined);

  /** undefined = loading, null = no backend user, BackendUser = loaded */
  readonly backendUser$ = new BehaviorSubject<BackendUser | null | undefined>(undefined);

  constructor(private http: HttpClient, private router: Router) {
    if (!getApps().length) initializeApp(environment.firebase);
    this.auth = getAuth();
    onAuthStateChanged(this.auth, async (u) => {
      this.user$.next(u);
      if (u) {
        await this.fetchMe(u);
      } else {
        this.backendUser$.next(null);
      }
    });
  }

  async loginWithEmail(email: string, password: string): Promise<void> {
    const { user } = await signInWithEmailAndPassword(this.auth, email, password);
    await this.syncUser(user);
  }

  async loginWithGoogle(): Promise<void> {
    const { user } = await signInWithPopup(this.auth, new GoogleAuthProvider());
    await this.syncUser(user);
  }

  async register(
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    phoneNumber: string,
    role: 'customer' | 'business' = 'customer',
  ): Promise<void> {
    const { user } = await createUserWithEmailAndPassword(this.auth, email, password);
    await this.syncUser(user, { firstName, lastName, phoneNumber, role });
  }

  async logout(): Promise<void> {
    try {
      const token = await this.auth.currentUser?.getIdToken();
      if (token) {
        await lastValueFrom(
          this.http.post(
            `${environment.apiUrl}/auth/logout`,
            {},
            { headers: new HttpHeaders({ Authorization: `Bearer ${token}` }) },
          ),
        );
      }
    } catch {
      // backend errors should not block local logout
    }
    this.backendUser$.next(null);
    await signOut(this.auth);
  }

  async getToken(): Promise<string | null> {
    return this.auth.currentUser?.getIdToken() ?? null;
  }

  async updateMe(data: { firstName?: string; lastName?: string; phoneNumber?: string }): Promise<void> {
    const token = await this.getToken();
    if (!token) return;
    const resp: any = await lastValueFrom(
      this.http.put(`${environment.apiUrl}/auth/me`, data, {
        headers: new HttpHeaders({ Authorization: `Bearer ${token}` }),
      }),
    );
    this.backendUser$.next(resp.data);
  }

  private async fetchMe(user: FirebaseUser): Promise<void> {
    try {
      const token = await user.getIdToken();
      const resp: any = await lastValueFrom(
        this.http.get(`${environment.apiUrl}/auth/me`, {
          headers: new HttpHeaders({ Authorization: `Bearer ${token}` }),
        }),
      );
      this.backendUser$.next(resp.data);
    } catch {
      this.backendUser$.next(null);
    }
  }

  private async syncUser(
    user: FirebaseUser,
    extra?: { firstName?: string; lastName?: string; phoneNumber?: string; role?: string },
  ): Promise<void> {
    const token = await user.getIdToken();
    const [first, ...rest] = (user.displayName ?? '').split(' ');
    try {
      const body: Record<string, string> = {
        firstName: extra?.firstName ?? first ?? '',
        lastName: extra?.lastName ?? rest.join(' ') ?? '',
        phoneNumber: extra?.phoneNumber ?? '',
      };
      if (extra?.role) body['role'] = extra.role;
      const resp: any = await lastValueFrom(
        this.http.post(
          `${environment.apiUrl}/auth/register`,
          body,
          { headers: new HttpHeaders({ Authorization: `Bearer ${token}` }) },
        ),
      );
      this.backendUser$.next(resp.data);
    } catch {
      console.warn('Backend user sync failed — continuing with Firebase auth');
    }
  }
}

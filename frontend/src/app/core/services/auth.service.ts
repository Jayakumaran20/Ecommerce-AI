import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { LoginDto, RegisterDto, TokenResponse, UserProfile } from '../models/auth.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly base = `${environment.apiUrl}/auth`;
  private _user = signal<UserProfile | null>(this.loadUser());
  private _token = signal<string | null>(localStorage.getItem('accessToken'));

  readonly user = this._user.asReadonly();
  readonly token = this._token.asReadonly();
  readonly isLoggedIn = computed(() => !!this._token());
  readonly isAdmin = computed(() => this._user()?.role === 'Admin');

  constructor(private http: HttpClient, private router: Router) {}

  login(dto: LoginDto) {
    return this.http.post<TokenResponse>(`${this.base}/login`, dto).pipe(
      tap(res => this.saveSession(res))
    );
  }

  register(dto: RegisterDto) {
    return this.http.post<TokenResponse>(`${this.base}/register`, dto).pipe(
      tap(res => this.saveSession(res))
    );
  }

  logout() {
    this.http.post(`${this.base}/logout`, {}).subscribe();
    this.clearSession();
    this.router.navigate(['/']);
  }

  getToken() { return localStorage.getItem('accessToken'); }

  private saveSession(res: TokenResponse) {
    localStorage.setItem('accessToken', res.accessToken);
    localStorage.setItem('refreshToken', res.refreshToken);
    if (res.user) {
      localStorage.setItem('user', JSON.stringify(res.user));
      this._user.set(res.user);
    }
    this._token.set(res.accessToken);
  }

  private clearSession() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    this._user.set(null);
    this._token.set(null);
  }

  private loadUser(): UserProfile | null {
    const u = localStorage.getItem('user');
    return u ? JSON.parse(u) : null;
  }
}

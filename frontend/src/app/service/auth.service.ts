import {inject, Injectable} from '@angular/core';
import {UserService} from './user.service';
import {LoginResponse} from './user-query.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly userService = inject(UserService);

  public login(loginSession: LoginResponse): void {
    sessionStorage.setItem('access_token', JSON.stringify(loginSession.access_token));
    this.userService.setUser(loginSession.user);
  }

  public logout(): void {
    sessionStorage.clear();
    this.userService.setUser(undefined);
  }
  public isLoggedIn(): boolean {
    return !!sessionStorage.getItem('access_token');
  }
  public getToken(): string | null {
    const tokenData = sessionStorage.getItem('access_token');
    if (tokenData) {
      try {
        return JSON.parse(tokenData);
      } catch (error) {
        console.warn('Failed to parse auth token:', error);
        return null;
      }
    }
    return null;
  }

  public getRole():'player'|'admin'{
    return sessionStorage.getItem('role') as 'player'|'admin'
  }
}

import {inject, Injectable} from '@angular/core';
import {User, UserQueryService} from './user-query.service';
import {BehaviorSubject, Observable, of} from 'rxjs';
import {tap} from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private user: User | undefined;
  private readonly userSubject = new BehaviorSubject<User | undefined>(undefined);
  private readonly userQueryService = inject(UserQueryService)

  public initUser(): void {
    const id = sessionStorage.getItem('userId');
    if (id) {
      this.userQueryService.get(id)
        .subscribe(user => this.setUser(user));
    }
  }

  public getUser(): User | undefined {
    return this.user;
  }

  public getUserObservable(): Observable<User | undefined> {
    return this.userSubject.asObservable();
  }

  public setUser(user: User | undefined): void {
    this.user = user;
    sessionStorage.setItem('userId', user?._id ?? '');
    sessionStorage.setItem('role', user?.roles?? '');
    this.userSubject.next(user);
  }

  /**
   * Refresh user data from backend to get updated statistics
   * Call this after game completion to sync latest stats
   */
  public refreshUser(): Observable<User | undefined> {
    const id = this.user?._id || sessionStorage.getItem('userId');
    if (id) {
      return this.userQueryService.get(id).pipe(
        tap(user => this.setUser(user))
      );
    }
    return of(undefined);
  }
}

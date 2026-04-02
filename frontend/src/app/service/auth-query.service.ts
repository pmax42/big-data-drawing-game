import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {LoginResponse} from './user-query.service';
import {environment} from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthQueryService {
  public static readonly baseUrl = environment.apiBaseUrl+'/auth';
  private readonly http = inject(HttpClient);

  public register(username: string, password: string): Observable<unknown> {
    return this.http.post<unknown>(`${AuthQueryService.baseUrl}/register`, {username, password})
  }

  public login(username: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${AuthQueryService.baseUrl}/login`, {username, password})
  }
}

import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../environments/environment';

export interface UserStats {
  totalGames: number;
  avgTime: number;
  totalScore: number;
  highScore: number;
  averageScorePerGame: number;
  totalSuccessfulRounds: number;
  totalRoundsPlayed: number;
  winRate: number;
}

export interface User {
  roles: string;
  username: string;
  _id: string;
  profilePicture?:string;
  stats?: UserStats; // User statistics including scores
}

export interface LoginResponse {
  access_token: string;
  user: User;
}

@Injectable({
  providedIn: 'root'
})
export class UserQueryService {
  public static readonly baseUrl = environment.apiBaseUrl+'/users';

  private readonly http = inject(HttpClient);

  public get(id: string): Observable<User> {
    return this.http.get<User>(`${UserQueryService.baseUrl}/${id}`)
  }

  public update(id: string, user: User): Observable<User> {
    return this.http.put<User>(`${UserQueryService.baseUrl}/${id}`, user)
  }

  public getAverages(): Observable<Pick<UserStats, 'totalScore' | 'highScore' | 'averageScorePerGame'>> {
    return this.http.get<Pick<UserStats, 'totalScore' | 'highScore' | 'averageScorePerGame'>>(`${UserQueryService.baseUrl}/averages`);
  }
}

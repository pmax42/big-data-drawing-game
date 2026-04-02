import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../environments/environment';

export interface Leaderboard {
  username: string;
  score: number;
}

export interface ModelPerformanceOverTime {
  date: string;
  successRate: number;
  totalGames: number;
  totalRounds: number;
  successfulRounds: number;
}

@Injectable({
  providedIn: 'root'
})
export class DataVisualisationQueryService {
  public static readonly baseUrl = environment.apiBaseUrl+ '/data-visualization';

  private readonly http = inject(HttpClient);

  public getLeaderboard(): Observable<Leaderboard[]> {
    return this.http.get<Leaderboard[]>(`${DataVisualisationQueryService.baseUrl}/user-leaderboard`);
  }

  public getModelPerformanceOverTime(days: number = 30, category?: string, player?: string): Observable<ModelPerformanceOverTime[]> {
    let params: Record<string, string|number> = {days};
    if (category) {
      params = {...params, category};
    }
    if (player) {
      params = {...params, player};
    }

    return this.http.get<ModelPerformanceOverTime[]>(`${DataVisualisationQueryService.baseUrl}/model-performance-over-time`, {
      params
    });
  }

  public getPlayersList(): Observable<string[]> {
    return this.http.get<string[]>(`${DataVisualisationQueryService.baseUrl}/players`);
  }
}

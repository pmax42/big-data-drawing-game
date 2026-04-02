import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {catchError, Observable, of} from 'rxjs';
import {Drawing} from './game-query.service';
import {environment} from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DrawingQueryService {
  public static readonly baseUrl = environment.apiBaseUrl+ '/drawing';

  private readonly http = inject(HttpClient);

  public get(id: string): Observable<number[][]> {
    return this.http.get<number[][]>(`${DrawingQueryService.baseUrl}/${id}`)
  }

  public update(id: string, drawing: number[][]): Observable<Drawing> {
    return this.http.put<Drawing>(`${DrawingQueryService.baseUrl}/${id}`, drawing)
  }
}

import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../environments/environment';


export interface Word {
  id:string;
  category:WordCategory;
  label:string;
  metrics:Metrics;
}

export interface Metrics{
  successRate: number;
}
export enum WordCategory {
  ANIMALS = 'animals',
  OBJECTS = 'objects',
  FOOD = 'food',
}

@Injectable({
  providedIn: 'root'
})
export class WordQueryService {
  public static readonly baseUrl = environment.apiBaseUrl + '/words';

  private readonly http = inject(HttpClient);

  public getAll(): Observable<Word[]> {
    return this.http.get<Word[]>(`${WordQueryService.baseUrl}`);
  }

  public getFlop5(): Observable<Word[]> {
    return this.http.get<Word[]>(`${WordQueryService.baseUrl}/difficulty/hardest`);
  }
}

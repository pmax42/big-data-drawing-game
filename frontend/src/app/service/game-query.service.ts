import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {Word} from './word-query.service';
import {environment} from '../../environments/environment';

export interface GameSetup {
  game: Game;
  words: Word[];
}
export interface Game {
  _id:string;
  rounds:Round[];
  startTime:string;
  completed:boolean;
  gameScore?: number; // Total score for the game
}

export interface Drawing {
  data: number[][];
}

export interface Attempt {
  attemptNumber: number;
  timestamp: string; // Dates are typically strings in ISO format
  prediction: string;
  confidence?: number;
}

export interface Round {
  attempts?: Attempt[]
  result:{
    success:boolean,
    timeMs:number,
  },
  drawing: string,
  wordId: Word,
  roundScore?: number; // Score for this specific round
}

export interface CompleteGame extends Game {
  rounds: CompleteRound[];

}

export interface CompleteRound extends Round {
  word: Word,
}

@Injectable({
  providedIn: 'root'
})
export class GameQueryService {
  public static readonly baseUrl = environment.apiBaseUrl+ '/games';

  private readonly http = inject(HttpClient);

  public createNew(userId:string, categories?: string[]): Observable<GameSetup> {
    return this.http.post<GameSetup>(`${GameQueryService.baseUrl}/setup`, {category: categories},{params:{userId}})
  }

  public update(game:Game):Observable<Game>{
    return this.http.put<Game>(`${GameQueryService.baseUrl}/${game._id}`, game)
  }

  public get(id:string):Observable<CompleteGame>{
    return this.http.get<CompleteGame>(`${GameQueryService.baseUrl}/${id}`)
  }

  public getByUser(id:string):Observable<Game[]>{
    return this.http.get<Game[]>(`${GameQueryService.baseUrl}/user/${id}`)
  }
}

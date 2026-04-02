import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {environment} from '../../environments/environment';

export interface AiQueryResponse {
  prediction: string;
  confidence: number;
  top_predictions: AiTopResult[];
}

export interface AiTopResult {
  class: string;
  confidence: number;
}

export interface AiStats {
  "Epoch":number;
  "Train Acc":number;
  "Train Loss":number;
  "Val Acc":number;
  "Val Loss":number;
}

@Injectable({
  providedIn: 'root'
})
export class AiQueryService {
  private readonly http = inject(HttpClient);

  public guessDrawing(binaryDrawing: number[][]): Observable<AiQueryResponse> {
    return this.http.post<AiQueryResponse>(`${environment.mlBaseUrl}/predict-from-binary-matrix`, {matrix: binaryDrawing})
  }

  public stats(): Observable<AiStats[]> {
    return this.http.get<AiStats[]>(`${environment.mlBaseUrl}/stats`)
  }
}

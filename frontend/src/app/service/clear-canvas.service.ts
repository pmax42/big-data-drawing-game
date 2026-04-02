import { Injectable } from '@angular/core';
import {Observable, Subject} from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ClearCanvasService {
  private readonly clearCanvasSubject = new Subject<void>();

  getClearCanvas(): Observable<void> {
    return this.clearCanvasSubject.asObservable();
  }
  clearCanvas(): void {
    this.clearCanvasSubject.next();
  }
}

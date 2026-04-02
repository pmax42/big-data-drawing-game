import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DrawingService {

  public isDrawing: boolean = false;
  public drawingTimerValue: number = 0;
  public wordToDraw: string | undefined;
}

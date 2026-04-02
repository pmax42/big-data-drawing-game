import {Component, inject} from '@angular/core';
import {MatToolbar} from '@angular/material/toolbar';
import {MatButton} from '@angular/material/button';
import {ClearCanvasService} from '../../service/clear-canvas.service';
import {MatIcon} from '@angular/material/icon';
import {DrawingService} from '../../service/drawing.service';
import {ClassWordPipe} from '../../pipe/class-word.pipe';
import {UserService} from '../../service/user.service';
import {User} from '../../service/user-query.service';
import {MatMenu, MatMenuItem, MatMenuTrigger} from '@angular/material/menu';
import {MatDivider} from '@angular/material/divider';
import {catchError, iif, map, of, switchMap, tap} from 'rxjs';
import {DrawingQueryService} from '../../service/drawing-query.service';
import {MatrixService} from '../../service/matrix.service';
import {AsyncPipe, NgClass} from '@angular/common';
import {Router, RouterLink} from '@angular/router';
import {MainButtonComponent} from './main-button/main-button.component';

@Component({
  selector: 'bdp-top-bar', imports: [
    MatToolbar,
    MatIcon,
    MatButton,
    ClassWordPipe,
    MatMenu,
    MatMenuItem,
    MatMenuTrigger,
    MatDivider,
    AsyncPipe,
    NgClass,
    RouterLink,
    MainButtonComponent
  ],
  templateUrl: './top-bar.component.html',
  styleUrl: './top-bar.component.scss'
})
export class TopBarComponent {
  private readonly clearCanvasService: ClearCanvasService = inject(ClearCanvasService);
  private readonly drawingQueryService = inject(DrawingQueryService);
  private readonly matrixService = inject(MatrixService);
  protected readonly userService = inject(UserService);
  protected readonly drawingService = inject(DrawingService);
  protected readonly profilePicture$ = this.userService.getUserObservable()
    .pipe(
      switchMap(user => {
        if (user) {
          if (user.profilePicture) {
            return this.drawingQueryService.get(user.profilePicture)
              .pipe(
                catchError(() => of(undefined)),
                map((drawing) => {
                  if (drawing) {
                    return this.matrixService.matrixToImage(drawing)
                  }
                  return of('default')
                })
              )
          }
          return of('default');
        }
        return of(undefined);
      }),
    );
  protected clearCanvas(): void {
    this.clearCanvasService.clearCanvas();
  }

  protected getTimerProgress(): string {
    const totalTime = 20; // Total timer duration in seconds
    const remainingTime = this.drawingService.drawingTimerValue;
    const progress = (remainingTime / totalTime) * 100;
    const circumference = 2 * Math.PI * 18; // 18 is the radius
    const strokeDasharray = (progress / 100) * circumference;
    return `${strokeDasharray} ${circumference}`;
  }
}

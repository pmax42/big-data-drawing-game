import {Component, DestroyRef, inject, OnDestroy} from '@angular/core';
import DrawingComponent from '../drawing/drawing.component';
import {DrawingService} from '../../service/drawing.service';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {AiQueryService} from '../../service/ai-query.service';
import {combineLatest, filter, forkJoin, map, switchMap, tap} from 'rxjs';
import {RoundStartComponent} from './round-start/round-start.component';
import {MatBottomSheet} from '@angular/material/bottom-sheet';
import {ClearCanvasService} from '../../service/clear-canvas.service';
import {Attempt, Game, GameQueryService} from "../../service/game-query.service";
import {Router} from "@angular/router";
import {DrawingQueryService} from '../../service/drawing-query.service';
import {UserService} from '../../service/user.service';
import {Word} from '../../service/word-query.service';
import {SelectCategoryComponent} from './select-category/select-category.component';

@Component({
  selector: 'bdp-game',
  imports: [
    DrawingComponent
  ],
  templateUrl: './game.component.html',
  styleUrl: './game.component.scss'
})
export default class GameComponent implements OnDestroy {
  private readonly aiQueryService = inject(AiQueryService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly drawingService = inject(DrawingService);
  private readonly clearCanvasService = inject(ClearCanvasService);
  private readonly _bottomSheet = inject(MatBottomSheet);
  private readonly gameQueryService = inject(GameQueryService);
  private readonly drawingQueryService = inject(DrawingQueryService);
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);


  private wordsToGuess!: Word[];
  private game!: Game;
  private gameStage = 0;
  private startTime = new Date();
  private timerInterval!: ReturnType<typeof setInterval>;
  private lastDraw: number[][] = [];

  constructor() {
    combineLatest([this._bottomSheet.open(SelectCategoryComponent, {disableClose: true}).afterDismissed().pipe(tap(console.info)), this.userService.getUserObservable().pipe(
      filter((value) => !!value),
    )])
      .pipe(
        switchMap(([categories, user]) => {
          console.info(categories);
          return this.gameQueryService.createNew(user._id, categories)
        }),
        takeUntilDestroyed(this.destroyRef)
      ).subscribe((res) => {
      this.wordsToGuess = res.words;
      this.game = res.game;
      this.startStage()
    })
  }

  public ngOnDestroy() {
    this.stopTimer();
    this.drawingService.wordToDraw = undefined;
  }

  private startStage(status?: 'success' | 'fail'): void {
    if (this.gameStage >= this.wordsToGuess.length) {
      this.game.completed = true;
      // Update the game to trigger score calculation on backend
      this.gameQueryService.update(this.game).pipe(
        tap(updatedGame => {
          // Update local game object with calculated scores
          if (updatedGame) {
            this.game = updatedGame;
          }
        }),
        // Refresh user data to get updated statistics after game completion
        switchMap(() => this.userService.refreshUser()),
        takeUntilDestroyed(this.destroyRef),
      ).subscribe(() => {
        this.router.navigate(['final-result', this.game._id]);
      });
    } else {
      // Get the previous round score if available
      const previousRoundScore = status && this.gameStage > 0 && this.game.rounds[this.gameStage - 1] ?
        this.game.rounds[this.gameStage - 1]?.roundScore : undefined;

      this._bottomSheet.open(RoundStartComponent, {
        data: {
          wordToDraw: status ? this.wordsToGuess[this.gameStage].label : this.wordsToGuess[0].label,
          status,
          gameSize: this.wordsToGuess.length,
          gameStage: this.gameStage + 1,
          roundScore: previousRoundScore
        }
      })
        .afterDismissed()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(() => {
          this.clearCanvasService.clearCanvas()
          this.lastDraw = [];
          this.startTimer(20);
          this.drawingService.wordToDraw = this.wordsToGuess[this.gameStage].label;
          this.startTime = new Date();
        });
    }
  }

  private startTimer(timerSize: number): void {
    this.stopTimer();
    this.drawingService.drawingTimerValue = timerSize;
    this.timerInterval = setInterval(() => {
      this.drawingService.drawingTimerValue--;
      if (this.drawingService.drawingTimerValue === 0) {
        this.stopTimer();
        this.game.rounds[this.gameStage].result.success = false;
        this.game.rounds[this.gameStage].result.timeMs = new Date().getTime() - this.startTime.getTime();
        this.game.rounds[this.gameStage].attempts = this.game.rounds[this.gameStage].attempts ?? [];

        this.drawingQueryService.update(this.game.rounds[this.gameStage].drawing, this.lastDraw)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe()
        this.gameStage++;
        this.startStage('fail');
      }
    }, 1000);
  }

  private stopTimer(): void {
    clearInterval(this.timerInterval);
    this.drawingService.drawingTimerValue = 0;
  }

  protected drawMatrix(matrix: number[][]): void {
    this.lastDraw = matrix;
    this.aiQueryService.guessDrawing(matrix)
      .pipe(
        tap(aiResponse => {
          this.game.rounds[this.gameStage].attempts = this.game.rounds[this.gameStage].attempts ?? [];
          const attempt: Attempt = {
            attemptNumber: (this.game.rounds[this.gameStage].attempts?.length || 0) + 1,
            timestamp: new Date().toISOString(),
            prediction: aiResponse.prediction,
            confidence: aiResponse.confidence
          };
          this.game.rounds[this.gameStage].attempts!.push(attempt);
        }),
        filter((res) => res.prediction === this.wordsToGuess[this.gameStage].label && res.confidence > 0.9),
        switchMap(() => {
          this.stopTimer();
          this.game.rounds[this.gameStage].result.timeMs = new Date().getTime() - this.startTime.getTime();
          this.game.rounds[this.gameStage].result.success = true;
          this.gameStage++;
          this.startStage('success');
          return this.drawingQueryService.update(this.game.rounds[this.gameStage - 1].drawing, this.lastDraw)
        }),
        takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {

      });
  }
}

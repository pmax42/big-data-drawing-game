import {Component, DestroyRef, inject, input, OnInit} from '@angular/core';
import {CompleteGame, GameQueryService} from '../../service/game-query.service';
import {AsyncPipe,} from '@angular/common';
import {map, Observable, tap} from 'rxjs';
import {
  MatCard, MatCardActions,
  MatCardContent,
  MatCardHeader,
  MatCardImage,
  MatCardTitle
} from '@angular/material/card';
import {ClassWordPipe} from '../../pipe/class-word.pipe';
import {MatrixService} from '../../service/matrix.service';
import {DrawingQueryService} from '../../service/drawing-query.service';
import {MatProgressSpinner} from '@angular/material/progress-spinner';
import {MatButton, MatButtonModule, MatIconButton} from '@angular/material/button';
import {RouterLink} from '@angular/router';
import {UserService} from '../../service/user.service';
import {UserQueryService} from '../../service/user-query.service';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {MatIcon} from '@angular/material/icon';
import {MatBottomSheet} from '@angular/material/bottom-sheet';
import {RulesComponent} from './rules/rules.component';


@Component({
  selector: 'bdp-final-result',
  imports: [
    AsyncPipe,
    MatCard,
    MatCardHeader,
    MatCardImage,
    MatCardContent,
    MatCardTitle,
    ClassWordPipe,
    MatProgressSpinner,
    MatCardActions,
    MatButtonModule,
    RouterLink,
    MatIcon,
  ],
  templateUrl: './final-result.component.html',
  styleUrl: './final-result.component.scss'
})
export default class FinalResultComponent implements OnInit {
  public gameId = input.required<string>({alias: 'id'});

  private readonly gameQueryService = inject(GameQueryService);
  private readonly drawingQueryService = inject(DrawingQueryService);
  private readonly matrixService = inject(MatrixService);
  private readonly userService = inject(UserService);
  private readonly userQueryService = inject(UserQueryService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly _bottomSheet = inject(MatBottomSheet);

  protected game$!: Observable<CompleteGame>;
  protected totalSuccessfulRounds = 0;
  protected totalRound = 0;
  protected totalGameScore = 0;
  protected imgUrlByRound: Observable<string>[] = [];

  public ngOnInit() {
    this.game$ = this.gameQueryService.get(this.gameId()).pipe(tap(game => {
      this.totalSuccessfulRounds = game.rounds.reduce(
        (acc, round) => acc + (round.result.success ? 1 : 0), 0);
      this.totalGameScore = game.gameScore || 0;
      game.rounds.forEach((round) => {
        this.imgUrlByRound.push(
          this.drawingQueryService.get(round.drawing as string)
            .pipe(
              map((drawing) => this.matrixService.matrixToImage(drawing))
            )
        );
      })
      this.totalRound = game.rounds.length;
    }));
  }

  protected changeProfilePicture(id: string): void {
    let user = this.userService.getUser()
    if (user) {
      user.profilePicture = id;
      this.userQueryService.update(user._id, user)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((user) => {
          this.userService.setUser(user);
        });
    }
  }

  protected openRules(): void {
    this._bottomSheet.open(RulesComponent)
  }
}

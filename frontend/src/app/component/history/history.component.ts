import {Component, inject} from '@angular/core';
import {UserService} from '../../service/user.service';
import {Game, GameQueryService, Round} from '../../service/game-query.service';
import {
  MatCell,
  MatCellDef,
  MatColumnDef,
  MatHeaderCell,
  MatHeaderCellDef,
  MatHeaderRow, MatHeaderRowDef, MatRow, MatRowDef,
  MatTable
} from '@angular/material/table';
import {filter, Observable, switchMap} from 'rxjs';
import {DateFormatterPipe} from '../../pipe/date-formatter.pipe';
import {Router} from '@angular/router';
import {MatCard} from "@angular/material/card";
import {AsyncPipe} from "@angular/common";
import {MatDivider} from "@angular/material/divider";

@Component({
  selector: 'bdp-history',
    imports: [
        DateFormatterPipe,
        MatCard,
        AsyncPipe,
        MatDivider
    ],
  templateUrl: './history.component.html',
  styleUrl: './history.component.scss'
})
export default class HistoryComponent {
  private readonly userService = inject(UserService);
  private readonly gameQueryService = inject(GameQueryService);
  private readonly router = inject(Router);
  protected readonly games$: Observable<Game[]> = this.userService.getUserObservable().pipe(
    filter((value) => !!value),
    switchMap(value => {
        return this.gameQueryService.getByUser(value._id)
      }
    ));
  protected getSuccess(rounds: Round[]):string {
    const totalScore = rounds.reduce(
      (acc, round) => acc + (round.result.success ? 1 : 0), 0);
    return totalScore + '/' + rounds.length;
  }

  protected getGameScore(game: Game): string {
    return game.gameScore ? `${game.gameScore} pts` : 'N/A';
  }

  protected viewGameDetail(game: Game):void{
    this.router.navigate(['final-result',game._id]);
  }
}

import {Component, inject} from '@angular/core';
import {MatFabButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {DataVisualisationQueryService} from '../../service/data-visualisation-query.service';
import {MatCard, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {AsyncPipe} from '@angular/common';
import {MatDivider} from '@angular/material/divider';
import {RouterLink} from '@angular/router';

@Component({
  selector: 'bdp-home',
  imports: [
    MatIcon,
    MatFabButton,
    MatCard,
    MatCardHeader,
    MatCardContent,
    AsyncPipe,
    MatDivider,
    MatCardTitle,
    RouterLink
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export default class HomeComponent {
  private readonly dataVisualisationQueryService = inject(DataVisualisationQueryService);
  protected readonly leaderboard$ = this.dataVisualisationQueryService.getLeaderboard();
}

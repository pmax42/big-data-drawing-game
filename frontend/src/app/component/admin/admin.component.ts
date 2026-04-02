import {Component, inject} from '@angular/core';
import 'echarts-wordcloud';
import {NgxEchartsDirective} from 'ngx-echarts';
import {WordQueryService} from '../../service/word-query.service';
import {map, startWith, switchMap, combineLatest} from 'rxjs';
import {AsyncPipe} from '@angular/common';
import {classWordMap, categoryMap} from '../../pipe/class-word.pipe';
import {
  MatCard,
  MatCardContent,
  MatCardHeader,
  MatCardTitle
} from '@angular/material/card';
import {FormControl, FormGroup, ReactiveFormsModule} from '@angular/forms';
import {MatSlideToggle} from '@angular/material/slide-toggle';
import {AiQueryService} from '../../service/ai-query.service';
import {MatFormField, MatLabel} from '@angular/material/input';
import {MatSelect} from '@angular/material/select';
import {MatOption} from '@angular/material/core';
import {DataVisualisationQueryService} from '../../service/data-visualisation-query.service';
import {EChartsCoreOption} from 'echarts';
import {CategoryPipe} from '../../pipe/category.pipe';

@Component({
  selector: 'bdp-admin',
  imports: [
    NgxEchartsDirective,
    AsyncPipe,
    MatCard,
    MatCardContent,
    MatCardHeader,
    MatCardTitle,
    MatSlideToggle,
    ReactiveFormsModule,
    MatOption,
    MatSelect,
    MatFormField,
    MatLabel,
    CategoryPipe,
  ],
  templateUrl: './admin.component.html',  styleUrl: './admin.component.scss'
})
export default class AdminComponent {
  private readonly dataVisualisationService = inject(DataVisualisationQueryService)
  protected readonly wordCloud$ = inject(WordQueryService).getAll().pipe(
    switchMap((data) => this.adminForm.controls.cloudWordBest.valueChanges.pipe(
      startWith(true),
      map((best) => ({
        data,
        best
      })))),
    map((res) => {
      const data = res.data
      return {
        tooltip: {},
        series: [{
          type: 'wordCloud',
          gridSize: 2,
          sizeRange: [25, 75],
          rotationRange: [0, 0],
          drawOutOfBound: true,
          textStyle: {
            color: function () {
              return 'rgb(' + [
                Math.round(Math.random() * 160),
                Math.round(Math.random() * 160),
                Math.round(Math.random() * 160)
              ].join(',') + ')';
            }
          },
          emphasis: {
            textStyle: {
              shadowBlur: 10,
              shadowColor: '#333'
            }
          },
          data: data.filter((word) => word.metrics.successRate > 0).map((word) => {
            return {
              name: classWordMap[word.label],
              value: res.best ? (word.metrics.successRate * 100).toFixed(2) : (100 - word.metrics.successRate * 100).toFixed(2)
            }
          })
        }]
      }
    }))

  protected readonly performanceFiltersForm = new FormGroup({
    categoryFilter: new FormControl<string | null>(null),
    playerFilter: new FormControl<string | null>(null),
    timePeriod: new FormControl<number>(30)
  });  // Options disponibles pour les filtres
  protected readonly categoryOptions = Object.keys(categoryMap); // ['Animal', 'Nourriture', 'Véhicule', 'Corps', 'Objet', 'Divers']
  protected readonly timePeriodOptions = [
    { value: 7, label: '7 derniers jours' },
    { value: 30, label: '30 derniers jours' },
    { value: 90, label: '90 derniers jours' }
  ];

  // Liste des joueurs pour les filtres
  protected readonly playersList$ = this.dataVisualisationService.getPlayersList();


  protected readonly flop5$ = inject(WordQueryService).getFlop5().pipe(map((data) => {
    return {
      xAxis: {
        name: "Mots",
        type: 'category',
        data: data.map((word) => classWordMap[word.label])
      },
      yAxis: {
        name: "Taux d'échec",
        type: 'value'
      },
      series: [
        {
          data: data.map((word) => (100 - word.metrics.successRate * 100).toFixed(2)),
          type: 'bar',
          color: '#005cbb'
        }
      ]
    }
  }));

  protected readonly modelAccuracy$ = inject(AiQueryService).stats().pipe(map((data) => {
    return {
      tooltip: {
        trigger: 'axis'
      },
      legend: {
        data: ['Train', 'Test']
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: data.map((stat) => stat.Epoch)
      },
      yAxis: {
        name: 'Accuracy (%)',
        type: 'value',
        min: 50,
      },
      series: [
        {
          name: 'Train',
          type: 'line',
          color: '#90caf9',
          data: data.map((stat) => stat["Train Acc"].toFixed(2)),
        },
        {
          name: 'Test',
          type: 'line',
          color: '#005cbb',
          data: data.map((stat) => stat["Val Acc"].toFixed(2)),
        }
      ]
    }
  }));

  protected readonly adminForm = new FormGroup({
    cloudWordBest: new FormControl(true)
  })

  protected readonly timeEvolutionOption$ = combineLatest([
    this.performanceFiltersForm.controls.timePeriod.valueChanges.pipe(startWith(30)),
    this.performanceFiltersForm.controls.categoryFilter.valueChanges.pipe(startWith(null)),
    this.performanceFiltersForm.controls.playerFilter.valueChanges.pipe(startWith(null))
  ]).pipe(
    switchMap(([timePeriod, category, player]) =>
      this.dataVisualisationService.getModelPerformanceOverTime(timePeriod ?? 30, category!, player!)
    ),
    map((data) => {
      const dates = data.map(item => item.date);
      const successRates = data.map(item => (item.successRate * 100).toFixed(1));

      return {
        title: {
          text: 'Évolution du taux de réussite dans le temps',
          left: 'center'
        },
        tooltip: {
          trigger: 'axis',
          formatter: (params: any) => {
            const item = params[0];
            const dayData = data.find(d => d.date === item.name);
            return `<b>${item.name}</b><br/>
                    Taux de réussite: ${item.value}%<br/>
                    Parties: ${dayData?.totalGames || 0}<br/>
                    Rounds totaux: ${dayData?.totalRounds || 0}<br/>
                    Rounds réussis: ${dayData?.successfulRounds || 0}`;
          }
        },
        xAxis: {
          type: 'category',
          data: dates,
          axisLabel: {
            rotate: 45
          }
        },
        yAxis: {
          type: 'value',
          name: 'Taux de réussite (%)',
          min: 0,
          max: 100
        },
        series: [{
          name: 'Taux de réussite',
          type: 'line',
          data: successRates,
          smooth: true,
          itemStyle: {
            color: '#005cbb',
          },
          areaStyle: {
            color: '#0d64bd',
          },
          label: {
            show: false
          }
        }]
      } as EChartsCoreOption;
    })
  );
}

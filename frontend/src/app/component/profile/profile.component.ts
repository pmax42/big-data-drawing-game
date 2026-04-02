import {Component, inject} from '@angular/core';
import {NgxEchartsDirective} from "ngx-echarts";
import {EChartsCoreOption} from "echarts";
import {UserService} from "../../service/user.service";
import {UserQueryService} from '../../service/user-query.service';
import {combineLatest, filter, of, switchMap} from "rxjs";
import {MatCard, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {AsyncPipe} from '@angular/common';
import {User} from '../../service/user-query.service';
import * as echarts from 'echarts/core';
import { TitleComponent, LegendComponent, TooltipComponent } from 'echarts/components';
import { PieChart, BarChart } from 'echarts/charts';
import { CanvasRenderer } from 'echarts/renderers';
import { TwoDecimalPipe } from '../../pipe/two-decimal.pipe';
import {MatIcon} from '@angular/material/icon';

echarts.use([TitleComponent, LegendComponent, TooltipComponent, PieChart, BarChart, CanvasRenderer]);

@Component({
    selector: 'bdp-profile',
    imports: [
        NgxEchartsDirective,
        MatCard,
        MatCardHeader,
        MatCardTitle,
        MatCardContent,
        AsyncPipe,
        TwoDecimalPipe,
    ],
    templateUrl: './profile.component.html',
    styleUrl: './profile.component.scss'
})
export default class ProfileComponent {
    private readonly userService = inject(UserService);
    private readonly userQueryService = inject(UserQueryService);

    protected user$ = this.userService.getUserObservable().pipe(
        filter((user): user is User => !!user)
    );
    protected averages$ = this.userQueryService.getAverages();

    protected options: EChartsCoreOption = {};    protected trackingOptions: EChartsCoreOption = {
        title: {
            text: 'Comparaison des scores',
            left: 'center',
            textStyle: { fontSize: 16 }
        },
        tooltip: {
            trigger: 'axis',
            formatter: (params: any) => {
                let result = `${params[0].name}<br/>`;
                params.forEach((param: any) => {
                    const formattedValue = typeof param.value === 'number' ? param.value.toFixed(2) : param.value;
                    result += `${param.seriesName}: ${formattedValue}<br/>`;
                });
                return result;
            }
        },
        legend: { data: ['Vous', 'Moyenne des joueurs'], top: 30 },        xAxis: {
            type: 'category',
            data: ['Meilleur score', 'Score moyen'],
            axisLabel: { fontSize: 12 }
        },
        yAxis: {
            type: 'value',
            axisLabel: {
                formatter: (value: number) => value.toFixed(2)
            }
        },
        series: [            {
                name: 'Vous',
                type: 'bar',
                data: [0, 0],
                itemStyle: { color: '#1976d2' },
                label: {
                    show: true,
                    position: 'top',
                    formatter: (params: any) => params.value.toFixed(2)
                }
            },
            {
                name: 'Moyenne des joueurs',
                type: 'bar',
                data: [0, 0],
                itemStyle: { color: '#90caf9' },
                label: {
                    show: true,
                    position: 'top',
                    formatter: (params: any) => params.value.toFixed(2)
                }
            }
        ]
    };

    constructor() {
        combineLatest([this.user$, this.averages$]).subscribe(([user, averages]) => {
            const stats = user.stats;            // Create a simple chart showing user statistics
            const successfulRounds = stats?.totalSuccessfulRounds || 0;
            const totalRounds = stats?.totalRoundsPlayed || 0;
            const failedRounds = totalRounds - successfulRounds;

            this.options = {
                title: {
                    text: 'Mes Statistiques',
                    left: 'center'
                },
                tooltip: {
                    trigger: 'item',
                    formatter: (params: any) => {
                        const percentage = totalRounds > 0 ? ((params.value / totalRounds) * 100).toFixed(1) : '0.0';
                        return `${params.name}<br/>${params.value} rounds (${percentage}%)`;
                    }
                },
                legend: {
                    orient: 'vertical',
                    left: 'left',
                },
                series: [
                    {
                        name: 'Statistiques',
                        type: 'pie',
                        radius: '50%',
                        data: [
                            { value: successfulRounds, name: 'Rounds réussis', itemStyle: {color: '#005cbb'} },
                            { value: failedRounds, name: 'Rounds ratés', itemStyle: {color: '#90caf9'}, }
                        ],
                        label: {
                            formatter: (params: any) => {
                                const percentage = totalRounds > 0 ? ((params.value / totalRounds) * 100).toFixed(1) : '0.0';
                                return `${params.name}\n${params.value} (${percentage}%)`;
                            }
                        },
                        emphasis: {
                            itemStyle: {
                                shadowBlur: 10,
                                shadowOffsetX: 0,
                                shadowColor: 'rgba(0, 0, 0, 0.5)'
                            }
                        }
                    }
                ]
            };// Update trackingOptions with real user stats and averages if available
            this.trackingOptions = {
                ...this.trackingOptions,
                series: [                    {
                        name: 'Vous',
                        type: 'bar',
                        data: [
                            Number((stats?.highScore || 0).toFixed(2)),
                            Number((stats?.averageScorePerGame || 0).toFixed(2))
                        ],
                        itemStyle: { color: '#1976d2' },
                        label: {
                            show: true,
                            position: 'top',
                            formatter: (params: any) => params.value.toFixed(2)
                        }
                    },
                    {
                        name: 'Moyenne des joueurs',
                        type: 'bar',
                        data: [
                            Number((averages?.highScore || 0).toFixed(2)),
                            Number((averages?.averageScorePerGame || 0).toFixed(2))
                        ],
                        itemStyle: { color: '#90caf9' },
                        label: {
                            show: true,
                            position: 'top',
                            formatter: (params: any) => params.value.toFixed(2)
                        }
                    }
                ]
            } as EChartsCoreOption; // <--- force new object reference
        });
    }
}

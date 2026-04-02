import {Component, inject} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {TopBarComponent} from './component/top-bar/top-bar.component';
import {UserService} from './service/user.service';
import {provideEchartsCore} from 'ngx-echarts';
import * as echarts from 'echarts/core';
import {BarChart, LineChart} from 'echarts/charts';
import {GridComponent, LegendComponent, TitleComponent, TooltipComponent,} from 'echarts/components';
import {CanvasRenderer} from 'echarts/renderers';
import {environment} from '../environments/environment';

echarts.use([BarChart, GridComponent, TooltipComponent, CanvasRenderer, TitleComponent, LineChart, LegendComponent]);

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, TopBarComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  providers: [
    provideEchartsCore({echarts}),
  ]
})
export class AppComponent {
  private userService = inject(UserService).initUser()
}

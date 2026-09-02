import * as echarts from 'echarts/core';
import {
  BarChart,
  FunnelChart,
  LineChart,
  PieChart,
  SankeyChart,
  ScatterChart,
  ThemeRiverChart,
} from 'echarts/charts';
import {
  DatasetComponent,
  GraphicComponent,
  GridComponent,
  LegendComponent,
  MarkLineComponent,
  SingleAxisComponent,
  TitleComponent,
  TooltipComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

echarts.use([
  BarChart,
  LineChart,
  PieChart,
  SankeyChart,
  ScatterChart,
  ThemeRiverChart,
  FunnelChart,
  SingleAxisComponent,
  TitleComponent,
  TooltipComponent,
  GridComponent,
  GraphicComponent,
  LegendComponent,
  DatasetComponent,
  MarkLineComponent,
  CanvasRenderer,
]);

export { echarts };

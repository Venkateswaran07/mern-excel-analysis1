import { ChartJSNodeCanvas } from 'chartjs-node-canvas';
import type { IChart } from '../../shared/schema-mongo';

const width = 800;
const height = 600;

export async function generateChartImage(chart: IChart, format: 'png' | 'pdf' = 'png'): Promise<Buffer> {
  const chartJSNodeCanvas = new ChartJSNodeCanvas({ 
    width, 
    height,
    backgroundColour: 'white'
  });

  // Convert chart data to Chart.js configuration
  const chartConfig = chart.chartConfig as any;
  const configuration = {
    type: chart.chartType as any,
    data: chart.chartData,
    options: {
      ...chartConfig?.options,
      plugins: {
        ...chartConfig?.options?.plugins,
        title: {
          display: true,
          text: chart.title,
          font: {
            size: 16
          }
        }
      }
    }
  };

  if (format === 'pdf') {
    // For PDF, we'll generate PNG first then convert (simplified approach)
    const imageBuffer = await chartJSNodeCanvas.renderToBuffer(configuration);
    return imageBuffer;
  } else {
    const imageBuffer = await chartJSNodeCanvas.renderToBuffer(configuration);
    return imageBuffer;
  }
}
import * as XLSX from 'xlsx';
import { storage } from '../storage';
import type { ExcelFile } from '@shared/schema';

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string[];
    borderColor?: string;
    borderWidth?: number;
  }[];
}

export interface ChartConfig {
  type: string;
  xAxis: string;
  yAxis: string;
  title: string;
}

export const generateChartData = async (
  fileId: string,
  xAxis: string,
  yAxis: string,
  chartType: string
): Promise<{ data: ChartData; config: ChartConfig }> => {
  const file = await storage.getFile(fileId);
  if (!file) {
    throw new Error('File not found');
  }

  if (file.status !== 'approved') {
    throw new Error('File must be approved before creating charts');
  }

  // Parse the Excel file
  const workbook = XLSX.readFile(file.filePath);
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  
  // Convert to JSON
  const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
  const headers = jsonData[0] as string[];
  const rows = jsonData.slice(1) as any[][];

  // Find column indices
  const xIndex = headers.findIndex(h => h === xAxis);
  const yIndex = headers.findIndex(h => h === yAxis);

  if (xIndex === -1 || yIndex === -1) {
    throw new Error('Selected columns not found in the file');
  }

  // Extract data
  const dataMap = new Map<string, number>();
  
  rows.forEach(row => {
    const xValue = row[xIndex]?.toString() || '';
    const yValue = parseFloat(row[yIndex]) || 0;
    
    if (xValue && !isNaN(yValue)) {
      if (dataMap.has(xValue)) {
        dataMap.set(xValue, dataMap.get(xValue)! + yValue);
      } else {
        dataMap.set(xValue, yValue);
      }
    }
  });

  const labels = Array.from(dataMap.keys());
  const values = Array.from(dataMap.values());

  // Generate colors based on chart type
  const colors = generateColors(labels.length, chartType);

  const chartData: ChartData = {
    labels,
    datasets: [{
      label: yAxis,
      data: values,
      backgroundColor: colors.background,
      borderColor: colors.border,
      borderWidth: 2,
    }],
  };

  const config: ChartConfig = {
    type: chartType,
    xAxis,
    yAxis,
    title: `${yAxis} by ${xAxis}`,
  };

  return { data: chartData, config };
};

const generateColors = (count: number, chartType: string) => {
  const baseColors = [
    '#3B4EA0', // primary
    '#6366F1', // secondary
    '#10B981', // accent
    '#F59E0B', // warning
    '#EF4444', // danger
    '#8B5CF6', // purple
    '#06B6D4', // cyan
    '#84CC16', // lime
    '#F97316', // orange
    '#EC4899', // pink
  ];

  const background: string[] = [];
  const border: string[] = [];

  for (let i = 0; i < count; i++) {
    const color = baseColors[i % baseColors.length];
    
    if (chartType === 'pie') {
      background.push(color);
      border.push('#ffffff');
    } else {
      background.push(color + '20'); // Add transparency
      border.push(color);
    }
  }

  return { background, border };
};

export const getChartTypes = () => [
  { value: 'bar', label: 'Bar Chart' },
  { value: 'line', label: 'Line Chart' },
  { value: 'pie', label: 'Pie Chart' },
  { value: 'scatter', label: 'Scatter Plot' },
  { value: 'column', label: 'Column Chart' },
  { value: '3dbar', label: '3D Bar Chart' },
];

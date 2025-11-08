import { ChartData } from '../types';

// Type definitions for chart transformation
interface ChartSpec {
  chart_type: 'bar' | 'line' | 'pie';
  x_field: string;
  y_field: string;
  highlight_logic?: {
    method: 'top_n' | 'bottom_n' | 'specific_value' | 'none';
    value: number;
  };
  default_filters?: Record<string, any>;
}

interface RawDataPoint {
  [key: string]: string | number;
}

// Color constants
const HIGHLIGHT_COLOR = 'rgba(59, 130, 246, 0.8)'; // Blue
const NORMAL_COLOR = 'rgba(156, 163, 175, 0.6)'; // Gray
const HIGHLIGHT_BORDER = 'rgba(59, 130, 246, 1)';
const NORMAL_BORDER = 'rgba(156, 163, 175, 0.8)';

const PIE_COLORS = [
  'rgba(59, 130, 246, 0.8)',   // Blue
  'rgba(16, 185, 129, 0.8)',   // Green
  'rgba(251, 191, 36, 0.8)',   // Yellow
  'rgba(239, 68, 68, 0.8)',    // Red
  'rgba(139, 92, 246, 0.8)',   // Purple
  'rgba(236, 72, 153, 0.8)',   // Pink
  'rgba(14, 165, 233, 0.8)',   // Sky
  'rgba(234, 88, 12, 0.8)',    // Orange
];

/**
 * Determines which data points should be highlighted based on the highlight logic
 */
function getHighlightedIndices(
  values: number[],
  highlightLogic?: ChartSpec['highlight_logic']
): Set<number> {
  const indices = new Set<number>();

  if (!highlightLogic || highlightLogic.method === 'none') {
    return indices;
  }

  const { method, value } = highlightLogic;

  if (method === 'top_n') {
    // Find indices of top N values
    const sortedIndices = values
      .map((val, idx) => ({ val, idx }))
      .sort((a, b) => b.val - a.val)
      .slice(0, value)
      .map(item => item.idx);
    sortedIndices.forEach(idx => indices.add(idx));
  } else if (method === 'bottom_n') {
    // Find indices of bottom N values
    const sortedIndices = values
      .map((val, idx) => ({ val, idx }))
      .sort((a, b) => a.val - b.val)
      .slice(0, value)
      .map(item => item.idx);
    sortedIndices.forEach(idx => indices.add(idx));
  } else if (method === 'specific_value') {
    // Find indices where value matches
    values.forEach((val, idx) => {
      if (val === value) {
        indices.add(idx);
      }
    });
  }

  return indices;
}

/**
 * Transforms raw chart data from webhook response into Chart.js compatible format
 */
export function transformChartData(
  chartSpec: ChartSpec,
  rawData: RawDataPoint[]
): ChartData {
  console.log('Transforming chart data...');
  console.log('Chart type:', chartSpec.chart_type);
  console.log('X field:', chartSpec.x_field);
  console.log('Y field:', chartSpec.y_field);
  console.log('Data points:', rawData.length);

  const labels: string[] = [];
  const values: number[] = [];

  rawData.forEach((point, index) => {
    const xValue = point[chartSpec.x_field];
    const yValue = point[chartSpec.y_field];

    if (xValue !== undefined && yValue !== undefined) {
      labels.push(String(xValue));
      const numValue = typeof yValue === 'number' ? yValue : parseFloat(String(yValue));
      values.push(numValue);
      console.log(`  [${index}] ${xValue}: ${numValue}`);
    }
  });

  const highlightedIndices = getHighlightedIndices(values, chartSpec.highlight_logic);

  if (highlightedIndices.size > 0) {
    console.log('Highlighted indices:', Array.from(highlightedIndices));
  }

  const backgroundColor = values.map((_, index) => {
    if (chartSpec.chart_type === 'pie') {
      return highlightedIndices.has(index)
        ? HIGHLIGHT_COLOR
        : PIE_COLORS[index % PIE_COLORS.length];
    }
    return highlightedIndices.has(index) ? HIGHLIGHT_COLOR : NORMAL_COLOR;
  });

  const borderColor = values.map((_, index) => {
    if (chartSpec.chart_type === 'line') {
      return highlightedIndices.has(index) ? HIGHLIGHT_BORDER : NORMAL_BORDER;
    }
    return 'rgba(0, 0, 0, 0.1)';
  });

  const datasetLabel = chartSpec.y_field
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  // Detect currency based on y_field name
  const currencyKeywords = ['amount', 'price', 'revenue', 'sales', 'total_sales', 'value'];
  const yFieldLower = chartSpec.y_field.toLowerCase();
  const isCurrency = currencyKeywords.some(keyword => yFieldLower.includes(keyword));

  const result: ChartData = {
    chart_type: chartSpec.chart_type,
    labels,
    datasets: [
      {
        label: datasetLabel,
        data: values,
        backgroundColor,
        borderColor,
        borderWidth: chartSpec.chart_type === 'line' ? 3 : 2,
      },
    ],
    is_currency: isCurrency,
  };

  console.log('Chart transformation complete');
  return result;
}

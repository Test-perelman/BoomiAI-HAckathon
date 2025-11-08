import { ApiResponse, ChartData } from '../types';
import { transformChartData } from './chartTransform';

interface WebhookResponseItem {
  text?: string;
  chart_spec?: {
    chart_type: 'bar' | 'line' | 'pie';
    x_field: string;
    y_field: string;
    highlight_logic?: {
      method: 'top_n' | 'bottom_n' | 'specific_value' | 'none';
      value: number;
    };
    default_filters?: Record<string, any>;
  };
  chart_data?: Array<Record<string, string | number>>;
  json?: {
    text?: string;
  };
}

export function parseWebhookResponse(data: unknown): ApiResponse {
  console.log('=== PARSING WEBHOOK RESPONSE ===');
  console.log('Data type:', typeof data);
  console.log('Is array:', Array.isArray(data));

  try {
    if (Array.isArray(data)) {
      console.log('Response is an array with', data.length, 'items');
      return parseArrayResponse(data);
    }

    if (data && typeof data === 'object') {
      console.log('Response is an object');
      return parseObjectResponse(data);
    }

    console.error('Unexpected response format:', data);
    throw new Error('Invalid webhook response format');
  } catch (error) {
    console.error('=== ERROR IN PARSER ===');
    console.error('Error:', error);
    console.error('Original data:', JSON.stringify(data, null, 2));
    throw error;
  }
}

function parseArrayResponse(data: any[]): ApiResponse {
  if (data.length === 0) {
    throw new Error('Empty array response from webhook');
  }

  let textContent = '';
  let chartData: ChartData | null = null;

  console.log('Parsing array with', data.length, 'items');

  for (let i = 0; i < data.length; i++) {
    const item = data[i];
    console.log(`Item ${i}:`, JSON.stringify(item, null, 2));

    if (!item || typeof item !== 'object') {
      console.log(`  Skipping item ${i}: not an object`);
      continue;
    }

    // Extract text content (prioritize items without chart_spec)
    if (item.text && typeof item.text === 'string') {
      if (!item.chart_spec && !item.chart_data) {
        // This is a text-only item
        textContent = item.text;
        console.log(`  Found text-only content in item ${i}:`, textContent.substring(0, 100) + '...');
      } else if (!textContent) {
        // Fallback: use text even if chart data is present
        textContent = item.text;
        console.log(`  Using text from item ${i} with chart:`, textContent.substring(0, 100) + '...');
      }
    }

    // Extract chart data
    if (item.chart_spec && item.chart_data && Array.isArray(item.chart_data)) {
      console.log(`  Found chart data in item ${i}`);
      console.log('  Chart spec:', JSON.stringify(item.chart_spec, null, 2));
      console.log('  Chart data points:', item.chart_data.length);
      try {
        chartData = transformChartData(item.chart_spec, item.chart_data);
        console.log('  Chart transformed successfully');
      } catch (error) {
        console.error('=== CHART TRANSFORMATION ERROR ===');
        console.error('Error:', error);
        if (error instanceof Error) {
          console.error('Message:', error.message);
          console.error('Stack:', error.stack);
        }
        // Don't throw - continue and return text at least
        console.warn('Continuing without chart data due to transformation error');
      }
    }
  }

  // Fallback text extraction if still not found
  if (!textContent) {
    console.log('No text found in primary pass, trying fallbacks...');
    const firstItem = data[0];
    if (firstItem.json && firstItem.json.text) {
      textContent = firstItem.json.text;
      console.log('Using fallback: json.text');
    } else if (firstItem.text) {
      textContent = firstItem.text;
      console.log('Using fallback: first item text');
    } else {
      console.error('No text content found anywhere in response');
      console.error('First item keys:', Object.keys(firstItem));
      throw new Error('No text content found in array response');
    }
  }

  console.log('Final parsed result:', {
    hasText: !!textContent,
    textLength: textContent.length,
    hasChart: !!chartData,
  });

  return {
    text: textContent,
    chart_data: chartData,
  };
}

function parseObjectResponse(data: any): ApiResponse {
  if (data.text && typeof data.text === 'string') {
    console.log('Found text in object');
    return {
      text: data.text,
      chart_data: data.chart_data || null,
    };
  }

  if (data.json && data.json.text) {
    console.log('Found text in json property');
    return {
      text: data.json.text,
      chart_data: data.chart_data || null,
    };
  }

  throw new Error('No text content found in object response');
}

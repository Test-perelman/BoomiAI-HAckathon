export interface ChatMessage {
  id: string;
  session_id: string;
  role: 'user' | 'assistant';
  message_text: string;
  chart_data?: ChartData | null;
  created_at: string;
  input_type?: 'text' | 'voice_raw';
  transcribed_text?: string;
}

export interface HighlightLogic {
  method: 'top_n' | 'bottom_n' | 'specific_value' | 'none';
  value: number;
}

export interface DefaultFilters {
  date_range?: string | null;
  category?: string | null;
  [key: string]: string | null | undefined;
}

export interface ChartSpec {
  chart_type: 'bar' | 'line' | 'pie';
  x_field: string;
  y_field: string;
  highlight_logic?: HighlightLogic | null;
  default_filters?: DefaultFilters | null;
}

export interface RawChartDataPoint {
  [key: string]: string | number;
}

export interface ChartData {
  chart_type: 'bar' | 'line' | 'pie';
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
  }[];
  is_currency?: boolean; 
}

export interface ChatSession {
  id: string;
  session_id: string;
  created_at: string;
  updated_at: string;
  is_active?: boolean;
  ended_at?: string | null;
}

export interface ApiResponse {
  text: string;
  chart_data?: ChartData | null;
  input_type?: 'text' | 'voice_raw';
  transcribed_text?: string;
}

export interface StructuredResponseItem {
  text?: string;
  chart_spec?: ChartSpec;
  chart_data?: RawChartDataPoint[];
}

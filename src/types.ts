export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export interface AIProvider {
  id: string;
  name: string;
  description: string;
  requiresKey: boolean;
  freeModels: string[];
  defaultModel: string;
}

export interface KaliTool {
  name: string;
  category: string;
  description: string;
  usage: string;
  example: string;
}

export interface CodeTemplate {
  language: string;
  name: string;
  code: string;
  description: string;
}

export interface QuickAction {
  id: string;
  label: string;
  prompt: string;
}

export interface ScreenAnalysis {
  dominantColor: string;
  isDarkMode: boolean;
  activityLevel: number;
  hasCodeLikeContent: boolean;
  hasErrorLikeContent: boolean;
  hasTerminalContent: boolean;
  changePercent: number;
  detectedText: string[];
  summary: string;
}

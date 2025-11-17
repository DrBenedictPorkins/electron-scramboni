// Shared types and interfaces

export interface IpcChannels {
  // Example IPC channels - expand as needed
  'app:version': () => Promise<string>;
  'window:minimize': () => void;
  'window:maximize': () => void;
  'window:close': () => void;
}

// API Types
export interface AnthropicConfig {
  apiKey: string;
  model?: string;
}

export interface OllamaConfig {
  baseUrl?: string;
  model?: string;
}

export interface ApiMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ApiResponse {
  content: string;
  model: string;
  usage?: {
    inputTokens: number;
    outputTokens: number;
  };
}

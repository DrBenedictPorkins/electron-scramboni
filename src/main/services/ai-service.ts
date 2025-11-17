import Anthropic from '@anthropic-ai/sdk';
import { Ollama } from 'ollama';
import axios from 'axios';
import type { ApiMessage, ApiResponse, AnthropicConfig, OllamaConfig } from '../../shared/types';

/**
 * AI Service - Demonstrates integration of Anthropic SDK and Ollama
 * This service can be used from the main process to interact with AI APIs
 */

export class AIService {
  private anthropic: Anthropic | null = null;
  private ollama: Ollama | null = null;

  /**
   * Initialize Anthropic SDK
   */
  initAnthropic(config: AnthropicConfig): void {
    this.anthropic = new Anthropic({
      apiKey: config.apiKey,
    });
  }

  /**
   * Initialize Ollama
   */
  initOllama(config: OllamaConfig = {}): void {
    this.ollama = new Ollama({
      host: config.baseUrl || 'http://localhost:11434',
    });
  }

  /**
   * Send a message to Anthropic Claude
   */
  async sendToAnthropic(
    messages: ApiMessage[],
    model: string = 'claude-3-5-sonnet-20241022'
  ): Promise<ApiResponse> {
    if (!this.anthropic) {
      throw new Error('Anthropic SDK not initialized. Call initAnthropic() first.');
    }

    const response = await this.anthropic.messages.create({
      model,
      max_tokens: 1024,
      messages: messages.map(msg => ({
        role: msg.role,
        content: msg.content,
      })),
    });

    const textContent = response.content.find(block => block.type === 'text');

    return {
      content: textContent && 'text' in textContent ? textContent.text : '',
      model: response.model,
      usage: {
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
      },
    };
  }

  /**
   * Send a message to Ollama
   */
  async sendToOllama(
    messages: ApiMessage[],
    model: string = 'llama2'
  ): Promise<ApiResponse> {
    if (!this.ollama) {
      throw new Error('Ollama not initialized. Call initOllama() first.');
    }

    const response = await this.ollama.chat({
      model,
      messages: messages.map(msg => ({
        role: msg.role,
        content: msg.content,
      })),
    });

    return {
      content: response.message.content,
      model,
    };
  }

  /**
   * Make a custom HTTP request using Axios
   */
  async makeHttpRequest<T = any>(
    url: string,
    options: {
      method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
      headers?: Record<string, string>;
      data?: any;
    } = {}
  ): Promise<T> {
    const response = await axios({
      url,
      method: options.method || 'GET',
      headers: options.headers,
      data: options.data,
    });

    return response.data;
  }

  /**
   * Check if Ollama is available
   */
  async checkOllamaAvailability(): Promise<boolean> {
    try {
      await axios.get('http://localhost:11434/api/tags');
      return true;
    } catch {
      return false;
    }
  }
}

// Export singleton instance
export const aiService = new AIService();

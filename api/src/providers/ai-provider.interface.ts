export interface CompletionOptions {
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

export interface AIProvider {
  complete(systemPrompt: string, userPrompt: string, options?: CompletionOptions): Promise<string>;
  completeStream(systemPrompt: string, userPrompt: string, options?: CompletionOptions): AsyncIterable<string>;
}

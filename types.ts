
export interface ToolCall {
  id: string;
  name: string;
  args: Record<string, any>;
}

export interface ToolResult {
  id: string; // Matches the tool call id
  name: string;
  result: any;
}

export interface Message {
  id: string;
  role: 'user' | 'model' | 'function';
  content: string; // For function role, this is the JSON result
  timestamp: number;
  isError?: boolean;
  isLoading?: boolean;
  image?: string;
  toolCalls?: ToolCall[];
  toolResults?: ToolResult[];
}

/**
 * Model IDs mapped to full names based on @google/genai SDK recommendations.
 */
export enum ModelId {
  Gemini3FlashPreview = 'gemini-3-flash-preview',
  Gemini3ProPreview = 'gemini-3-pro-preview',
  GeminiFlashLatest = 'gemini-flash-latest',
  GeminiFlashLiteLatest = 'gemini-flash-lite-latest'
}

export interface ModelOption {
  id: ModelId;
  name: string;
  description: string;
}

export interface FileData {
  name: string;
  content: string;
  language: string;
}

export interface ChatState {
  messages: Message[];
  isStreaming: boolean;
  selectedModel: ModelId;
  files: Record<string, FileData>;
  openFiles: string[]; // List of currently open tabs
}


import { GoogleGenAI, GenerateContentResponse, Content, Part, UsageMetadata } from "@google/genai";
import { ModelId, Message, ToolCall } from "../types";
import { FILE_TOOLS } from "../constants";

export class GeminiService {
  private static formatHistory(messages: Message[]): Content[] {
    return messages.map(msg => {
      const parts: Part[] = [];

      if (msg.role === 'function') {
        if (msg.toolResults) {
            return {
                role: 'tool',
                parts: msg.toolResults.map(res => ({
                    functionResponse: {
                        name: res.name,
                        response: { result: res.result }
                    }
                }))
            };
        }
      }

      if (msg.image) {
        const base64Data = msg.image.split(',')[1] || msg.image;
        parts.push({
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Data
          }
        });
      }

      if (msg.content) {
        parts.push({ text: msg.content });
      }

      if (msg.toolCalls) {
        msg.toolCalls.forEach(call => {
          parts.push({
            functionCall: {
              name: call.name,
              args: call.args
            }
          });
        });
      }

      const role = msg.role === 'function' ? 'tool' : msg.role;

      return {
        role: role,
        parts: parts
      };
    });
  }

  static async *streamChat(
    modelId: ModelId,
    history: Message[],
    newPrompt: string,
    image?: string,
    systemInstruction?: string,
    apiKey?: string
  ): AsyncGenerator<{ text?: string, toolCalls?: ToolCall[], usage?: UsageMetadata }, void, unknown> {
    try {
      // Create instance with the provided key or fallback to environment
      const ai = new GoogleGenAI({ apiKey: apiKey || process.env.API_KEY });
      const contents = this.formatHistory(history);

      // Append the latest turn to the contents
      const currentParts: Part[] = [];
      if (image) {
        const base64Data = image.split(',')[1] || image;
        currentParts.push({
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Data
          }
        });
      }
      if (newPrompt) {
        currentParts.push({ text: newPrompt });
      }
      if (currentParts.length > 0) {
        contents.push({ role: 'user', parts: currentParts });
      }

      const isGemini3 = modelId.startsWith('gemini-3');

      const responseStream = await ai.models.generateContentStream({
        model: modelId,
        contents: contents,
        config: {
          tools: [{ functionDeclarations: FILE_TOOLS }],
          systemInstruction: systemInstruction,
          // Enable thinking for Gemini 3.0 models (Pro and Flash)
          ...(isGemini3 ? {
            thinkingConfig: {
              thinkingBudget: modelId.includes('pro') ? 32768 : 16384
            }
          } : {})
        }
      });

      for await (const chunk of responseStream) {
        const c = chunk as GenerateContentResponse;
        
        // Extract tool calls using the recommended .functionCalls property
        const toolCalls: ToolCall[] = [];
        if (c.functionCalls) {
          for (const fc of c.functionCalls) {
            toolCalls.push({
              id: Math.random().toString(36).substring(7), 
              name: fc.name,
              args: fc.args as Record<string, any>
            });
          }
        }

        // Extract text using the recommended .text property
        const text = c.text || '';
        const usage = c.usageMetadata;

        if (text || toolCalls.length > 0 || usage) {
          yield { text, toolCalls: toolCalls.length ? toolCalls : undefined, usage };
        }
      }
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      throw new Error(error.message || "Error contacting Gemini.");
    }
  }

  static async validateApiKey(key: string): Promise<boolean> {
    try {
        const ai = new GoogleGenAI({ apiKey: key });
        // Use a lightweight model and minimal request to validate the key
        await ai.models.generateContent({
            model: 'gemini-flash-latest',
            contents: { role: 'user', parts: [{ text: 'test' }] }
        });
        return true;
    } catch (e) {
        return false;
    }
  }

  static validateConfig(): boolean {
    return !!process.env.API_KEY;
  }
}

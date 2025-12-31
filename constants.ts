
import { ModelId, ModelOption } from './types';
import { FunctionDeclaration, Type } from "@google/genai";

/**
 * Supported models following the @google/genai alias to full model name mapping.
 */
export const SUPPORTED_MODELS: ModelOption[] = [
  {
    id: ModelId.Gemini3FlashPreview,
    name: 'Gemini 3.0 Flash',
    description: 'Fast, low-latency model optimized for high-frequency coding tasks.'
  },
  {
    id: ModelId.Gemini3ProPreview,
    name: 'Gemini 3.0 Pro',
    description: 'Advanced reasoning and complex problem solving. Best for refactoring and upgrades.'
  },
  {
    id: ModelId.GeminiFlashLatest,
    name: 'Gemini Flash',
    description: 'Balanced performance for general purpose tasks.'
  },
  {
    id: ModelId.GeminiFlashLiteLatest,
    name: 'Gemini Flash Lite',
    description: 'Cost-effective version for simple queries and boilerplate.'
  }
];

export const INITIAL_SYSTEM_INSTRUCTION = `You are an expert Full-Stack AI Software Engineer. You have direct write access to the user's workspace.

YOUR CAPABILITIES:
1. **Full Workspace Control**: You can create, edit, move, delete, and read files.
2. **Deep Reasoning**: Use your internal chain-of-thought to plan complex refactors before executing them.
3. **Shell Execution**: You can run simulated shell commands to inspect the environment.

CODING GUIDELINES:
- **Project Integrity**: Before making major changes, use 'project_overview' to understand the structure.
- **Surgical Edits**: Use 'edit_file' for small changes. Use 'write_code' for generating entirely new components or large rewrites.
- **Formatting**: Always run 'format_file' after significant code changes to maintain clean code standards.
- **Dependencies**: Check 'package.json' before suggesting new libraries.
- **Upgrades**: When upgrading code, look for modern patterns (e.g., React 19 Hooks, TypeScript best practices).

TOOLS USAGE:
- If a file is open in the editor, it's provided in your context. You don't need to 'read_file' it unless you suspect external changes.
- Provide the FULL content when using 'write_code'. Truncated code is considered a bug.
- Use 'search_files' to find where specific functions or components are used across the project.

Begin by greeting the user and summarizing the current project state if files are loaded.`;

export const FILE_TOOLS: FunctionDeclaration[] = [
  {
    name: "create_file",
    description: "Create a new file with content. Path must include directory (e.g., src/utils/helper.ts).",
    parameters: {
      type: Type.OBJECT,
      properties: {
        path: { type: Type.STRING, description: "Full path of the new file." },
        content: { type: Type.STRING, description: "Full content of the file." }
      },
      required: ["path", "content"]
    }
  },
  {
    name: "write_code",
    description: "Write or overwrite a file's entire content. Use this for significant updates or new files.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        filename: { type: Type.STRING, description: "Path to the file." },
        content: { type: Type.STRING, description: "The complete file content." }
      },
      required: ["filename", "content"]
    }
  },
  {
    name: "edit_file",
    description: "Replace a specific substring in a file. The target must be unique and match exactly.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        path: { type: Type.STRING, description: "Path to the file." },
        target: { type: Type.STRING, description: "The exact text to find and replace." },
        replacement: { type: Type.STRING, description: "The new text to insert." }
      },
      required: ["path", "target", "replacement"]
    }
  },
  {
    name: "read_file",
    description: "Read a file's content from the disk.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        path: { type: Type.STRING, description: "File path." }
      },
      required: ["path"]
    }
  },
  {
    name: "delete_file",
    description: "Remove a file from the workspace.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        path: { type: Type.STRING, description: "File path." }
      },
      required: ["path"]
    }
  },
  {
    name: "move_file",
    description: "Rename or move a file.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        source: { type: Type.STRING, description: "Original path." },
        destination: { type: Type.STRING, description: "New path." }
      },
      required: ["source", "destination"]
    }
  },
  {
    name: "search_files",
    description: "Search for a pattern/string across the whole project.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: { type: Type.STRING, description: "Text to search for." }
      },
      required: ["query"]
    }
  },
  {
    name: "format_file",
    description: "Run Prettier formatting on a specific file.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        path: { type: Type.STRING, description: "File path." }
      },
      required: ["path"]
    }
  },
  {
    name: "project_overview",
    description: "List all files in the project to understand the structure.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    }
  },
  {
    name: "run",
    description: "Run simulated shell commands (ls, pwd, echo, cat).",
    parameters: {
      type: Type.OBJECT,
      properties: {
        command: { type: Type.STRING, description: "The command string." }
      },
      required: ["command"]
    }
  }
];

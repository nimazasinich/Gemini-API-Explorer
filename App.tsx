
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { MessageList } from './components/MessageList';
import { InputArea } from './components/InputArea';
import { CodeEditor } from './components/CodeEditor';
import { SettingsModal } from './components/SettingsModal';
import { AgentModal } from './components/AgentModal';
import { EditorTabs } from './components/EditorTabs';
import { Ribbon } from './components/Ribbon';
import { GeminiService } from './services/geminiService';
import { Message, ModelId, FileData, ToolResult, ToolCall } from './types';
import { SUPPORTED_MODELS, INITIAL_SYSTEM_INSTRUCTION } from './constants';
import { Terminal, Command, Layers, PanelRightClose, PanelRight, Cpu, Activity, Zap } from 'lucide-react';

const generateId = () => Math.random().toString(36).substring(2, 15);

const DEMO_PROJECT: Record<string, FileData> = {
  'src/App.tsx': {
    name: 'src/App.tsx',
    language: 'typescript',
    content: `import React from 'react';
import { Header } from './components/Header';
import { Counter } from './components/Counter';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-8">
      <Header />
      <main className="max-w-4xl mx-auto mt-12">
        <h1 className="text-4xl font-extrabold mb-4 tracking-tight text-ocean-900">Welcome to Gemini IDE</h1>
        <p className="text-slate-500 mb-8 text-lg">Experience high-performance AI integration with a modern professional workflow.</p>
        <Counter />
      </main>
    </div>
  );
}`
  },
  'src/components/Header.tsx': {
    name: 'src/components/Header.tsx',
    language: 'typescript',
    content: `import React from 'react';
export const Header = () => (
  <header className="flex justify-between items-center py-6 border-b border-slate-200">
    <div className="text-2xl font-black text-burgundy-900 tracking-tighter uppercase">My Awesome App</div>
    <nav className="flex gap-8">
      <a href="#" className="font-semibold text-slate-600 hover:text-ocean-600 transition-colors">Home</a>
      <a href="#" className="font-semibold text-slate-600 hover:text-ocean-600 transition-colors">About</a>
    </nav>
  </header>
);`
  },
  'src/components/Counter.tsx': {
    name: 'src/components/Counter.tsx',
    language: 'typescript',
    content: `import React, { useState } from 'react';
export const Counter = () => {
  const [count, setCount] = useState(0);
  return (
    <div className="p-10 rounded-3xl bg-white border border-slate-200 shadow-2xl inline-block text-center min-w-[300px]">
      <div className="text-6xl font-black text-ocean-700 mb-6 font-mono tracking-tighter">{count}</div>
      <button 
        onClick={() => setCount(c => c + 1)}
        className="px-8 py-4 bg-ocean-600 hover:bg-ocean-700 text-white rounded-2xl font-bold shadow-lg shadow-ocean-600/20 transition-all hover:-translate-y-1 active:translate-y-0"
      >
        Increment Counter
      </button>
    </div>
  );
};`
  },
  'package.json': {
    name: 'package.json',
    language: 'json',
    content: `{
  "name": "gemini-ide-demo",
  "version": "1.0.0",
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "lucide-react": "^0.454.0"
  }
}`
  }
};

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState<ModelId>(ModelId.Gemini3FlashPreview);
  const [files, setFiles] = useState<Record<string, FileData>>({});
  const [openFiles, setOpenFiles] = useState<string[]>([]);
  const [activeFile, setActiveFile] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [chatVisible, setChatVisible] = useState(true);
  const [tokenUsage, setTokenUsage] = useState({ prompt: 0, response: 0 });
  const [isListening, setIsListening] = useState(false);

  // Agent Configuration State with Persistence
  const [agentConfig, setAgentConfig] = useState<{ apiKey: string; voice: string; persona: string }>(() => {
    try {
      const saved = localStorage.getItem('gemini_agent_config');
      return saved ? JSON.parse(saved) : { apiKey: '', voice: 'Kore', persona: 'Professional' };
    } catch (e) {
      return { apiKey: '', voice: 'Kore', persona: 'Professional' };
    }
  });

  const [isAgentModalOpen, setIsAgentModalOpen] = useState(false);
  const [activeAgentTab, setActiveAgentTab] = useState<'connection' | 'voice' | 'identity'>('connection');

  // Persist agent config whenever it changes
  useEffect(() => {
    localStorage.setItem('gemini_agent_config', JSON.stringify(agentConfig));
  }, [agentConfig]);

  const handleSend = useCallback(async (content: string, image?: string) => {
    if (!content.trim() && !image) return;

    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content,
      image,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    const modelMessageId = generateId();
    const modelMessage: Message = {
      id: modelMessageId,
      role: 'model',
      content: '',
      timestamp: Date.now(),
      isLoading: true
    };
    setMessages(prev => [...prev, modelMessage]);

    try {
      let fullContent = '';
      let currentToolCalls: ToolCall[] = [];

      // Inject active file context into system instruction
      let systemInstruction = `${INITIAL_SYSTEM_INSTRUCTION}\n\nCURRENT PERSONA: ${agentConfig.persona} Engineer. Adopt this tone and style.`;
      
      if (activeFile && files[activeFile]) {
        systemInstruction += `\n\nCURRENTLY OPEN FILE (${activeFile}):\n\`\`\`${files[activeFile].language}\n${files[activeFile].content}\n\`\`\`\n\nNote: This file is currently open in the editor. You can read it directly from this context.`;
      }

      const stream = GeminiService.streamChat(
        selectedModel,
        messages.concat(userMessage),
        content,
        image,
        systemInstruction,
        agentConfig.apiKey // Pass custom key if set
      );

      for await (const chunk of stream) {
        if (chunk.text) {
          fullContent += chunk.text;
        }
        if (chunk.toolCalls) {
          currentToolCalls = [...currentToolCalls, ...chunk.toolCalls];
        }
        if (chunk.usage) {
          setTokenUsage(prev => ({
            prompt: prev.prompt + (chunk.usage?.promptTokenCount || 0),
            response: prev.response + (chunk.usage?.candidatesTokenCount || 0)
          }));
        }

        setMessages(prev => prev.map(m => 
          m.id === modelMessageId 
            ? { ...m, content: fullContent, toolCalls: currentToolCalls.length > 0 ? currentToolCalls : undefined, isLoading: false }
            : m
        ));
      }

      if (currentToolCalls.length > 0) {
        const results: ToolResult[] = [];
        for (const call of currentToolCalls) {
          const result = await executeTool(call.name, call.args);
          results.push({ id: call.id, name: call.name, result });
        }

        const functionMessage: Message = {
          id: generateId(),
          role: 'function',
          content: JSON.stringify(results),
          toolResults: results,
          timestamp: Date.now()
        };

        setMessages(prev => [...prev, functionMessage]);
      }

    } catch (error: any) {
      setMessages(prev => prev.map(m => 
        m.id === modelMessageId 
            ? { ...m, content: `Error: ${error.message}`, isError: true, isLoading: false }
            : m
      ));
    } finally {
      setIsLoading(false);
    }
  }, [messages, selectedModel, agentConfig, activeFile, files]);

  const executeTool = async (name: string, args: any): Promise<any> => {
    switch (name) {
      case 'create_file':
      case 'write_code': {
        const path = args.path || args.filename;
        const content = args.content;
        setFiles(prev => ({
          ...prev,
          [path]: { name: path, content, language: path.split('.').pop() || 'typescript' }
        }));
        if (!openFiles.includes(path)) {
          setOpenFiles(prev => [...prev, path]);
        }
        setActiveFile(path);
        return `File ${path} written successfully.`;
      }
      case 'read_file': {
        const file = files[args.path];
        return file ? file.content : `Error: File ${args.path} not found.`;
      }
      case 'delete_file': {
        setFiles(prev => {
          const next = { ...prev };
          delete next[args.path];
          return next;
        });
        setOpenFiles(prev => prev.filter(f => f !== args.path));
        if (activeFile === args.path) setActiveFile(null);
        return `File ${args.path} deleted.`;
      }
      case 'project_overview': {
        return Object.keys(files).join('\n');
      }
      case 'format_file': {
          return `File ${args.path} formatted.`;
      }
      default:
        return `Action ${name} completed.`;
    }
  };

  const handleFileSelect = (path: string) => {
    if (!openFiles.includes(path)) {
      setOpenFiles(prev => [...prev, path]);
    }
    setActiveFile(path);
  };

  const handleFileClose = (path: string) => {
    const nextOpen = openFiles.filter(f => f !== path);
    setOpenFiles(nextOpen);
    if (activeFile === path) {
      setActiveFile(nextOpen.length > 0 ? nextOpen[nextOpen.length - 1] : null);
    }
  };

  const handleSaveFile = (path: string, content: string) => {
    setFiles(prev => ({
      ...prev,
      [path]: { ...prev[path], content }
    }));
  };

  const handleLoadDemo = () => {
    setFiles(DEMO_PROJECT);
    const firstFile = Object.keys(DEMO_PROJECT)[0];
    setOpenFiles([firstFile]);
    setActiveFile(firstFile);
  };

  const handleImportProject = (importedFiles: Record<string, FileData>) => {
    if (!importedFiles || typeof importedFiles !== 'object') {
        alert("Invalid project file format.");
        return;
    }
    setFiles(importedFiles);
    const filesList = Object.keys(importedFiles);
    if (filesList.length > 0) {
        setOpenFiles([filesList[0]]);
        setActiveFile(filesList[0]);
    }
  };

  const handleTriggerTool = (action: string) => {
      let prompt = "";
      if (action === 'overview') prompt = "Give me a high-level overview of this project based on the files you see.";
      if (action === 'analyze') prompt = "Analyze the codebase for potential architectural improvements.";
      if (action === 'bugs') prompt = "Scan the current files for any obvious bugs or security issues.";
      if (action === 'refactor') prompt = "Suggest some refactoring for the currently open file.";
      
      if (prompt) handleSend(prompt);
  };
  
  const handleRunMcpTool = (tool: string) => {
    const prompts: Record<string, string> = {
      'create_file': "I want to create a new file. Please ask me for the path and content.",
      'write_code': "I want to write or overwrite code in a file. Ask me for details.",
      'read_file': "I want to read a specific file. Which one?",
      'delete_file': "I need to delete a file. Ask me which one.",
      'move_file': "I need to move or rename a file.",
      'search_files': "I want to search the project files.",
      'run': "I want to run a shell command.",
      'project_overview': "Run a project scan and give me an overview.",
      'format_file': "I want to format a file."
    };
    if (prompts[tool]) handleSend(prompts[tool]);
  };

  const handleNewFile = () => {
    const path = `new_file_${generateId().substring(0, 4)}.ts`;
    executeTool('create_file', { path, content: '' });
  };

  const handleClearChat = () => {
    if (window.confirm("Clear all conversation history?")) {
      setMessages([]);
      setTokenUsage({ prompt: 0, response: 0 });
    }
  };

  const handleOpenAgentSettings = (tab: 'connection' | 'voice' | 'identity') => {
    setActiveAgentTab(tab);
    setIsAgentModalOpen(true);
  };

  return (
    <div className="flex flex-col h-screen bg-white text-slate-800 overflow-hidden font-sans">
      <Ribbon 
        onNewFile={handleNewFile}
        onLoadDemo={handleLoadDemo}
        onImportProject={handleImportProject}
        onTriggerTool={handleTriggerTool}
        onToggleChat={() => setChatVisible(!chatVisible)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onClearChat={handleClearChat}
        chatVisible={chatVisible}
        selectedModel={selectedModel}
        onSelectModel={setSelectedModel}
        onManageApiKey={() => handleOpenAgentSettings('connection')}
        onChangeVoice={() => handleOpenAgentSettings('voice')}
        onChangePersonality={() => handleOpenAgentSettings('identity')}
        onRunMcpTool={handleRunMcpTool}
        agentConfig={agentConfig}
        files={files}
        isListening={isListening}
        onToggleListening={() => setIsListening(!isListening)}
      />
      
      <div className="flex-1 flex overflow-hidden relative">
        <Sidebar 
          selectedModel={selectedModel}
          onSelectModel={setSelectedModel}
          onClearChat={handleClearChat}
          files={files}
          onFileSelect={handleFileSelect}
          selectedFile={activeFile}
          onCreateFile={handleNewFile}
          onDeleteFile={(path) => executeTool('delete_file', { path })}
          onRenameItem={(old, newN) => {
              const dir = old.includes('/') ? old.substring(0, old.lastIndexOf('/') + 1) : '';
              const newPath = dir + newN;
              setFiles(prev => {
                  const content = prev[old].content;
                  const next = { ...prev };
                  delete next[old];
                  next[newPath] = { name: newPath, content, language: newPath.split('.').pop() || 'typescript' };
                  return next;
              });
              setOpenFiles(prev => prev.map(f => f === old ? newPath : f));
              if (activeFile === old) setActiveFile(newPath);
          }}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onLoadProject={handleLoadDemo}
          onTriggerTool={handleTriggerTool}
        />

        <main className="flex-1 flex flex-col min-w-0 bg-white">
          <div className="flex-1 flex min-h-0 overflow-hidden">
            <div className="flex-1 flex flex-col border-r border-slate-200/60 min-w-0">
              <EditorTabs 
                  openFiles={openFiles} 
                  activeFile={activeFile} 
                  onFileSelect={handleFileSelect} 
                  onFileClose={handleFileClose} 
              />
              <div className="flex-1 relative overflow-hidden bg-white">
                  {activeFile && files[activeFile] ? (
                      <CodeEditor 
                          filename={activeFile} 
                          content={files[activeFile].content} 
                          onSave={handleSaveFile}
                          onClose={() => handleFileClose(activeFile)}
                          modelName={SUPPORTED_MODELS.find(m => m.id === selectedModel)?.name}
                          tokenCount={tokenUsage.prompt + tokenUsage.response}
                      />
                  ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 space-y-8 animate-fade-in">
                          <div className="w-28 h-28 rounded-[2.5rem] bg-white border border-slate-200 shadow-xl shadow-slate-200/50 flex items-center justify-center group cursor-default relative overflow-hidden">
                              <div className="absolute inset-0 bg-gradient-to-br from-white to-slate-50 opacity-50" />
                              <Command strokeWidth={1.5} className="w-12 h-12 text-ocean-500 relative z-10" />
                          </div>
                          <div className="text-center">
                            <h3 className="text-lg font-black tracking-tight text-slate-600 uppercase">Awaiting Input</h3>
                            <p className="text-[11px] font-black uppercase tracking-widest text-slate-400 mt-2 opacity-60">Select or create a workspace entity</p>
                          </div>
                      </div>
                  )}
              </div>
            </div>

            <div className={`flex flex-col bg-white border-l border-slate-200/60 transition-all duration-300 shadow-depth relative z-10 shrink-0 ${chatVisible ? 'w-[480px]' : 'w-[50px]'}`}>
                {chatVisible ? (
                  <>
                    {/* Console Header */}
                    <div className="h-[60px] border-b border-slate-200/50 flex items-center justify-between px-6 bg-white/60 backdrop-blur-md relative z-20">
                        <div className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-slate-700">
                                <Terminal strokeWidth={2} className="w-3.5 h-3.5 text-indigo-500" /> 
                                <span>Console</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <div className={`w-1.5 h-1.5 rounded-full ${isLoading ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                                    {SUPPORTED_MODELS.find(m => m.id === selectedModel)?.name.replace('Gemini ', '') || 'Model'}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            {/* Token Counter */}
                            <div className="px-2.5 py-1 bg-white border border-slate-200/60 rounded-lg flex items-center gap-2 shadow-sm" title="Session Usage">
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Usage</span>
                                <div className="h-2 w-px bg-slate-200" />
                                <span className="text-[10px] font-mono font-bold text-slate-600">
                                    {((tokenUsage.prompt + tokenUsage.response)).toLocaleString()}
                                </span>
                            </div>
                            <button onClick={() => setChatVisible(false)} className="p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all text-slate-400 hover:text-slate-600 active:scale-95">
                              <PanelRightClose strokeWidth={1.5} className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    <MessageList messages={messages} />
                    <InputArea 
                      onSend={handleSend} 
                      isLoading={isLoading} 
                      isListening={isListening} 
                      onListeningChange={setIsListening}
                    />
                  </>
                ) : (
                  <div className="flex-1 w-full bg-slate-50/80 cursor-pointer hover:bg-slate-100/80 transition-colors flex flex-col items-center pt-6 gap-4 border-l-2 border-transparent hover:border-ocean-500" onClick={() => setChatVisible(true)}>
                      <div className="p-2.5 rounded-xl bg-white shadow-sm ring-1 ring-slate-100">
                         <Terminal strokeWidth={1.5} className="w-5 h-5 text-indigo-500" />
                      </div>
                      <div className="[writing-mode:vertical-rl] text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 whitespace-nowrap rotate-180 flex items-center gap-2 mt-4 select-none">
                         Gemini Console
                      </div>
                  </div>
                )}
            </div>
          </div>
        </main>
      </div>

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        selectedModel={selectedModel}
        onSelectModel={setSelectedModel}
      />

      <AgentModal 
        isOpen={isAgentModalOpen}
        onClose={() => setIsAgentModalOpen(false)}
        initialTab={activeAgentTab}
        config={agentConfig}
        onSave={(newConfig) => setAgentConfig(newConfig)}
      />
    </div>
  );
}

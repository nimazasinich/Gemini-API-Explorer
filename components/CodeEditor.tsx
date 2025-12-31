
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Save, Wand2, CheckCircle2, FileCode, ChevronRight, Terminal, Cpu, Coins, Loader2 } from 'lucide-react';
import Editor, { useMonaco, Loader } from '@monaco-editor/react';
// @ts-ignore
import prettier from 'prettier';
// @ts-ignore
import parserBabel from 'prettier/parser-babel';
// @ts-ignore
import parserEstree from 'prettier/parser-estree';
// @ts-ignore
import parserMarkdown from 'prettier/parser-markdown';

interface CodeEditorProps {
  filename: string;
  content: string;
  onSave: (filename: string, newContent: string) => void;
  onClose: () => void;
  modelName?: string;
  tokenCount?: number;
}

const LANGUAGE_MAP: Record<string, string> = {
  ts: 'typescript',
  tsx: 'typescript',
  js: 'javascript',
  jsx: 'javascript',
  json: 'json',
  css: 'css',
  scss: 'scss',
  less: 'less',
  html: 'html',
  md: 'markdown',
  markdown: 'markdown',
  py: 'python',
  java: 'java',
  c: 'c',
  cpp: 'cpp',
  go: 'go',
  rs: 'rust',
  php: 'php',
  rb: 'ruby',
  sh: 'shell',
  bash: 'shell',
  yaml: 'yaml',
  yml: 'yaml',
  xml: 'xml',
  sql: 'sql',
  dockerfile: 'dockerfile'
};

const getLanguage = (filename: string): string => {
  const parts = filename.split('.');
  if (parts.length < 2) return 'plaintext';
  const ext = parts.pop()?.toLowerCase();
  return ext && LANGUAGE_MAP[ext] ? LANGUAGE_MAP[ext] : 'plaintext';
};

export const CodeEditor: React.FC<CodeEditorProps> = ({ filename, content, onSave, modelName, tokenCount }) => {
  const [editorValue, setEditorValue] = useState(content);
  const [isDirty, setIsDirty] = useState(false);
  const [status, setStatus] = useState<'idle' | 'saved' | 'formatting'>('idle');
  const editorRef = useRef<any>(null);
  const monaco = useMonaco();

  // Update internal value when prop changes (e.g. from AI or file switch)
  useEffect(() => {
    setEditorValue(content);
    setIsDirty(false);
  }, [filename, content]);

  const handleEditorChange = (value: string | undefined) => {
    const nextVal = value || '';
    setEditorValue(nextVal);
    setIsDirty(nextVal !== content);
  };

  const handleSave = useCallback(() => {
    onSave(filename, editorValue);
    setIsDirty(false);
    setStatus('saved');
    setTimeout(() => setStatus('idle'), 2000);
  }, [filename, editorValue, onSave]);

  // Keyboard shortcut for save
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, [handleSave]);

  // Auto-save on inactivity
  useEffect(() => {
    if (!isDirty) return;
    const timer = setTimeout(() => {
      handleSave();
    }, 3000);
    return () => clearTimeout(timer);
  }, [editorValue, isDirty, handleSave]);

  const handleFormat = async () => {
    if (!editorRef.current) return;
    
    // Try built-in Monaco formatting first for supported langs
    try {
      const model = editorRef.current.getModel();
      if (model) {
        // Trigger generic action, but we might want Prettier for specific langs
        // await editorRef.current.getAction('editor.action.formatDocument').run();
        // Fallback to prettier logic below to ensure consistency with previous behavior
      }
    } catch (e) {}

    try {
      const lang = getLanguage(filename);
      let parser = null;
      if (lang === 'typescript' || lang === 'javascript') parser = 'babel-ts';
      else if (lang === 'json') parser = 'json';
      else if (lang === 'markdown') parser = 'markdown';
      
      if (parser) {
        setStatus('formatting');
        const formatted = await prettier.format(editorValue, {
          parser,
          plugins: [parserBabel, parserEstree, parserMarkdown],
          semi: true,
          singleQuote: true,
          printWidth: 100,
          trailingComma: 'es5'
        });
        setEditorValue(formatted);
        // If we want to mark it as dirty after format, we can. 
        // Or strictly we can save it immediately.
        setIsDirty(true); 
        setStatus('idle');
        return;
      }
    } catch (e) {
      console.warn("Prettier format failed, checking monaco support", e);
    }
    
    setStatus('idle');
  };

  const handleEditorDidMount = (editor: any, monaco: any) => {
    editorRef.current = editor;
    
    // Configure editor
    editor.updateOptions({
      minimap: { enabled: true },
      scrollBeyondLastLine: false,
      fontSize: 13,
      fontFamily: "'JetBrains Mono', monospace",
      fontLigatures: true,
      smoothScrolling: true,
      padding: { top: 16, bottom: 16 },
      renderLineHighlight: 'all',
      lineHeight: 1.6
    });

    // Define a custom theme matching the app's aesthetic
    monaco.editor.defineTheme('gemini-light', {
      base: 'vs',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '94a3b8', fontStyle: 'italic' },
        { token: 'keyword', foreground: '0284c7', fontStyle: 'bold' },
        { token: 'string', foreground: '059669' },
        { token: 'number', foreground: 'd97706' },
        { token: 'type', foreground: '7c3aed' },
      ],
      colors: {
        'editor.background': '#ffffff',
        'editor.foreground': '#334155',
        'editor.lineHighlightBackground': '#f1f5f9',
        'editorLineNumber.foreground': '#cbd5e1',
        'editor.selectionBackground': '#bae6fd40',
        'editorIndentGuide.background': '#e2e8f0'
      }
    });
    monaco.editor.setTheme('gemini-light');
  };

  return (
    <div className="flex flex-col h-full bg-white relative group">
      {/* Editor Toolbar */}
      <div className="flex items-center justify-between px-6 h-[48px] bg-white border-b border-slate-100 relative z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-slate-50 rounded-lg border border-slate-100">
             <FileCode strokeWidth={1.5} className="w-3.5 h-3.5 text-slate-500" />
          </div>
          <div className="flex items-center gap-1.5 text-[12px] font-medium text-slate-500 font-mono tracking-tight">
            {filename.split('/').map((part, idx, arr) => (
              <React.Fragment key={idx}>
                <span className={idx === arr.length - 1 ? 'text-slate-800 font-bold' : 'hover:text-slate-700 transition-colors cursor-default'}>{part}</span>
                {idx < arr.length - 1 && <ChevronRight strokeWidth={1.5} className="w-3 h-3 text-slate-300" />}
              </React.Fragment>
            ))}
          </div>
          {isDirty && <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse ml-2 ring-2 ring-amber-100" title="Unsaved changes" />}
        </div>
        
        <div className="flex items-center gap-2">
          {status === 'saved' && <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1.5 animate-fade-in bg-emerald-50 px-2 py-1 rounded-md border border-emerald-100"><CheckCircle2 strokeWidth={1.5} className="w-3.5 h-3.5" /> Saved</span>}
          {status === 'formatting' && <span className="text-[10px] font-bold text-ocean-600 animate-pulse bg-ocean-50 px-2 py-1 rounded-md border border-ocean-100">Formatting...</span>}
          
          <div className="h-4 w-px bg-slate-200 mx-2" />
          
          <button onClick={handleFormat} className="p-1.5 text-slate-400 hover:text-ocean-600 hover:bg-ocean-50 rounded-lg transition-colors" title="Format Code">
            <Wand2 strokeWidth={1.5} className="w-4 h-4" />
          </button>
          <button 
            onClick={handleSave} 
            disabled={!isDirty} 
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] font-bold tracking-wide transition-all ${
              isDirty ? 'bg-ocean-600 text-white hover:bg-ocean-700 shadow-sm' : 'bg-slate-50 text-slate-400 border border-slate-200'
            }`}
          >
            <Save strokeWidth={1.5} className="w-3.5 h-3.5" /> Save
          </button>
        </div>
      </div>

      {/* Monaco Editor */}
      <div className="relative flex-1 overflow-hidden">
        <Editor
          key={filename} // Force remount on file change to ensure clean state and correct model
          height="100%"
          path={filename}
          language={getLanguage(filename)}
          value={editorValue}
          onChange={handleEditorChange}
          onMount={handleEditorDidMount}
          loading={<div className="flex items-center justify-center h-full text-slate-400 gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Loading Editor...</div>}
          options={{
            minimap: { enabled: true },
            scrollBeyondLastLine: false,
            fontSize: 13,
            wordWrap: 'on',
            automaticLayout: true,
          }}
        />
      </div>
      
      {/* Status Bar */}
      <div className="h-8 bg-white border-t border-slate-100 flex items-center justify-between px-6 text-[10px] font-bold text-slate-400 font-mono select-none uppercase tracking-wider relative z-20 shrink-0">
         <div className="flex items-center gap-4">
            <span className="flex items-center gap-2 text-slate-500"><Terminal strokeWidth={1.5} className="w-3 h-3" /> {getLanguage(filename)}</span>
            <span className="text-slate-200">|</span>
            <span>UTF-8</span>
         </div>
         <div className="flex items-center gap-4">
            {editorRef.current && (
                <span className="text-slate-400">
                    Ln {editorRef.current.getPosition()?.lineNumber || 1}, Col {editorRef.current.getPosition()?.column || 1}
                </span>
            )}
            {modelName && (
              <>
                <div className="h-3 w-px bg-slate-200" />
                <span className="flex items-center gap-1.5 text-ocean-600 bg-ocean-50 px-2 py-0.5 rounded-full"><Cpu strokeWidth={1.5} className="w-3 h-3" /> {modelName}</span>
              </>
            )}
            {tokenCount !== undefined && tokenCount > 0 && (
              <>
                <div className="h-3 w-px bg-slate-200" />
                <span className="flex items-center gap-1.5 text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full"><Coins strokeWidth={1.5} className="w-3 h-3" /> {tokenCount.toLocaleString()}</span>
              </>
            )}
         </div>
      </div>
    </div>
  );
};

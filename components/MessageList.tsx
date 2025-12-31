
import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { dracula } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { User, Bot, Copy, Check, Terminal, CheckCircle2, XCircle, Sparkles, ChevronDown, ChevronRight, Activity, FilePlus, FileEdit, FileSearch, Trash, Play, FileText, ArrowRight } from 'lucide-react';
import { Message, ToolCall, ToolResult } from '../types';

interface MessageListProps {
  messages: Message[];
}

const CodeBlock: React.FC<{ language: string; children: string }> = ({ language, children }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(children);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-xl overflow-hidden my-4 border border-slate-200 shadow-md bg-[#282a36] group relative ring-1 ring-black/5">
      <div className="flex items-center justify-between px-4 py-2 bg-[#1e1f29] border-b border-[#44475a] text-slate-300">
        <div className="flex items-center gap-2.5">
          <div className="p-1 rounded bg-[#44475a] border border-[#6272a4]/30 shadow-sm">
            <Terminal strokeWidth={1.5} className="w-3 h-3 text-[#ff79c6]" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#bd93f9] font-mono select-none">{language || 'TEXT'}</span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 px-2.5 py-1 rounded-md hover:bg-white/10 transition-all text-[#6272a4] hover:text-white border border-transparent hover:border-white/5 active:scale-95"
          title="Copy Code"
        >
          {copied ? (
            <>
               <Check strokeWidth={1.5} className="w-3.5 h-3.5 text-[#50fa7b]" />
               <span className="text-[10px] font-bold text-[#50fa7b] animate-in fade-in slide-in-from-right-1">Copied</span>
            </>
          ) : (
            <>
               <Copy strokeWidth={1.5} className="w-3.5 h-3.5" />
               <span className="text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-2 group-hover:translate-x-0">Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="relative">
        <SyntaxHighlighter
          language={language}
          style={dracula}
          PreTag="div"
          customStyle={{
            margin: 0,
            padding: '1.5rem',
            fontSize: '13px',
            lineHeight: '1.6',
            fontFamily: '"JetBrains Mono", monospace',
            background: '#282a36'
          }}
          codeTagProps={{
            style: { fontFamily: '"JetBrains Mono", monospace' }
          }}
        >
          {children}
        </SyntaxHighlighter>
      </div>
    </div>
  );
};

const getToolInfo = (name: string, args: any) => {
  const target = args.path || args.filename || args.source || args.target || '';
  switch (name) {
    case 'create_file': return { label: 'Create', desc: target, icon: FilePlus, color: 'text-emerald-600', bg: 'bg-emerald-50/50', border: 'border-emerald-100' };
    case 'write_code': return { label: 'Update', desc: target, icon: FileEdit, color: 'text-ocean-600', bg: 'bg-ocean-50/50', border: 'border-ocean-100' };
    case 'read_file': return { label: 'Read', desc: target, icon: FileText, color: 'text-slate-600', bg: 'bg-slate-50/50', border: 'border-slate-200' };
    case 'delete_file': return { label: 'Delete', desc: target, icon: Trash, color: 'text-burgundy-600', bg: 'bg-burgundy-50/50', border: 'border-burgundy-100' };
    case 'move_file': return { label: 'Move', desc: `${target} → ${args.destination}`, icon: ArrowRight, color: 'text-ocean-600', bg: 'bg-ocean-50/50', border: 'border-ocean-100' };
    case 'project_overview': return { label: 'Scan', desc: 'Project Structure', icon: FileSearch, color: 'text-amber-600', bg: 'bg-amber-50/50', border: 'border-amber-100' };
    case 'run': return { label: 'Exec', desc: args.command, icon: Play, color: 'text-slate-600', bg: 'bg-slate-100', border: 'border-slate-200' };
    case 'search_files': return { label: 'Search', desc: `"${args.query}"`, icon: FileSearch, color: 'text-ocean-600', bg: 'bg-ocean-50/50', border: 'border-ocean-100' };
    case 'format_file': return { label: 'Format', desc: target, icon: Sparkles, color: 'text-pink-600', bg: 'bg-pink-50/50', border: 'border-pink-100' };
    default: return { label: name, desc: target, icon: Activity, color: 'text-slate-600', bg: 'bg-slate-50/50', border: 'border-slate-200' };
  }
};

const ToolLog: React.FC<{ toolCalls?: ToolCall[]; toolResults?: ToolResult[] }> = ({ toolCalls, toolResults }) => {
  const [expanded, setExpanded] = useState(false);

  if (toolCalls) {
    return (
      <div className="my-3 space-y-2">
        {toolCalls.map((call, i) => {
          const info = getToolInfo(call.name, call.args);
          const Icon = info.icon;
          return (
            <div key={i} className={`rounded-lg border ${info.border} ${info.bg} overflow-hidden shadow-sm transition-all duration-200 hover:shadow-md`}>
              <div 
                onClick={() => setExpanded(!expanded)}
                className="flex items-center gap-3 px-3.5 py-2.5 cursor-pointer hover:opacity-80 transition-opacity"
              >
                <div className={`p-1.5 rounded-lg bg-white border ${info.border} shadow-sm`}>
                  <Icon strokeWidth={1.5} className={`w-3.5 h-3.5 ${info.color}`} />
                </div>
                <div className="flex flex-col min-w-0 flex-1">
                   <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-black uppercase tracking-wider ${info.color}`}>{info.label}</span>
                   </div>
                   <span className="text-[11px] font-medium text-slate-600 truncate font-mono">{info.desc}</span>
                </div>
                {expanded ? <ChevronDown strokeWidth={1.5} className="w-3.5 h-3.5 text-slate-400" /> : <ChevronRight strokeWidth={1.5} className="w-3.5 h-3.5 text-slate-400" />}
              </div>
              
              {expanded && (
                <div className="px-3.5 py-2.5 border-t border-slate-200/50 bg-white/60 text-[10px] font-mono text-slate-500 break-all leading-relaxed animate-fade-in">
                   {JSON.stringify(call.args, null, 2)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  if (toolResults) {
    return (
      <div className="my-2 space-y-1">
         {toolResults.map((res, i) => {
            const isError = typeof res.result === 'string' && res.result.toLowerCase().includes('error');
            if (isError || expanded) {
                return (
                    <div key={i} className={`rounded-xl border text-[11px] font-mono p-3.5 ${
                        isError ? 'bg-burgundy-50 border-burgundy-100 text-burgundy-900' : 'bg-white border-slate-200 text-slate-600 shadow-sm'
                    } animate-fade-in`}>
                        <div className="flex items-center justify-between mb-2">
                             <span className="font-bold">{res.name} Result</span>
                             {isError ? <XCircle strokeWidth={1.5} className="w-3.5 h-3.5" /> : <CheckCircle2 strokeWidth={1.5} className="w-3.5 h-3.5 text-emerald-500" />}
                        </div>
                        <div className="opacity-90 whitespace-pre-wrap max-h-32 overflow-y-auto custom-scrollbar">{String(res.result)}</div>
                    </div>
                );
            }
            return (
                <div key={i} className="flex items-center gap-2 text-[10px] text-emerald-600 font-bold uppercase tracking-wider px-1 py-1 animate-fade-in">
                    <CheckCircle2 strokeWidth={1.5} className="w-3.5 h-3.5" /> 
                    <span>Action Completed</span>
                    <button onClick={() => setExpanded(true)} className="ml-auto text-slate-400 hover:text-slate-600 underline decoration-dotted">details</button>
                </div>
            );
         })}
      </div>
    );
  }
  return null;
};

export const MessageList: React.FC<MessageListProps> = ({ messages }) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-transparent">
        <div className="w-20 h-20 bg-white border border-slate-100 rounded-[2rem] flex items-center justify-center mb-6 shadow-soft rotate-3 ring-4 ring-white/50 animate-bounce-subtle">
          <Sparkles strokeWidth={1.5} className="w-10 h-10 text-ocean-500" />
        </div>
        <h3 className="text-xl font-black text-slate-800 mb-2 tracking-tight">Gemini Console</h3>
        <p className="text-slate-400 text-xs font-medium max-w-[280px] leading-relaxed">
          Ready for instructions. I can analyze code, refactor files, and execute system commands.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-10 scroll-smooth bg-transparent">
      {messages.map((msg) => (
        <div key={msg.id} className={`flex gap-4 animate-fade-in ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
          {/* Avatar */}
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm border ${
            msg.role === 'user' ? 'bg-white text-slate-400 border-slate-200' : 'bg-gradient-to-br from-ocean-500 to-ocean-600 text-white border-ocean-600 shadow-ocean-500/20'
          }`}>
            {msg.role === 'user' ? <User strokeWidth={1.5} className="w-4 h-4" /> : <Bot strokeWidth={1.5} className="w-4 h-4" />}
          </div>
          
          <div className={`flex flex-col max-w-[85%] min-w-0 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
            {/* Metadata */}
            <div className={`flex items-center gap-2 mb-2 px-1 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
               <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{msg.role === 'user' ? 'User' : 'Assistant'}</span>
               <span className="text-[10px] text-slate-300">•</span>
               <span className="text-[10px] text-slate-300 font-mono">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>

            {/* Bubble */}
            <div className={`rounded-2xl px-5 py-4 shadow-sm text-[13.5px] leading-relaxed w-full border transition-all ${
              msg.role === 'user' 
                ? 'bg-ocean-600 text-white border-ocean-600 shadow-md shadow-ocean-600/10' 
                : msg.role === 'function' ? 'bg-transparent border-0 p-0 shadow-none' :
                msg.isError ? 'bg-burgundy-50 border-burgundy-100 text-burgundy-900' : 
                'bg-white border-slate-100 text-slate-700 shadow-[0_2px_12px_rgba(0,0,0,0.03)]'
            }`}>
              {msg.image && <img src={msg.image} className="mb-4 max-h-[240px] rounded-xl border border-slate-200 shadow-sm" alt="Input" />}
              
              {msg.toolCalls && <ToolLog toolCalls={msg.toolCalls} />}
              {msg.toolResults && <ToolLog toolResults={msg.toolResults} />}
              
              {msg.role !== 'function' && (
                <div className={`prose prose-sm max-w-none ${
                  msg.role === 'user' 
                    ? 'prose-invert prose-p:text-slate-50 prose-a:text-white prose-code:text-ocean-200' 
                    : 'prose-slate prose-p:text-slate-600 prose-headings:text-slate-900 prose-a:text-ocean-600 prose-code:text-ocean-700 prose-code:bg-ocean-50/50 prose-code:px-1 prose-code:rounded-md'
                }`}>
                  <ReactMarkdown components={{ 
                    code({ inline, className, children }) {
                      const match = /language-(\w+)/.exec(className || '');
                      return !inline ? (
                        <CodeBlock language={match ? match[1] : 'text'} children={String(children).replace(/\n$/, '')} />
                      ) : (
                        <code className={`px-1.5 py-0.5 rounded-md font-mono text-[11px] border ${
                          msg.role === 'user' ? 'bg-white/10 text-white border-white/10' : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}>
                          {children}
                        </code>
                      )
                    }
                  }}>
                    {msg.content}
                  </ReactMarkdown>
                  {msg.isLoading && (
                    <div className="flex items-center gap-2 mt-4 text-ocean-600 bg-ocean-50 w-fit px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider border border-ocean-100 animate-pulse">
                       <Activity strokeWidth={1.5} className="w-3.5 h-3.5 animate-spin" /> Thinking...
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
};

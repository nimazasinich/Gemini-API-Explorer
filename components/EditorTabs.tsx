
import React from 'react';
import { X, Code2, FileJson, Palette, FileText, Globe, FileCode } from 'lucide-react';

interface EditorTabsProps {
  openFiles: string[];
  activeFile: string | null;
  onFileSelect: (filename: string) => void;
  onFileClose: (filename: string) => void;
}

const getIcon = (filename: string) => {
  const ext = filename.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'tsx':
    case 'ts': return <Code2 strokeWidth={1.5} className="w-3.5 h-3.5 text-ocean-500" />;
    case 'json': return <FileJson strokeWidth={1.5} className="w-3.5 h-3.5 text-orange-500" />;
    case 'css': return <Palette strokeWidth={1.5} className="w-3.5 h-3.5 text-pink-500" />;
    case 'html': return <Globe strokeWidth={1.5} className="w-3.5 h-3.5 text-emerald-500" />;
    case 'js':
    case 'jsx': return <FileCode strokeWidth={1.5} className="w-3.5 h-3.5 text-amber-500" />;
    default: return <FileText strokeWidth={1.5} className="w-3.5 h-3.5 text-slate-400" />;
  }
};

export const EditorTabs: React.FC<EditorTabsProps> = ({ openFiles, activeFile, onFileSelect, onFileClose }) => {
  if (openFiles.length === 0) return null;

  return (
    <div className="flex bg-slate-50/80 backdrop-blur-sm border-b border-slate-200/60 pt-2 px-2 gap-1 overflow-x-auto h-[44px] select-none no-scrollbar items-end z-20">
      {openFiles.map(file => {
        const isActive = activeFile === file;
        return (
          <div
            key={file}
            onClick={() => onFileSelect(file)}
            className={`group relative flex items-center gap-2 px-3 py-2 min-w-[120px] max-w-[200px] cursor-pointer transition-all rounded-t-lg border-t border-x text-[11px] font-medium tracking-wide ${
              isActive 
                ? 'bg-white border-slate-200/60 border-b-white text-ocean-900 shadow-[0_-2px_6px_rgba(0,0,0,0.02)] h-[36px]' 
                : 'bg-transparent border-transparent text-slate-500 hover:bg-slate-100/50 hover:text-slate-700 h-[34px] mb-[1px]'
            }`}
          >
            {isActive && <div className="absolute top-0 left-0 right-0 h-[2px] bg-ocean-500 rounded-t-full" />}
            
            <span className="flex-shrink-0 opacity-90">{getIcon(file)}</span>
            <span className="truncate flex-1">
              {file.split('/').pop()}
            </span>
            <button
              onClick={(e) => { e.stopPropagation(); onFileClose(file); }}
              className={`p-0.5 rounded-md transition-all opacity-0 group-hover:opacity-100 ${
                isActive ? 'hover:bg-slate-100 text-slate-400 hover:text-burgundy-600' : 'hover:bg-slate-200 text-slate-400'
              }`}
            >
              <X strokeWidth={1.5} className="w-3 h-3" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

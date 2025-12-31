
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Settings, Box, Trash2, FileCode, Folder, ChevronRight, 
  Plus, UploadCloud, FileJson, Palette, Globe, 
  FileText, Code2, Bug, BookOpen, RefreshCw, LayoutTemplate,
  Cpu, Sparkles, FolderOpen, Search, Menu, Edit2, MoreHorizontal,
  ChevronDown, FilePlus, FolderPlus, Image, Database, FileCog, File
} from 'lucide-react';
import { ModelId, FileData } from '../types';

interface SidebarProps {
  selectedModel: ModelId;
  onSelectModel: (id: ModelId) => void;
  onClearChat: () => void;
  files: Record<string, FileData>;
  onFileSelect: (filename: string) => void;
  selectedFile: string | null;
  onCreateFile: () => void;
  onDeleteFile: (filename: string) => void;
  onRenameItem: (oldPath: string, newName: string) => void;
  onOpenSettings: () => void;
  onLoadProject: () => void;
  onTriggerTool: (action: string) => void;
}

type TreeNode = {
  name: string;
  path: string;
  type: 'file' | 'folder';
  children: Record<string, TreeNode>;
};

const getFileIcon = (filename: string) => {
  const name = filename.toLowerCase();
  const ext = name.split('.').pop();

  if (name === 'package.json') return <Box strokeWidth={2} className="w-3.5 h-3.5 text-burgundy-600" />;
  if (name.startsWith('tsconfig')) return <FileJson strokeWidth={2} className="w-3.5 h-3.5 text-ocean-700" />;
  if (name.startsWith('.env')) return <FileCog strokeWidth={2} className="w-3.5 h-3.5 text-slate-600" />;

  switch (ext) {
    case 'tsx': return <Code2 strokeWidth={2} className="w-3.5 h-3.5 text-ocean-500" />;
    case 'ts': return <Code2 strokeWidth={2} className="w-3.5 h-3.5 text-ocean-600" />;
    case 'jsx': return <FileCode strokeWidth={2} className="w-3.5 h-3.5 text-amber-500" />;
    case 'js': return <FileCode strokeWidth={2} className="w-3.5 h-3.5 text-amber-400" />;
    case 'json': return <FileJson strokeWidth={2} className="w-3.5 h-3.5 text-orange-400" />;
    case 'css':
    case 'scss':
    case 'less': return <Palette strokeWidth={2} className="w-3.5 h-3.5 text-pink-500" />;
    case 'html': return <Globe strokeWidth={2} className="w-3.5 h-3.5 text-emerald-500" />;
    case 'md': return <FileText strokeWidth={2} className="w-3.5 h-3.5 text-indigo-400" />;
    case 'png':
    case 'jpg':
    case 'jpeg':
    case 'svg':
    case 'gif': return <Image strokeWidth={2} className="w-3.5 h-3.5 text-purple-500" />;
    case 'sql': return <Database strokeWidth={2} className="w-3.5 h-3.5 text-cyan-600" />;
    case 'yml':
    case 'yaml':
    case 'xml': return <FileCog strokeWidth={2} className="w-3.5 h-3.5 text-slate-500" />;
    default: return <File strokeWidth={2} className="w-3.5 h-3.5 text-slate-400" />;
  }
};

const FileTreeItem: React.FC<{
  node: TreeNode;
  level: number;
  selectedFile: string | null;
  onFileSelect: (filename: string) => void;
  onDeleteFile: (filename: string) => void;
  onRenameItem: (oldPath: string, newName: string) => void;
}> = ({ node, level, selectedFile, onFileSelect, onDeleteFile, onRenameItem }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(node.name);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleRenameSubmit = () => {
    if (editName.trim() && editName !== node.name) {
      onRenameItem(node.path, editName.trim());
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleRenameSubmit();
    if (e.key === 'Escape') {
      setEditName(node.name);
      setIsEditing(false);
    }
  };

  const indentStyle = { paddingLeft: `${level * 12 + 12}px` };

  if (node.type === 'folder') {
    return (
      <div className="relative select-none">
        {/* Indentation Guide */}
        {level > 0 && (
          <div 
            className="absolute left-0 top-0 bottom-0 w-px bg-slate-100" 
            style={{ left: `${level * 12 + 19}px` }} 
          />
        )}
        
        <div 
          className="group flex items-center justify-between py-1 pr-2 text-xs text-slate-600 hover:text-ocean-900 hover:bg-slate-50 cursor-pointer transition-colors border border-transparent hover:border-slate-100 mb-[1px]"
          style={indentStyle}
          onClick={() => setIsOpen(!isOpen)}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
           <div className="flex items-center gap-1.5 flex-1 overflow-hidden min-w-0">
              <span className={`transition-transform duration-200 ${isOpen ? 'rotate-90 text-slate-400' : 'text-slate-300'}`}>
                <ChevronRight strokeWidth={2} className="w-3 h-3" />
              </span>
              <FolderOpen strokeWidth={2} className={`w-3.5 h-3.5 flex-shrink-0 transition-colors ${isOpen ? 'text-ocean-500 fill-ocean-50' : 'text-slate-400'}`} />
              <span className="truncate font-bold tracking-tight">{node.name}</span>
           </div>
        </div>
        
        {isOpen && (
          <div>
            {(Object.values(node.children) as TreeNode[])
              .sort((a, b) => {
                  if (a.type === b.type) return a.name.localeCompare(b.name);
                  return a.type === 'folder' ? -1 : 1;
              })
              .map((child) => (
              <FileTreeItem 
                key={child.path} 
                node={child} 
                level={level + 1}
                selectedFile={selectedFile}
                onFileSelect={onFileSelect}
                onDeleteFile={onDeleteFile}
                onRenameItem={onRenameItem}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // File Item
  return (
    <div className="relative group select-none">
      {level > 0 && (
        <div 
          className="absolute left-0 top-0 bottom-0 w-px bg-slate-100" 
          style={{ left: `${level * 12 + 19}px` }} 
          />
      )}
      <div
        onClick={() => !isEditing && onFileSelect(node.path)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`flex items-center justify-between py-1.5 pr-2 pl-2 text-xs cursor-pointer transition-all border-l-2 mb-[1px] ${
          selectedFile === node.path 
            ? 'bg-ocean-50/50 border-ocean-500 text-ocean-700 shadow-sm' 
            : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50 hover:border-slate-200'
        }`}
        style={indentStyle}
      >
        <div className="flex items-center gap-2 flex-1 overflow-hidden min-w-0">
          <span className="shrink-0 opacity-90">{getFileIcon(node.name)}</span>
          {isEditing ? (
            <input
              ref={inputRef}
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={handleRenameSubmit}
              onKeyDown={handleKeyDown}
              onClick={(e) => e.stopPropagation()}
              className="flex-1 bg-white border border-ocean-300 rounded px-1 py-0.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-ocean-100 min-w-0"
            />
          ) : (
            <span className={`truncate ${selectedFile === node.path ? 'font-bold' : 'font-medium'}`}>{node.name}</span>
          )}
        </div>

        {!isEditing && isHovered && (
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 backdrop-blur-sm rounded-md shadow-sm border border-slate-100 ml-2">
             <button 
              onClick={(e) => { e.stopPropagation(); setIsEditing(true); }}
              className="p-1 hover:bg-slate-100 text-slate-400 hover:text-ocean-600 rounded transition-colors"
              title="Rename"
            >
              <Edit2 strokeWidth={1.5} className="w-3 h-3" />
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); onDeleteFile(node.path); }} 
              className="p-1 hover:bg-burgundy-50 text-slate-400 hover:text-burgundy-600 rounded transition-colors"
              title="Delete"
            >
              <Trash2 strokeWidth={1.5} className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({ 
  files, onFileSelect, selectedFile, onCreateFile, onDeleteFile, onRenameItem, onOpenSettings, onLoadProject, onTriggerTool, onClearChat
}) => {
  const [activeTab, setActiveTab] = useState<'explorer' | 'tools' | null>('explorer');

  const tree = useMemo(() => {
    const root: Record<string, TreeNode> = {};
    Object.keys(files).forEach(path => {
      const parts = path.split('/');
      let current = root;
      parts.forEach((part, i) => {
        const isFile = i === parts.length - 1;
        if (!current[part]) {
          current[part] = { name: part, path: parts.slice(0, i + 1).join('/'), type: isFile ? 'file' : 'folder', children: {} };
        }
        if (!isFile) current = current[part].children;
      });
    });
    return root;
  }, [files]);

  const ActivityButton = ({ icon: Icon, active, onClick, tooltip }: any) => (
    <button
      onClick={onClick}
      title={tooltip}
      className={`p-3 rounded-xl transition-all duration-300 relative group flex justify-center items-center mb-2 ${
        active 
          ? 'bg-white text-ocean-600 shadow-[0_4px_12px_-2px_rgba(14,165,233,0.15)] ring-1 ring-ocean-100 scale-105' 
          : 'text-slate-400 hover:text-slate-600 hover:bg-white/60 hover:shadow-sm'
      }`}
    >
      <Icon strokeWidth={1.5} className="w-5 h-5" />
      
      {/* Tooltip */}
      <div className="absolute left-full ml-4 px-3 py-1.5 bg-slate-800 text-white text-[10px] rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 whitespace-nowrap z-50 font-medium translate-x-[-10px] group-hover:translate-x-0 shadow-xl">
        {tooltip}
        {/* Little arrow */}
        <div className="absolute top-1/2 -left-1 -mt-1 border-4 border-transparent border-r-slate-800" />
      </div>
    </button>
  );

  return (
    <aside className="flex h-full z-40 relative select-none">
      {/* Activity Bar - Level 2 Depth */}
      <div className="w-[68px] bg-slate-50/80 backdrop-blur-sm flex flex-col items-center py-6 gap-2 z-30 shrink-0 border-r border-slate-200/50 shadow-[4px_0_24px_-4px_rgba(0,0,0,0.03)]">
         {/* Brand Icon */}
         <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-burgundy-900 to-burgundy-800 flex items-center justify-center shadow-lg shadow-burgundy-900/20 ring-1 ring-burgundy-900/10 mb-6 shrink-0 group cursor-pointer hover:scale-105 transition-transform duration-300">
           <Cpu strokeWidth={1.5} className="w-5 h-5 text-white" />
         </div>

         <div className="flex flex-col w-full px-3 gap-1">
            <ActivityButton 
                icon={FolderOpen} 
                active={activeTab === 'explorer'} 
                onClick={() => setActiveTab(activeTab === 'explorer' ? null : 'explorer')} 
                tooltip="Explorer" 
            />
            <ActivityButton 
                icon={Sparkles} 
                active={activeTab === 'tools'} 
                onClick={() => setActiveTab(activeTab === 'tools' ? null : 'tools')} 
                tooltip="AI Tools" 
            />
         </div>
         
         <div className="flex-1" />
         
         <div className="flex flex-col w-full px-3 pb-4">
            <ActivityButton icon={Settings} onClick={onOpenSettings} tooltip="Settings" />
         </div>
      </div>

      {/* Side Panel Drawer - Level 1 Depth */}
      <div className={`${activeTab ? 'w-[300px] opacity-100 translate-x-0' : 'w-0 opacity-0 -translate-x-4 overflow-hidden'} bg-white flex flex-col transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] relative z-20 shadow-[8px_0_40px_-8px_rgba(0,0,0,0.08)]`}>
         <div className="min-w-[300px] h-full flex flex-col border-r border-slate-100/50">
            
            {/* Header */}
            <div className="h-[52px] px-5 flex items-center justify-between border-b border-slate-50 bg-white relative z-10 shrink-0">
                <span className="text-[11px] font-black text-ocean-900 tracking-wider uppercase flex items-center gap-2">
                    {activeTab === 'explorer' ? 'Explorer' : 'Accelerators'}
                </span>
                {activeTab === 'explorer' && (
                    <div className="flex gap-1">
                        <button onClick={onLoadProject} className="p-1.5 rounded-lg hover:bg-ocean-50 hover:text-ocean-600 text-slate-400 transition-all border border-transparent" title="Load Demo Project">
                          <UploadCloud strokeWidth={1.5} className="w-4 h-4" />
                        </button>
                        <button onClick={onCreateFile} className="p-1.5 rounded-lg hover:bg-ocean-50 hover:text-ocean-600 text-slate-400 transition-all border border-transparent" title="New File">
                          <FilePlus strokeWidth={1.5} className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto py-2 flex flex-col gap-2 no-scrollbar relative z-10 custom-scrollbar bg-white">
                {activeTab === 'explorer' && (
                    <div className="pb-4">
                        {Object.keys(files).length === 0 ? (
                        <div className="px-6 py-12 text-center mx-4 mt-4 bg-white rounded-xl border border-dashed border-slate-200 flex flex-col items-center gap-3 shadow-sm">
                            <div className="w-12 h-12 rounded-full bg-white border border-slate-100 flex items-center justify-center shadow-sm">
                              <Box strokeWidth={1.5} className="w-6 h-6 text-slate-400" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-600">No Files Found</p>
                              <p className="text-[10px] text-slate-400 mt-1 max-w-[150px] mx-auto">Start by creating a file or loading a demo.</p>
                            </div>
                            <button onClick={onLoadProject} className="mt-2 px-4 py-2 bg-ocean-50 text-ocean-600 rounded-lg text-[10px] font-bold hover:bg-ocean-100 transition-colors">
                              Load Demo
                            </button>
                        </div>
                        ) : (
                        <div className="mt-2">
                          {(Object.values(tree) as TreeNode[])
                              .sort((a, b) => {
                                  if (a.type === b.type) return a.name.localeCompare(b.name);
                                  return a.type === 'folder' ? -1 : 1;
                              })
                              .map((node) => (
                              <FileTreeItem 
                                key={node.path} 
                                node={node} 
                                level={0} 
                                selectedFile={selectedFile} 
                                onFileSelect={onFileSelect} 
                                onDeleteFile={onDeleteFile} 
                                onRenameItem={onRenameItem} 
                              />
                          ))}
                        </div>
                        )}
                    </div>
                )}

                {activeTab === 'tools' && (
                    <div className="px-5 pt-4 space-y-4">
                        <div className="p-4 bg-gradient-to-br from-indigo-50 to-white border border-indigo-100 rounded-xl shadow-sm">
                           <h3 className="text-xs font-black text-indigo-900 mb-1">AI Accelerators</h3>
                           <p className="text-[10px] text-indigo-700/80 leading-relaxed">
                              Use these specialized agents to perform complex operations on your codebase.
                           </p>
                        </div>
                        
                        <div className="space-y-2">
                          {[
                          { icon: LayoutTemplate, label: 'Project Scan', desc: 'Analyze structure & dependencies', action: 'overview', color: 'text-ocean-600', bg: 'hover:border-ocean-200 hover:shadow-ocean-100/50' },
                          { icon: BookOpen, label: 'Code Audit', desc: 'Review architecture & patterns', action: 'analyze', color: 'text-emerald-600', bg: 'hover:border-emerald-200 hover:shadow-emerald-100/50' },
                          { icon: Bug, label: 'Security Check', desc: 'Find bugs & vulnerabilities', action: 'bugs', color: 'text-burgundy-700', bg: 'hover:border-burgundy-200 hover:shadow-burgundy-100/50' },
                          { icon: RefreshCw, label: 'Refactor Assistant', desc: 'Modernize & clean up code', action: 'refactor', color: 'text-amber-600', bg: 'hover:border-amber-200 hover:shadow-amber-100/50' }
                          ].map((t, i) => (
                          <button 
                              key={i} 
                              onClick={() => onTriggerTool(t.action)}
                              className={`w-full flex items-start gap-3 px-3 py-3 rounded-xl border border-slate-100 bg-white transition-all group hover:shadow-sm hover:-translate-y-0.5 active:scale-95 duration-200 text-left ${t.bg}`}
                          >
                              <div className={`p-2 bg-slate-50 rounded-lg group-hover:bg-white transition-colors shrink-0 mt-0.5 border border-slate-100`}>
                                  <t.icon strokeWidth={2} className={`w-4 h-4 ${t.color}`} />
                              </div>
                              <div>
                                  <span className="block text-[11px] font-bold text-slate-700 group-hover:text-slate-900">{t.label}</span>
                                  <span className="block text-[10px] text-slate-400 group-hover:text-slate-500 mt-0.5">{t.desc}</span>
                              </div>
                          </button>
                          ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-100 bg-white relative z-10">
                <button onClick={onClearChat} className="w-full flex items-center justify-center gap-2 px-4 py-2 text-[10px] font-bold text-slate-500 hover:text-burgundy-600 hover:bg-burgundy-50 rounded-lg transition-all group border border-dashed border-slate-200 hover:border-burgundy-200">
                    <Trash2 strokeWidth={1.5} className="w-3.5 h-3.5" /> 
                    <span>Clear Chat History</span>
                </button>
            </div>
         </div>
      </div>
    </aside>
  );
};


import React, { useState, useEffect, useRef } from 'react';
import { 
  FilePlus, UploadCloud, LayoutTemplate, BookOpen, Bug, RefreshCw, 
  Terminal, Trash2, Cpu, Check, 
  Code, FolderPlus, Download, Shield, 
  Box, Layers, Zap, Grid, Command, Share2, PanelRight,
  Pin, PinOff,
  Key, Mic, UserCog,
  Hammer, Search, Move, FileEdit, FileText, PlayCircle, History, AlertTriangle,
  Lock, Unlock, Eye, PenLine, Settings, MonitorPlay, Sparkles, BrainCircuit, Gauge,
  FolderTree, X, FileJson, FileCode, Palette, Globe, File, Copy, Upload, Home
} from 'lucide-react';
import { ModelId, FileData } from '../types';
import { SUPPORTED_MODELS } from '../constants';

interface RibbonProps {
  onNewFile: () => void;
  onLoadDemo: () => void;
  onImportProject: (files: Record<string, FileData>) => void;
  onTriggerTool: (action: string) => void;
  onToggleChat: () => void;
  onOpenSettings: () => void;
  onClearChat: () => void;
  chatVisible: boolean;
  selectedModel: ModelId;
  onSelectModel: (id: ModelId) => void;
  onManageApiKey: () => void;
  onChangeVoice: () => void;
  onChangePersonality: () => void;
  onRunMcpTool: (tool: string) => void;
  agentConfig?: { apiKey: string, voice: string, persona: string };
  files?: Record<string, FileData>;
  isListening?: boolean;
  onToggleListening?: () => void;
}

type TabId = 'home' | 'intelligence' | 'view' | 'settings' | 'mcp';

export const Ribbon: React.FC<RibbonProps> = ({
  onNewFile,
  onLoadDemo,
  onImportProject,
  onTriggerTool,
  onToggleChat,
  onClearChat,
  chatVisible,
  selectedModel,
  onSelectModel,
  onManageApiKey,
  onChangeVoice,
  onChangePersonality,
  onRunMcpTool,
  agentConfig,
  files = {},
  isListening,
  onToggleListening
}) => {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [isPinned, setIsPinned] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [safeMode, setSafeMode] = useState(true);
  const [toolHistory, setToolHistory] = useState<string[]>([]);
  const [toolStatuses, setToolStatuses] = useState<Record<string, 'running' | 'success' | 'error'>>({});
  const [showStructureModal, setShowStructureModal] = useState(false);
  const [copyStatus, setCopyStatus] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isExpanded = isPinned || isHovered;

  const tabs: { id: TabId, label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'intelligence', label: 'Intelligence' },
    { id: 'mcp', label: 'MCP Tools' },
    { id: 'view', label: 'View' },
    { id: 'settings', label: 'Settings' }
  ];

  const handleToolClick = (tool: string) => {
    // Set running state
    setToolStatuses(prev => ({ ...prev, [tool]: 'running' }));
    setToolHistory(prev => [tool, ...prev].slice(0, 5));
    
    // Execute tool
    onRunMcpTool(tool);

    // Simulate successful execution after delay (since actual completion is async in chat)
    setTimeout(() => {
      setToolStatuses(prev => ({ ...prev, [tool]: 'success' }));
      
      // Clear status after showing success state
      setTimeout(() => {
        setToolStatuses(prev => {
          const next = { ...prev };
          delete next[tool];
          return next;
        });
      }, 2000);
    }, 1200);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
        try {
            const content = ev.target?.result as string;
            const data = JSON.parse(content);
            onImportProject(data);
        } catch (err) {
            console.error(err);
            alert("Failed to import project. Invalid JSON.");
        }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  const handleExportClick = () => {
    if (Object.keys(files).length === 0) {
      alert("No files to export.");
      return;
    }
    const jsonString = JSON.stringify(files, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gemini-project-${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyProject = () => {
    if (Object.keys(files).length === 0) {
      alert("No files to copy.");
      return;
    }
    navigator.clipboard.writeText(JSON.stringify(files, null, 2))
        .then(() => {
             setCopyStatus(true);
             setTimeout(() => setCopyStatus(false), 2000);
        })
        .catch(console.error);
  };

  const getFileIcon = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'tsx':
      case 'ts': return <Code strokeWidth={1.5} className="w-4 h-4 text-ocean-600" />;
      case 'jsx':
      case 'js': return <FileCode strokeWidth={1.5} className="w-4 h-4 text-amber-500" />;
      case 'json': return <FileJson strokeWidth={1.5} className="w-4 h-4 text-orange-400" />;
      case 'css':
      case 'scss': return <Palette strokeWidth={1.5} className="w-4 h-4 text-pink-500" />;
      case 'html': return <Globe strokeWidth={1.5} className="w-4 h-4 text-emerald-500" />;
      default: return <FileText strokeWidth={1.5} className="w-4 h-4 text-slate-400" />;
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <div className="flex items-center h-full animate-fade-in px-2 gap-4">
            <RibbonGroup label="Exchange" isExpanded={isExpanded}>
              <RibbonButton icon={Upload} label="Import" onClick={handleImportClick} color="text-ocean-600" isExpanded={isExpanded} />
              <input type="file" ref={fileInputRef} onChange={handleFileImport} className="hidden" accept=".json" />
              <RibbonButton icon={Download} label="Export" onClick={handleExportClick} color="text-ocean-600" isExpanded={isExpanded} />
              <RibbonButton 
                icon={copyStatus ? Check : Copy} 
                label={copyStatus ? "Copied" : "Copy"} 
                onClick={handleCopyProject} 
                color={copyStatus ? "text-emerald-600" : "text-ocean-900/70"} 
                active={copyStatus}
                isExpanded={isExpanded} 
              />
            </RibbonGroup>
            <RibbonDivider />
            <RibbonGroup label="Create" isExpanded={isExpanded}>
              <RibbonButton icon={FilePlus} label="New File" onClick={onNewFile} color="text-ocean-600" isExpanded={isExpanded} />
              <RibbonButton icon={FolderPlus} label="New Folder" onClick={() => alert("Create a file with a path (e.g. 'src/utils/helper.ts') to automatically create folders.")} color="text-ocean-600" isExpanded={isExpanded} />
            </RibbonGroup>
            <RibbonDivider />
            <RibbonGroup label="Project" isExpanded={isExpanded}>
              <RibbonButton icon={UploadCloud} label="Load Demo" onClick={onLoadDemo} color="text-burgundy-700" isExpanded={isExpanded} />
              <RibbonButton icon={FolderTree} label="Structure" onClick={() => setShowStructureModal(true)} color="text-indigo-600" isExpanded={isExpanded} />
              <RibbonButton icon={Share2} label="Share" onClick={() => {}} color="text-ocean-900/60" isExpanded={isExpanded} />
            </RibbonGroup>
          </div>
        );
      case 'intelligence':
        return (
          <div className="flex items-center h-full animate-fade-in px-2 gap-4">
            <RibbonGroup label="Analysis" isExpanded={isExpanded}>
              <RibbonButton icon={LayoutTemplate} label="Overview" onClick={() => onTriggerTool('overview')} color="text-ocean-700" isExpanded={isExpanded} />
              <RibbonButton icon={BookOpen} label="Deep Audit" onClick={() => onTriggerTool('analyze')} color="text-emerald-600" isExpanded={isExpanded} />
            </RibbonGroup>
            <RibbonDivider />
            <RibbonGroup label="Refactoring" isExpanded={isExpanded}>
              <RibbonButton icon={Bug} label="Debug" onClick={() => onTriggerTool('bugs')} color="text-burgundy-700" isExpanded={isExpanded} />
              <RibbonButton icon={RefreshCw} label="Refactor" onClick={() => onTriggerTool('refactor')} color="text-ocean-600" isExpanded={isExpanded} />
              <RibbonButton icon={Zap} label="Optimize" onClick={() => {}} color="text-amber-500" isExpanded={isExpanded} />
            </RibbonGroup>
            <RibbonDivider />
             <RibbonGroup label="Input" isExpanded={isExpanded}>
               <RibbonButton 
                 icon={Mic} 
                 label={isListening ? "Listening" : "Voice Cmd"} 
                 onClick={onToggleListening || (() => {})} 
                 color={isListening ? "text-burgundy-600 animate-pulse" : "text-ocean-900/70"} 
                 active={isListening}
                 isExpanded={isExpanded} 
               />
            </RibbonGroup>
          </div>
        );
      case 'mcp':
        return (
          <div className="flex items-center h-full animate-fade-in px-2 gap-4">
            <RibbonGroup label="File System" isExpanded={isExpanded}>
              <div className="flex gap-1.5">
                <McpToolButton 
                  tool="create_file" icon={FilePlus} label="Create" permission="write" 
                  onClick={() => handleToolClick('create_file')} status={toolStatuses['create_file']} 
                  isExpanded={isExpanded}
                />
                <McpToolButton 
                  tool="read_file" icon={FileText} label="Read" permission="read" 
                  onClick={() => handleToolClick('read_file')} status={toolStatuses['read_file']} 
                  isExpanded={isExpanded}
                />
                <McpToolButton 
                  tool="write_code" icon={FileEdit} label="Write" permission="write" 
                  onClick={() => handleToolClick('write_code')} status={toolStatuses['write_code']} 
                  isExpanded={isExpanded}
                />
                <McpToolButton 
                  tool="move_file" icon={Move} label="Move" permission="write" 
                  onClick={() => handleToolClick('move_file')} status={toolStatuses['move_file']} 
                  isExpanded={isExpanded}
                />
                <McpToolButton 
                  tool="delete_file" icon={Trash2} label="Delete" permission="delete" 
                  onClick={() => handleToolClick('delete_file')} status={toolStatuses['delete_file']}
                  safeMode={safeMode}
                  isExpanded={isExpanded}
                />
                <McpToolButton 
                  tool="search_files" icon={Search} label="Search" permission="read" 
                  onClick={() => handleToolClick('search_files')} status={toolStatuses['search_files']} 
                  isExpanded={isExpanded}
                />
              </div>
            </RibbonGroup>
            <RibbonDivider />
            <RibbonGroup label="Runtime" isExpanded={isExpanded}>
               <div className="flex gap-1.5">
                 <McpToolButton 
                  tool="run" icon={Terminal} label="Execute" permission="execute" 
                  onClick={() => handleToolClick('run')} status={toolStatuses['run']} 
                  isExpanded={isExpanded}
                />
                <McpToolButton 
                  tool="project_overview" icon={LayoutTemplate} label="Scan" permission="read" 
                  onClick={() => handleToolClick('project_overview')} status={toolStatuses['project_overview']} 
                  isExpanded={isExpanded}
                />
               </div>
            </RibbonGroup>
            <RibbonDivider />
            <RibbonGroup label="Safety" isExpanded={isExpanded}>
               <div className="flex flex-col gap-2 items-center justify-center px-1">
                  <button 
                    onClick={() => setSafeMode(!safeMode)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all border shadow-sm ${
                      safeMode ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-amber-50 border-amber-200 text-amber-700'
                    }`}
                    title={safeMode ? "Destructive actions require confirmation" : "Safe mode disabled"}
                  >
                    {safeMode ? <Lock strokeWidth={1.5} className="w-3.5 h-3.5" /> : <Unlock strokeWidth={1.5} className="w-3.5 h-3.5" />}
                    <span className={!isExpanded ? 'hidden' : ''}>{safeMode ? 'Safe Mode' : 'Unrestricted'}</span>
                  </button>
                  
                  {isExpanded && (
                    <div className="relative group/history w-full">
                       <button className="w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[10px] font-bold text-slate-500 hover:border-slate-300 hover:text-slate-600 transition-colors shadow-sm">
                          <span className="flex items-center gap-1.5"><History strokeWidth={1.5} className="w-3.5 h-3.5" /> History</span>
                          <div className="bg-slate-100 text-slate-600 px-1.5 rounded-md text-[9px] min-w-[16px] text-center">{toolHistory.length}</div>
                       </button>
                    </div>
                  )}
               </div>
            </RibbonGroup>
          </div>
        );
      case 'view':
        return (
          <div className="flex items-center h-full animate-fade-in px-2 gap-4">
            <RibbonGroup label="Panels" isExpanded={isExpanded}>
              <RibbonButton 
                icon={Terminal} 
                label={chatVisible ? "Hide Console" : "Show Console"} 
                onClick={onToggleChat} 
                active={chatVisible}
                color="text-ocean-900/70"
                isExpanded={isExpanded}
              />
              <RibbonButton icon={Layers} label="Sidebar" onClick={() => {}} active color="text-ocean-900/70" isExpanded={isExpanded} />
              <RibbonButton icon={PanelRight} label="Inspector" onClick={() => {}} color="text-ocean-900/50" isExpanded={isExpanded} />
            </RibbonGroup>
            <RibbonDivider />
            <RibbonGroup label="Editor" isExpanded={isExpanded}>
              <RibbonButton icon={Code} label="Format" onClick={() => onTriggerTool('refactor')} color="text-ocean-600" isExpanded={isExpanded} />
              <RibbonButton icon={Grid} label="Minimap" onClick={() => {}} color="text-ocean-900/50" isExpanded={isExpanded} />
              <RibbonButton icon={MonitorPlay} label="Preview" onClick={() => {}} color="text-ocean-900/50" isExpanded={isExpanded} />
            </RibbonGroup>
          </div>
        );
      case 'settings':
        return (
          <div className="flex items-center h-full animate-fade-in px-4 gap-6">
            <RibbonGroup label="Model Intelligence" isExpanded={isExpanded}>
              <div className={`grid grid-cols-2 gap-3 w-[280px] ${!isExpanded && 'hidden'}`}>
                {/* Reasoning Models */}
                <div className="space-y-1">
                   <div className="flex items-center gap-1.5 px-1 mb-0.5 opacity-60">
                      <BrainCircuit strokeWidth={2} className="w-3 h-3 text-ocean-600" />
                      <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500">Reasoning</span>
                   </div>
                   {SUPPORTED_MODELS.filter(m => m.id.includes('preview')).map(model => (
                     <button
                        key={model.id}
                        onClick={() => onSelectModel(model.id)}
                        className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-[10px] font-bold transition-all border group ${
                          selectedModel === model.id 
                            ? 'bg-ocean-600 border-ocean-600 text-white shadow-md shadow-ocean-600/20' 
                            : 'bg-white border-slate-200 text-slate-600 hover:border-ocean-300 hover:text-ocean-700 hover:shadow-sm'
                        }`}
                      >
                        <span className="truncate">{model.name.replace('Gemini 3.0 ', '')}</span>
                        {selectedModel === model.id && <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
                      </button>
                   ))}
                </div>
                
                {/* Efficiency Models */}
                <div className="space-y-1">
                   <div className="flex items-center gap-1.5 px-1 mb-0.5 opacity-60">
                      <Gauge strokeWidth={2} className="w-3 h-3 text-emerald-600" />
                      <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500">Efficiency</span>
                   </div>
                   {SUPPORTED_MODELS.filter(m => !m.id.includes('preview')).map(model => (
                     <button
                        key={model.id}
                        onClick={() => onSelectModel(model.id)}
                        className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-[10px] font-bold transition-all border group ${
                          selectedModel === model.id 
                            ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/20' 
                            : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-300 hover:text-emerald-700 hover:shadow-sm'
                        }`}
                      >
                        <span className="truncate">{model.name.replace('Gemini ', '')}</span>
                        {selectedModel === model.id && <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
                      </button>
                   ))}
                </div>
              </div>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Access" isExpanded={isExpanded}>
               <div className={`flex h-full items-center ${!isExpanded && 'hidden'}`}>
                 <AgentTile 
                    icon={Key} 
                    label="API Key" 
                    value={agentConfig?.apiKey ? "Active" : "Missing"} 
                    theme={agentConfig?.apiKey ? 'emerald' : 'slate'}
                    active={!!agentConfig?.apiKey}
                    onClick={onManageApiKey}
                 />
               </div>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="Voice" isExpanded={isExpanded}>
              <div className={`flex h-full items-center ${!isExpanded && 'hidden'}`}>
                 <AgentTile 
                    icon={Mic} 
                    label="Voice" 
                    value={agentConfig?.voice || "Default"} 
                    theme="ocean"
                    active={agentConfig?.voice !== 'Kore'}
                    onClick={onChangeVoice}
                 />
              </div>
            </RibbonGroup>

             <RibbonDivider />

            <RibbonGroup label="Agent" isExpanded={isExpanded}>
              <div className={`flex h-full items-center ${!isExpanded && 'hidden'}`}>
                 <AgentTile 
                    icon={UserCog} 
                    label="Persona" 
                    value={agentConfig?.persona || "Default"} 
                    theme="indigo"
                    active={agentConfig?.persona !== 'Professional'}
                    onClick={onChangePersonality}
                 />
              </div>
            </RibbonGroup>

            <RibbonDivider />

            <RibbonGroup label="System Operations" isExpanded={isExpanded}>
              <div className={`flex gap-2 items-center ${!isExpanded && 'hidden'}`}>
                <RibbonButton icon={Trash2} label="Reset Chat" onClick={onClearChat} color="text-burgundy-600" isExpanded={isExpanded} />
                <RibbonButton icon={Shield} label="Security" onClick={() => {}} color="text-ocean-900/60" isExpanded={isExpanded} />
              </div>
            </RibbonGroup>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <div 
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`bg-gradient-to-b from-ocean-50 to-white backdrop-blur-xl border-b border-ocean-100 z-50 select-none shadow-[0_4px_20px_-8px_rgba(14,165,233,0.1)] flex flex-col shrink-0 relative overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)] ${
          isExpanded ? 'h-[150px]' : 'h-[80px]'
        }`}
      >
        {/* Background Decor */}
        <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
           <Sparkles strokeWidth={0.5} className="w-64 h-64 rotate-12 text-ocean-900" />
        </div>

        {/* Top Bar */}
        <div className="flex items-center px-6 h-[52px] relative z-10 shrink-0 border-b border-ocean-100/50">
          <div className="flex items-center gap-3 mr-10 group cursor-pointer select-none">
             <div className="w-8 h-8 bg-gradient-to-br from-ocean-600 to-ocean-500 rounded-lg flex items-center justify-center shadow-lg shadow-ocean-500/20 group-hover:scale-105 transition-transform duration-300">
               <Cpu strokeWidth={1.5} className="w-5 h-5 text-white" />
             </div>
             <div className="flex flex-col">
               <span className="text-sm font-black text-ocean-900 leading-none tracking-tight group-hover:text-ocean-700 transition-colors">GEMINI</span>
               <span className="text-[9px] font-bold text-ocean-400 tracking-[0.2em] uppercase mt-0.5">Studio</span>
             </div>
          </div>
          
          <div className="flex h-full gap-1 items-end">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabId)}
                className={`relative px-5 py-3 text-[11px] font-bold transition-all rounded-t-xl z-10 -mb-[1px] group ${
                  activeTab === tab.id 
                    ? 'text-ocean-900 bg-white border-b-2 border-ocean-500 shadow-sm' 
                    : 'text-ocean-900/50 hover:text-ocean-800 hover:bg-white/40'
                }`}
              >
                <span className="relative z-10">{tab.label}</span>
                {activeTab === tab.id && <div className="absolute inset-0 bg-gradient-to-t from-white/50 to-transparent opacity-50 rounded-t-xl" />}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-4">
             {/* Agent Status Indicators */}
             <div className="flex items-center gap-1.5 mr-2">
               {agentConfig?.apiKey && (
                 <div className="p-1.5 bg-emerald-50 rounded-md border border-emerald-100" title="API Key Set">
                    <Key strokeWidth={2} className="w-3.5 h-3.5 text-emerald-600" />
                 </div>
               )}
               <div className="p-1.5 bg-slate-50 rounded-md border border-slate-100" title={`Voice: ${agentConfig?.voice}`}>
                  <Mic strokeWidth={2} className="w-3.5 h-3.5 text-slate-400" />
               </div>
             </div>

             {/* System Status */}
             <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200/60 rounded-full shadow-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-[pulse_3s_infinite]" />
                <span className="text-[10px] font-bold text-slate-600 tracking-wide">System Ready</span>
             </div>
             
             <div className="h-4 w-px bg-slate-200 mx-1" />
             
             <button 
               onClick={() => setIsPinned(!isPinned)}
               className={`p-2 rounded-lg transition-all ${isPinned ? 'text-ocean-600 bg-ocean-50' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'}`}
               title={isPinned ? "Unpin Ribbon" : "Pin Ribbon"}
             >
               {isPinned ? <Pin strokeWidth={1.5} className="w-4 h-4" /> : <PinOff strokeWidth={1.5} className="w-4 h-4" />}
             </button>
          </div>
        </div>

        {/* Ribbon Content Area */}
        <div className={`flex-1 px-6 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar relative z-10 transition-opacity duration-300`}>
          {renderContent()}
        </div>
      </div>

      {/* Project Structure Modal */}
      {showStructureModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/30 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 w-full max-w-lg overflow-hidden flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-200">
             {/* Header */}
             <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                <div>
                   <h3 className="text-sm font-black text-slate-800 uppercase tracking-wide flex items-center gap-2">
                     <FolderTree className="w-4 h-4 text-ocean-600" /> Project Overview
                   </h3>
                   <p className="text-[10px] text-slate-400 font-bold mt-0.5 uppercase tracking-wider">
                      {Object.keys(files).length} Files Detected
                   </p>
                </div>
                <button 
                   onClick={() => setShowStructureModal(false)}
                   className="p-2 text-slate-400 hover:text-slate-700 hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-200 hover:shadow-sm"
                >
                  <X className="w-5 h-5" strokeWidth={1.5} />
                </button>
             </div>
             
             {/* List */}
             <div className="overflow-y-auto p-4 flex-1 bg-white">
                {Object.keys(files).length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-48 text-slate-400 gap-3">
                     <FolderPlus strokeWidth={1} className="w-12 h-12 opacity-50" />
                     <p className="text-xs font-medium">No files in workspace</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                     {Object.entries(files).sort(([a], [b]) => a.localeCompare(b)).map(([path, d]) => {
                        const data = d as FileData;
                        return (
                        <div key={path} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-ocean-200 hover:bg-ocean-50/30 transition-all group">
                           <div className="p-2 bg-slate-50 rounded-lg group-hover:bg-white group-hover:shadow-sm transition-all border border-slate-100">
                              {getFileIcon(path)}
                           </div>
                           <div className="flex-1 min-w-0">
                              <div className="text-[13px] font-bold text-slate-700 font-mono truncate">{path}</div>
                              <div className="flex items-center gap-2 mt-0.5">
                                 <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider bg-slate-100 px-1.5 rounded-md">
                                    {data.language}
                                 </span>
                                 <span className="text-[10px] text-slate-400 font-medium">
                                    {data.content.length.toLocaleString()} chars
                                 </span>
                              </div>
                           </div>
                        </div>
                     )})}
                  </div>
                )}
             </div>
             
             {/* Footer */}
             <div className="bg-slate-50 px-6 py-3 border-t border-slate-100 flex justify-end">
                <button 
                  onClick={() => setShowStructureModal(false)}
                  className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-50 transition-all shadow-sm"
                >
                  Close Viewer
                </button>
             </div>
          </div>
        </div>
      )}
    </>
  );
};

// Sub-components

interface RibbonGroupProps {
  label: string;
  isExpanded: boolean;
  children: React.ReactNode;
}

const RibbonGroup: React.FC<RibbonGroupProps> = ({ label, children, isExpanded }) => (
  <div className={`flex flex-col h-full relative group/section min-w-max px-3 justify-between pb-1 border-r border-transparent last:border-0 transition-all ${!isExpanded ? 'justify-center' : ''}`}>
    <div className={`flex-1 flex items-center justify-center gap-2 ${!isExpanded ? 'hidden' : ''}`}>
      {children}
    </div>
    <div className={`flex justify-center mt-1 ${!isExpanded ? 'mt-0 items-center h-full' : ''}`}>
      <span className={`text-[9px] font-bold text-slate-400/80 uppercase tracking-[0.15em] group-hover/section:text-ocean-600 transition-colors ${!isExpanded ? 'text-[10px]' : ''}`}>{label}</span>
    </div>
  </div>
);

const RibbonDivider = () => (
  <div className="h-12 w-px bg-slate-200 mx-2" />
);

interface RibbonButtonProps {
  icon: any;
  label: string;
  onClick: () => void;
  color?: string;
  active?: boolean;
  isExpanded: boolean;
}

const RibbonButton: React.FC<RibbonButtonProps> = ({ icon: Icon, label, onClick, color = 'text-ocean-900/80', active, isExpanded }) => (
  <button
    onClick={onClick}
    title={isExpanded ? label : ''}
    className={`flex flex-col items-center justify-center gap-1.5 px-3 py-2 rounded-xl transition-all group/btn min-w-[56px] ${
      active 
        ? 'bg-white text-ocean-700 shadow-sm ring-1 ring-ocean-100 scale-105' 
        : 'hover:bg-white/60 hover:shadow-sm hover:ring-1 hover:ring-white/50 active:scale-95 text-slate-500 hover:text-ocean-700'
    }`}
  >
    <Icon strokeWidth={1.5} className={`w-5 h-5 transition-transform group-hover/btn:scale-110 ${active ? 'text-ocean-600' : color}`} />
    <span className={`text-[10px] font-bold leading-none mt-0.5 tracking-tight ${active ? 'text-ocean-800' : 'text-slate-500 group-hover/btn:text-slate-700'} ${!isExpanded ? 'hidden' : 'block'}`}>{label}</span>
  </button>
);

interface McpToolButtonProps {
  tool: string;
  icon: any;
  label: string;
  permission: 'read' | 'write' | 'execute' | 'delete';
  onClick: () => void;
  status?: 'running' | 'success' | 'error';
  safeMode?: boolean;
  isExpanded: boolean;
}

const McpToolButton: React.FC<McpToolButtonProps> = ({ tool, icon: Icon, label, permission, onClick, status, safeMode, isExpanded }) => {
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (confirming) {
      const t = setTimeout(() => setConfirming(false), 3000);
      return () => clearTimeout(t);
    }
  }, [confirming]);

  const handleClick = () => {
    if (safeMode && permission === 'delete') {
      if (!confirming) {
        setConfirming(true);
        return;
      }
    }
    onClick();
    setConfirming(false);
  };

  const getPermIcon = () => {
    switch (permission) {
      case 'read': return <Eye strokeWidth={2} className="w-2 h-2" />;
      case 'write': return <PenLine strokeWidth={2} className="w-2 h-2" />;
      case 'execute': return <Zap strokeWidth={2} className="w-2 h-2" />;
      case 'delete': return <Trash2 strokeWidth={2} className="w-2 h-2" />;
    }
  };

  const getColors = () => {
    if (confirming) return 'bg-burgundy-500 text-white shadow-md ring-2 ring-burgundy-200';
    if (status === 'success') return 'bg-emerald-50 text-emerald-600 border-emerald-200 ring-1 ring-emerald-100';
    if (status === 'error') return 'bg-burgundy-50 text-burgundy-600 border-burgundy-200 ring-1 ring-burgundy-100';
    
    switch (permission) {
      case 'read': return 'text-slate-600 hover:bg-white hover:shadow-sm hover:ring-1 hover:ring-white/50';
      case 'write': return 'text-ocean-600 hover:bg-white hover:shadow-sm hover:ring-1 hover:ring-white/50';
      case 'execute': return 'text-amber-600 hover:bg-white hover:shadow-sm hover:ring-1 hover:ring-white/50';
      case 'delete': return 'text-burgundy-600 hover:bg-white hover:shadow-sm hover:ring-1 hover:ring-white/50';
    }
  };

  return (
    <div className="relative group/tool">
       <button
        onClick={handleClick}
        title={label}
        className={`flex flex-col items-center justify-center gap-1.5 px-3 py-2 rounded-xl transition-all relative overflow-hidden active:scale-95 duration-200 min-w-[50px] ${getColors()}`}
       >
         {/* Status Dot */}
         <div className={`absolute top-2 right-2 w-1.5 h-1.5 rounded-full transition-all duration-300 ${
           status === 'running' ? 'bg-amber-500 animate-ping opacity-75' : 
           status === 'success' ? 'bg-emerald-500 opacity-100 scale-125' :
           status === 'error' ? 'bg-burgundy-500 opacity-100 scale-125' :
           'bg-transparent'
         }`} />

         <div className="relative">
            <Icon strokeWidth={1.5} className="w-5 h-5" />
            <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white flex items-center justify-center text-[8px] shadow-sm ${
              permission === 'delete' ? 'bg-burgundy-100 text-burgundy-700' : 'bg-slate-100 text-slate-500'
            }`}>
               {getPermIcon()}
            </div>
         </div>
         
         <span className={`text-[10px] font-bold leading-none mt-0.5 ${!isExpanded ? 'hidden' : 'block'}`}>{confirming ? 'Confirm?' : label}</span>
         
         {/* Inline Description (Tooltip) - Only show if expanded (since label is hidden) */}
         <div className={`absolute -bottom-10 opacity-0 group-hover/tool:opacity-100 transition-opacity bg-slate-800 text-white text-[9px] px-3 py-1.5 rounded-lg shadow-xl pointer-events-none whitespace-nowrap z-50 font-medium tracking-wide translate-y-2 group-hover/tool:translate-y-0 duration-200 ${!isExpanded ? 'hidden' : ''}`}>
            {tool} • {permission.toUpperCase()}
         </div>
       </button>
    </div>
  );
};

interface AgentTileProps {
  icon: any;
  label: string;
  value: string;
  theme: 'emerald' | 'ocean' | 'indigo' | 'slate';
  onClick: () => void;
  active?: boolean;
}

const AgentTile: React.FC<AgentTileProps> = ({ icon: Icon, label, value, theme, onClick, active }) => {
   const colors = {
     emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200', ring: 'ring-emerald-100', iconBg: 'bg-emerald-100' },
     ocean: { bg: 'bg-ocean-50', text: 'text-ocean-600', border: 'border-ocean-200', ring: 'ring-ocean-100', iconBg: 'bg-ocean-100' },
     indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-200', ring: 'ring-indigo-100', iconBg: 'bg-indigo-100' },
     slate: { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-200', ring: 'ring-slate-100', iconBg: 'bg-slate-100' },
   }[theme];

   return (
     <button
        onClick={onClick}
        title={label}
        className={`flex flex-col items-center justify-center w-[100px] h-full py-2 bg-white border rounded-xl hover:shadow-lg transition-all group relative overflow-hidden active:scale-95 duration-200 gap-2 ${
           active ? `border-${theme}-200 ring-1 ring-${theme}-100 shadow-sm` : 'border-slate-100 hover:border-slate-300 shadow-sm'
        }`}
     >
       <div className={`p-2.5 rounded-xl transition-all duration-300 group-hover:scale-110 ${active ? `${colors.bg} ${colors.text}` : 'bg-slate-50 text-slate-400 group-hover:text-slate-600'}`}>
          <Icon strokeWidth={1.5} className="w-5 h-5" />
       </div>
       
       <span className={`text-[10px] font-bold truncate max-w-full px-2 ${active ? 'text-slate-700' : 'text-slate-500'}`}>{value}</span>
       
       {active && <div className={`absolute top-2 right-2 w-1.5 h-1.5 rounded-full ${colors.text.replace('text', 'bg')}`} />}
     </button>
   );
};

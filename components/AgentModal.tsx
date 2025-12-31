
import React, { useState, useEffect } from 'react';
import { X, Key, Mic, UserCog, Zap, CheckCircle2, AlertCircle, ShieldCheck, Loader2, Save, Eye, EyeOff, Trash2, Briefcase, Heart, GraduationCap, Palette, ChevronRight } from 'lucide-react';
import { GeminiService } from '../services/geminiService';

interface AgentConfig {
  apiKey: string;
  voice: string;
  persona: string;
}

interface AgentModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab: 'connection' | 'voice' | 'identity';
  config: AgentConfig;
  onSave: (config: AgentConfig) => void;
}

const AGENTS = [
  {
    id: 'Professional',
    name: 'Senior Engineer',
    description: 'Production-ready code with strict adherence to best practices and minimal chatter.',
    icon: Briefcase,
    color: 'text-ocean-600',
    bg: 'bg-ocean-50',
    border: 'border-ocean-200',
    activeColor: 'bg-ocean-600'
  },
  {
    id: 'Friendly',
    name: 'Helpful Mentor',
    description: 'Patient explanations and guided problem-solving. Perfect for learning new concepts.',
    icon: Heart,
    color: 'text-rose-500',
    bg: 'bg-rose-50',
    border: 'border-rose-200',
    activeColor: 'bg-rose-500'
  },
  {
    id: 'Academic',
    name: 'Research Scientist',
    description: 'Deep theoretical analysis, citation of algorithms, and focus on formal correctness.',
    icon: GraduationCap,
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    activeColor: 'bg-amber-600'
  },
  {
    id: 'Creative',
    name: 'Product Designer',
    description: 'Focus on UX/UI, creative solutions, and aesthetically pleasing code structures.',
    icon: Palette,
    color: 'text-purple-600',
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    activeColor: 'bg-purple-600'
  }
];

export const AgentModal: React.FC<AgentModalProps> = ({
  isOpen,
  onClose,
  initialTab,
  config,
  onSave
}) => {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [localConfig, setLocalConfig] = useState(config);
  const [isTesting, setIsTesting] = useState(false);
  const [testStatus, setTestStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setLocalConfig(config);
      setTestStatus('idle');
      setShowKey(false);
    }
  }, [isOpen, initialTab, config]);

  // Keyboard Navigation for Agent Selection
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      
      if (e.key === 'Escape') {
        onClose();
        return;
      }

      if (activeTab === 'identity') {
        const currentIndex = AGENTS.findIndex(a => a.id === localConfig.persona);
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
          const nextIndex = (currentIndex + 1) % AGENTS.length;
          const newAgentId = AGENTS[nextIndex].id;
          const newConfig = { ...localConfig, persona: newAgentId };
          setLocalConfig(newConfig);
          onSave(newConfig); // Immediate update on keyboard nav
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
          const prevIndex = (currentIndex - 1 + AGENTS.length) % AGENTS.length;
          const newAgentId = AGENTS[prevIndex].id;
          const newConfig = { ...localConfig, persona: newAgentId };
          setLocalConfig(newConfig);
          onSave(newConfig); // Immediate update on keyboard nav
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeTab, localConfig, onClose, onSave]);

  if (!isOpen) return null;

  const handleTestConnection = async () => {
    if (!localConfig.apiKey) return;
    setIsTesting(true);
    setTestStatus('idle');
    try {
      const isValid = await GeminiService.validateApiKey(localConfig.apiKey);
      setTestStatus(isValid ? 'success' : 'error');
    } catch (e) {
      setTestStatus('error');
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = () => {
    onSave(localConfig);
    onClose();
  };

  const handleClearKey = () => {
    setLocalConfig(prev => ({ ...prev, apiKey: '' }));
    setTestStatus('idle');
  };

  const tabs = [
    { id: 'connection', label: 'Connection', icon: Key },
    { id: 'voice', label: 'Voice & Audio', icon: Mic },
    { id: 'identity', label: 'Agent Persona', icon: UserCog },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300">
      <div 
        className="bg-white border border-slate-100 rounded-[2rem] w-full max-w-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300 ring-1 ring-black/5 max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-50 bg-white sticky top-0 z-10">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-ocean-600 to-ocean-500 flex items-center justify-center shadow-lg shadow-ocean-500/20">
                <ShieldCheck strokeWidth={1.5} className="w-6 h-6 text-white" />
             </div>
             <div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">Agent Config</h2>
                <div className="flex items-center gap-2 mt-1">
                   <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Global Settings</p>
                </div>
             </div>
          </div>
          <button onClick={onClose} className="p-2.5 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded-xl transition-all">
            <X strokeWidth={1.5} className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex px-6 pt-2 border-b border-slate-100 gap-2 bg-white/80 backdrop-blur-sm sticky top-[96px] z-10">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-4 px-4 text-[11px] font-bold uppercase tracking-wider flex items-center gap-2 transition-all relative ${
                activeTab === tab.id ? 'text-ocean-600' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <tab.icon strokeWidth={2} className={`w-4 h-4 ${activeTab === tab.id ? 'text-ocean-500' : 'text-slate-300'}`} />
              {tab.label}
              {activeTab === tab.id && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-ocean-600 rounded-t-full shadow-[0_-2px_6px_rgba(14,165,233,0.3)]" />}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-8 min-h-[400px] bg-slate-50/50 overflow-y-auto">
          {activeTab === 'connection' && (
            <div className="space-y-6 animate-fade-in">
              <div className="space-y-3">
                <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest flex items-center justify-between">
                    Gemini API Key
                    <span className="text-[9px] text-slate-400 font-medium normal-case tracking-normal bg-white px-2 py-0.5 rounded-full border border-slate-100">Required for agent capabilities</span>
                </label>
                <div className="relative group">
                  <input 
                    type={showKey ? "text" : "password"}
                    value={localConfig.apiKey}
                    onChange={(e) => setLocalConfig(prev => ({ ...prev, apiKey: e.target.value }))}
                    placeholder="Enter your API Key (sk-...)"
                    className="w-full pl-11 pr-24 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-ocean-500/10 focus:border-ocean-500 font-mono text-sm shadow-sm transition-all"
                  />
                  <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                     <button onClick={() => setShowKey(!showKey)} className="p-1.5 text-slate-400 hover:text-ocean-600 hover:bg-ocean-50 rounded-lg transition-colors">
                       {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                     </button>
                  </div>
                </div>
                <div className="flex items-start gap-2 px-1">
                   <ShieldCheck className="w-3 h-3 text-emerald-500 mt-0.5" />
                   <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
                     Your key is processed locally and sent directly to Google's API. It is never stored on our servers.
                   </p>
                </div>
              </div>

              <div className="bg-white border border-slate-100 rounded-2xl p-6 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                    testStatus === 'success' ? 'bg-emerald-50 text-emerald-600 ring-4 ring-emerald-50' : 
                    testStatus === 'error' ? 'bg-burgundy-50 text-burgundy-600 ring-4 ring-burgundy-50' : 'bg-slate-50 text-ocean-600'
                  }`}>
                    {isTesting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5" strokeWidth={2} />}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-800">Connection Status</div>
                    <div className={`text-[10px] font-bold uppercase tracking-wide mt-0.5 ${
                      testStatus === 'success' ? 'text-emerald-600' : 
                      testStatus === 'error' ? 'text-burgundy-600' : 'text-slate-400'
                    }`}>
                      {testStatus === 'success' ? 'Verified & Ready' : 
                       testStatus === 'error' ? 'Validation Failed' : 'Not Tested'}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {localConfig.apiKey && (
                     <button 
                        onClick={handleClearKey}
                        className="px-4 py-2.5 bg-burgundy-50 border border-burgundy-100 text-burgundy-600 rounded-xl text-xs font-bold hover:bg-burgundy-100 transition-all shadow-sm active:scale-95 flex items-center gap-2"
                     >
                       <Trash2 className="w-3.5 h-3.5" /> Clear
                     </button>
                  )}
                  <button 
                    onClick={handleTestConnection}
                    disabled={isTesting || !localConfig.apiKey}
                    className="px-6 py-2.5 bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-slate-200 active:scale-95"
                  >
                    {isTesting ? 'Verifying...' : 'Test Connection'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'voice' && (
            <div className="space-y-6 animate-fade-in">
              <div className="space-y-4">
                 <div className="flex items-center justify-between">
                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Voice Model</label>
                    <span className="text-[9px] text-slate-400 bg-white px-2 py-1 rounded-md border border-slate-100">Select preferred synthesis voice</span>
                 </div>
                 <div className="grid grid-cols-1 gap-3">
                    {['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'].map(voice => (
                      <button
                        key={voice}
                        onClick={() => setLocalConfig(prev => ({ ...prev, voice }))}
                        className={`flex items-center justify-between px-5 py-4 rounded-2xl border transition-all group ${
                          localConfig.voice === voice 
                            ? 'bg-white border-ocean-200 shadow-lg shadow-ocean-100/30 ring-1 ring-ocean-50' 
                            : 'bg-white border-slate-100 hover:border-ocean-200 hover:shadow-md hover:-translate-y-0.5'
                        }`}
                      >
                         <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                              localConfig.voice === voice ? 'bg-ocean-500 text-white shadow-md shadow-ocean-500/20' : 'bg-slate-50 text-slate-400 group-hover:bg-ocean-50 group-hover:text-ocean-500'
                            }`}>
                              <Mic strokeWidth={1.5} className="w-5 h-5" />
                            </div>
                            <div className="text-left">
                                <div className={`text-sm font-bold ${localConfig.voice === voice ? 'text-ocean-900' : 'text-slate-700'}`}>{voice}</div>
                                <div className="text-[10px] text-slate-400 font-medium">Standard English (US)</div>
                            </div>
                         </div>
                         {localConfig.voice === voice && <div className="w-3 h-3 rounded-full bg-ocean-500 shadow-[0_0_8px_rgba(14,165,233,0.5)] border-2 border-white" />}
                      </button>
                    ))}
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'identity' && (
            <div className="space-y-6 animate-fade-in">
               <div className="flex items-center justify-between">
                  <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Select Agent Persona</label>
                  <span className="text-[9px] text-slate-400 font-medium bg-white border border-slate-100 px-2 py-1 rounded-md shadow-sm">Use ↑ ↓ arrows to navigate</span>
               </div>
               
               <div className="grid grid-cols-1 gap-4">
                  {AGENTS.map(agent => {
                    const isActive = localConfig.persona === agent.id;
                    return (
                      <button
                        key={agent.id}
                        onClick={() => {
                          const newConfig = { ...localConfig, persona: agent.id };
                          setLocalConfig(newConfig);
                          onSave(newConfig); // Immediate update on click
                        }}
                        className={`group relative flex items-start p-5 rounded-2xl border text-left transition-all duration-300 outline-none focus:ring-2 focus:ring-ocean-200 ${
                           isActive 
                             ? 'bg-white border-ocean-200 shadow-xl shadow-ocean-100/50 ring-1 ring-ocean-50 transform scale-[1.01]' 
                             : 'bg-white border-slate-100 hover:border-ocean-200 hover:shadow-lg hover:-translate-y-0.5'
                        }`}
                      >
                        <div className={`mt-0.5 w-12 h-12 rounded-xl flex items-center justify-center transition-all flex-shrink-0 mr-5 shadow-sm ${
                           isActive ? `${agent.bg} ${agent.color} ring-1 ring-inset ring-black/5` : 'bg-slate-50 text-slate-400 group-hover:bg-slate-100'
                        }`}>
                           <agent.icon strokeWidth={1.5} className="w-6 h-6" />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                           <div className="flex items-center justify-between mb-1.5">
                              <span className={`text-sm font-black tracking-tight ${isActive ? 'text-slate-900' : 'text-slate-700'}`}>
                                 {agent.name}
                              </span>
                              <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border ${
                                 isActive ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-slate-50 text-slate-400 border-slate-100'
                              }`}>
                                 {isActive ? (
                                    <>
                                       <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Active
                                    </>
                                 ) : (
                                    <>
                                       <div className="w-1.5 h-1.5 rounded-full bg-slate-300" /> Inactive
                                    </>
                                 )}
                              </div>
                           </div>
                           <p className="text-xs text-slate-500 leading-relaxed font-medium">
                              {agent.description}
                           </p>
                        </div>

                        {isActive && (
                           <div className={`absolute left-0 top-0 bottom-0 w-1.5 rounded-l-2xl ${agent.activeColor}`} />
                        )}
                      </button>
                    );
                  })}
               </div>
               
               <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-2xl flex gap-3 items-start mt-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-amber-800 font-medium leading-relaxed">
                    Switching agents immediately updates the system context for new messages. Previous conversation history retains the context of the agent active at that time.
                  </p>
               </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-100 bg-white flex justify-end gap-3 sticky bottom-0 z-10">
           <button 
             onClick={onClose}
             className="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 transition-all uppercase tracking-wide"
           >
             Close
           </button>
           {activeTab !== 'identity' && (
             <button 
               onClick={handleSave}
               className="px-8 py-3 rounded-xl bg-ocean-600 text-white text-xs font-bold hover:bg-ocean-700 shadow-lg shadow-ocean-600/20 transition-all active:scale-95 flex items-center gap-2 uppercase tracking-wide"
             >
               <Save className="w-4 h-4" />
               Save Config
             </button>
           )}
        </div>
      </div>
    </div>
  );
};

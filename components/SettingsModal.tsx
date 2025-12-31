
import React from 'react';
import { X, Check, Cpu, Zap, Shield, Sparkles, ChevronRight } from 'lucide-react';
import { ModelId, ModelOption } from '../types';
import { SUPPORTED_MODELS } from '../constants';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedModel: ModelId;
  onSelectModel: (id: ModelId) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  selectedModel,
  onSelectModel,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300">
      <div 
        className="bg-white border border-slate-100 rounded-[2rem] w-full max-w-2xl shadow-2xl flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-300 overflow-hidden ring-1 ring-black/5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-8 border-b border-slate-50 bg-white sticky top-0 z-20">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-ocean-600 to-ocean-500 flex items-center justify-center shadow-lg shadow-ocean-600/20">
                <Cpu strokeWidth={1.5} className="w-7 h-7 text-white" />
            </div>
            <div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase">System Config</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-bold">Environment Active</p>
                </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-3 text-slate-400 hover:text-slate-800 hover:bg-slate-50 rounded-2xl transition-all active:scale-90"
          >
            <X strokeWidth={1.5} className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar bg-slate-50/50">
          <section>
            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.25em] mb-5 flex items-center gap-2">
              <Sparkles strokeWidth={1.5} className="w-4 h-4 text-ocean-500" /> Model Selection
            </h3>
            <div className="grid grid-cols-1 gap-3">
              {SUPPORTED_MODELS.map((model: ModelOption) => (
                <button
                  key={model.id}
                  onClick={() => onSelectModel(model.id)}
                  className={`group relative flex items-start p-5 rounded-2xl border text-left transition-all duration-300 ${
                    selectedModel === model.id
                      ? 'bg-white border-ocean-200 shadow-lg shadow-ocean-100/50 ring-1 ring-ocean-50'
                      : 'bg-white border-slate-100 hover:border-slate-300 hover:shadow-md'
                  }`}
                >
                  <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all flex-shrink-0 mr-4 ${
                    selectedModel === model.id ? 'bg-ocean-600 border-ocean-600 text-white' : 'bg-slate-50 border-slate-200 group-hover:border-slate-300'
                  }`}>
                    {selectedModel === model.id && <Check strokeWidth={3} className="w-2.5 h-2.5" />}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-sm font-black tracking-tight ${selectedModel === model.id ? 'text-ocean-900' : 'text-slate-700'}`}>
                        {model.name}
                      </span>
                      {selectedModel === model.id && (
                        <span className="text-[9px] font-black bg-ocean-50 text-ocean-600 px-2 py-0.5 rounded-full uppercase tracking-widest border border-ocean-100">Active</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed font-medium">
                      {model.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
          
          <section className="p-6 bg-gradient-to-br from-white to-ocean-50/30 border border-slate-200 rounded-3xl relative overflow-hidden group shadow-sm">
             <div className="absolute -top-6 -right-6 p-4 opacity-[0.05] group-hover:scale-110 transition-transform duration-500">
                <Shield strokeWidth={0.5} className="w-40 h-40 text-ocean-900" />
             </div>
             <h4 className="text-xs font-black text-ocean-900 mb-3 flex items-center gap-2 uppercase tracking-widest">
                <Zap strokeWidth={1.5} className="w-4 h-4" /> Secure Context
             </h4>
             <p className="text-xs text-slate-500 leading-relaxed relative z-10 font-medium max-w-[90%]">
                Your workspace data is processed locally within the browser context. Communications with the Gemini Neural Engine are secured via industry-standard encryption. No session data persists after environment reset.
             </p>
          </section>
        </div>
        
        <div className="p-6 border-t border-slate-100 bg-white flex justify-end gap-3 z-20">
            <button 
                onClick={onClose}
                className="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 transition-all uppercase tracking-wide"
            >
                Cancel
            </button>
            <button 
                onClick={onClose}
                className="px-8 py-3 bg-ocean-600 hover:bg-ocean-700 text-white rounded-xl text-xs font-black tracking-[0.15em] transition-all shadow-lg shadow-ocean-600/20 active:scale-95 uppercase flex items-center gap-2"
            >
                Apply Changes <ChevronRight className="w-3 h-3" strokeWidth={3} />
            </button>
        </div>
      </div>
    </div>
  );
};

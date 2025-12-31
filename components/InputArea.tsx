
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Image as ImageIcon, X, Loader2, Mic, MicOff, AlertCircle } from 'lucide-react';

interface InputAreaProps {
  onSend: (text: string, image?: string) => void;
  isLoading: boolean;
  isListening: boolean;
  onListeningChange: (listening: boolean) => void;
}

declare global {
  interface Window { webkitSpeechRecognition: any; SpeechRecognition: any; }
}

export const InputArea: React.FC<InputAreaProps> = ({ onSend, isLoading, isListening, onListeningChange }) => {
  const [input, setInput] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);

  const handleSend = useCallback((textOverride?: string) => {
    const finalInput = textOverride !== undefined ? textOverride : input;
    if ((!finalInput.trim() && !selectedImage) || isLoading) return;
    onSend(finalInput, selectedImage || undefined);
    setInput('');
    setSelectedImage(null);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    if (isListening) recognitionRef.current?.stop();
  }, [input, selectedImage, isLoading, onSend, isListening]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US'; 
    recognition.continuous = false;
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (transcript) { setInput(transcript); handleSend(transcript); }
    };
    recognition.onerror = () => { onListeningChange(false); setError("Voice input failed"); setTimeout(() => setError(null), 3000); };
    recognition.onend = () => onListeningChange(false);
    recognitionRef.current = recognition;
    
    return () => {
        if (recognitionRef.current) recognitionRef.current.abort();
    };
  }, [handleSend, onListeningChange]);

  useEffect(() => {
      if (isListening) {
          try {
              recognitionRef.current?.start();
              setError(null);
          } catch(e) {
              // Ignore if already started
          }
      } else {
          recognitionRef.current?.stop();
      }
  }, [isListening]);

  const toggleListening = () => {
    onListeningChange(!isListening);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="px-6 py-6 bg-transparent relative z-20">
      {error && (
        <div className="mb-3 flex items-center gap-2 text-[11px] font-medium text-burgundy-700 bg-burgundy-50 px-4 py-2.5 rounded-xl border border-burgundy-100 animate-fade-in shadow-sm w-fit mx-auto absolute -top-12 left-0 right-0">
          <AlertCircle strokeWidth={1.5} className="w-3.5 h-3.5" /> {error}
        </div>
      )}
      
      {selectedImage && (
        <div className="absolute -top-24 left-6 animate-fade-in z-10">
          <div className="relative group">
            <img src={selectedImage} alt="preview" className="h-20 w-auto rounded-xl border border-slate-200 shadow-lg" />
            <button onClick={() => setSelectedImage(null)} className="absolute -top-2 -right-2 bg-slate-800 text-white rounded-full p-1.5 hover:bg-slate-900 shadow-md transition-transform hover:scale-110">
              <X strokeWidth={1.5} className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      <div className="flex items-end gap-3 bg-white/90 backdrop-blur-xl border border-slate-200/80 rounded-2xl p-2 transition-all shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:border-slate-300 focus-within:ring-4 focus-within:ring-ocean-500/10 focus-within:border-ocean-400/50">
        <div className="flex gap-1 pb-1">
            <button 
                onClick={() => fileInputRef.current?.click()} 
                className="p-2.5 text-slate-400 hover:text-ocean-600 hover:bg-ocean-50 rounded-xl transition-all active:scale-95"
                title="Attach Image"
            >
                <ImageIcon strokeWidth={1.5} className="w-5 h-5" />
            </button>
            <button 
                onClick={toggleListening}
                className={`p-2.5 rounded-xl transition-all active:scale-95 ${isListening ? 'text-burgundy-600 bg-burgundy-50 animate-pulse' : 'text-slate-400 hover:text-ocean-600 hover:bg-ocean-50'}`}
                title="Voice Input"
            >
                {isListening ? <MicOff strokeWidth={1.5} className="w-5 h-5" /> : <Mic strokeWidth={1.5} className="w-5 h-5" />}
            </button>
        </div>
        
        <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={(e) => { 
            const f = e.target.files?.[0]; 
            if (f) { const r = new FileReader(); r.onloadend = () => setSelectedImage(r.result as string); r.readAsDataURL(f); } 
        }} />

        <textarea 
          ref={textareaRef} 
          value={input} 
          onChange={(e) => { setInput(e.target.value); e.target.style.height = 'auto'; e.target.style.height = `${e.target.scrollHeight}px`; }}
          onKeyDown={handleKeyDown} 
          placeholder={isListening ? "Listening..." : "Ask Gemini to analyze code or run commands..."}
          rows={1} 
          disabled={isLoading} 
          className="flex-1 bg-transparent text-slate-800 placeholder-slate-400 resize-none py-3 focus:outline-none text-[14px] max-h-32 leading-relaxed"
        />

        <button 
          onClick={() => handleSend()} 
          disabled={(!input.trim() && !selectedImage) || isLoading}
          className={`p-3 rounded-xl transition-all transform active:scale-95 duration-200 ${
            (!input.trim() && !selectedImage) || isLoading 
              ? 'text-slate-300 bg-slate-100 cursor-not-allowed' 
              : 'bg-ocean-600 text-white hover:bg-ocean-700 shadow-lg shadow-ocean-600/20 hover:shadow-ocean-600/30'
          }`}
        >
          {isLoading ? <Loader2 strokeWidth={1.5} className="w-5 h-5 animate-spin" /> : <Send strokeWidth={1.5} className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Copy, Check, Wand2, Image as ImageIcon } from 'lucide-react';

interface PromptDisplayProps {
  fullPrompt: string;
  onGenerate: () => void;
  isGenerating: boolean;
}

const PromptDisplay: React.FC<PromptDisplayProps> = ({ fullPrompt, onGenerate, isGenerating }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(fullPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!fullPrompt.trim()) return null;

  return (
    <div className="sticky bottom-4 z-20 mx-4 md:mx-0">
      <div className="bg-slate-800/90 backdrop-blur-md border border-slate-600 rounded-2xl shadow-2xl p-4 md:p-6 flex flex-col gap-4 ring-1 ring-white/10">
        <div className="flex items-center justify-between mb-1">
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
             <Wand2 className="w-3 h-3" />
             Final Prompt Formula
          </h3>
          <button
            onClick={handleCopy}
            className="text-xs flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors"
          >
            {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
            {copied ? 'Copied' : 'Copy Text'}
          </button>
        </div>
        
        <div className="bg-slate-950 rounded-lg p-4 border border-slate-800 font-mono text-sm leading-relaxed text-slate-300 shadow-inner max-h-32 overflow-y-auto">
          {fullPrompt}
        </div>

        <button
          onClick={onGenerate}
          disabled={isGenerating}
          className={`w-full py-3.5 px-6 rounded-xl font-bold text-white shadow-lg flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5 active:translate-y-0
            ${isGenerating 
              ? 'bg-slate-700 cursor-not-allowed opacity-80' 
              : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-indigo-500/25'
            }`}
        >
          {isGenerating ? (
            <>
              <div className="animate-spin h-5 w-5 border-2 border-white/20 border-t-white rounded-full"></div>
              <span>Dreaming...</span>
            </>
          ) : (
            <>
              <ImageIcon className="w-5 h-5" />
              <span>Generate Image</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default PromptDisplay;

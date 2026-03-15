import React from 'react';
import { Sparkles } from 'lucide-react';

interface StepInputProps {
  stepNumber: number;
  label: string;
  description: string;
  value: string;
  placeholder: string;
  onChange: (val: string) => void;
  onEnhance?: () => void;
  color: string;
}

const StepInput: React.FC<StepInputProps> = ({
  stepNumber,
  label,
  description,
  value,
  placeholder,
  onChange,
  color,
}) => {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 hover:border-slate-600 transition-colors group relative overflow-hidden">
      <div className={`absolute top-0 left-0 w-1 h-full ${color}`} />
      
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-3">
          <span className={`flex items-center justify-center w-8 h-8 rounded-full ${color} bg-opacity-20 text-sm font-bold text-white`}>
            {stepNumber}
          </span>
          <div>
            <h3 className="text-lg font-semibold text-slate-100">{label}</h3>
            <p className="text-xs text-slate-400">{description}</p>
          </div>
        </div>
      </div>

      <div className="relative mt-3">
        <textarea
          className="w-full bg-slate-900/80 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all resize-none h-20"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        {value.length === 0 && (
           <div className="absolute right-3 bottom-3 pointer-events-none opacity-50">
             <Sparkles className="w-4 h-4 text-slate-500" />
           </div>
        )}
      </div>
    </div>
  );
};

export default StepInput;

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Wand2, 
  Sparkles, 
  RefreshCcw, 
  Trash2,
  ChevronRight,
  Image as ImageIcon
} from 'lucide-react';
import StepInput from './components/StepInput';
import PromptDisplay from './components/PromptDisplay';
import { PromptParts, EMPTY_PROMPT_PARTS, GenerationStatus } from './types';
import * as geminiService from './services/geminiService';

const EXAMPLES: PromptParts[] = [
  {
    subject: "A fluffy astronaut cat",
    action: "floating in zero gravity",
    style: "Pixar 3D",
    lighting: "Cinematic lighting, glowing stars",
    composition: "Wide angle, 8k resolution"
  },
  {
    subject: "A futuristic city",
    action: "people walking in the rain",
    style: "Cyberpunk, concept art",
    lighting: "Neon glow, dark and moody",
    composition: "Low angle shot, highly detailed"
  },
  {
    subject: "An ancient magical tree",
    action: "glowing fairies flying around",
    style: "Oil Painting, fantasy art",
    lighting: "Golden hour, ethereal rays of light",
    composition: "Macro lens, shallow depth of field"
  }
];

export default function App() {
  const [parts, setParts] = useState<PromptParts>(EMPTY_PROMPT_PARTS);
  const [status, setStatus] = useState<GenerationStatus>(GenerationStatus.IDLE);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [englishPrompt, setEnglishPrompt] = useState<string>("");

  // Computed full prompt based on current inputs
  const fullPrompt = [
    parts.subject,
    parts.action,
    parts.style,
    parts.lighting,
    parts.composition
  ].filter(p => p.trim() !== '').join(', ');

  // Automatically translate fullPrompt to English when it changes
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!fullPrompt.trim()) {
        setEnglishPrompt("");
        return;
      }
      
      // If we already have an English prompt that matches the current inputs (e.g. from enhance), skip
      // But since we can't easily verify equality across languages, we just re-translate to be safe
      // or rely on the user inputting English.
      
      try {
        const translated = await geminiService.translateText(fullPrompt);
        setEnglishPrompt(translated);
      } catch (e) {
        // Fallback to original if translation fails
        console.warn("Translation failed, using original text");
        setEnglishPrompt(fullPrompt);
      }
    }, 1000); // Debounce for 1 second to avoid too many API calls

    return () => clearTimeout(timer);
  }, [fullPrompt]);

  const handleEnhanceAll = async () => {
    if (status !== GenerationStatus.IDLE) return;
    
    setStatus(GenerationStatus.LOADING_TEXT);
    setErrorMsg(null);
    try {
      const enhanced = await geminiService.enhancePromptParts(parts);
      setParts(enhanced);
      // Since enhancePromptParts now returns English, the fullPrompt will update to English,
      // and the useEffect will eventually verify it (or just return same text).
      setStatus(GenerationStatus.IDLE);
    } catch (e) {
      setErrorMsg("Failed to enhance prompt. Please try again.");
      setStatus(GenerationStatus.ERROR);
    }
  };

  const handleGenerateImage = async () => {
    const promptToUse = englishPrompt || fullPrompt;
    if (!promptToUse) return;
    
    setStatus(GenerationStatus.LOADING_IMAGE);
    setErrorMsg(null);
    setGeneratedImage(null);

    try {
      const base64Image = await geminiService.generateImageFromPrompt(promptToUse);
      setGeneratedImage(base64Image);
      setStatus(GenerationStatus.SUCCESS);
    } catch (e) {
      setErrorMsg("Failed to generate image. The prompt might be too complex or violates safety guidelines.");
      setStatus(GenerationStatus.ERROR);
    }
  };

  const handleClear = () => {
    setParts(EMPTY_PROMPT_PARTS);
    setGeneratedImage(null);
    setEnglishPrompt("");
    setStatus(GenerationStatus.IDLE);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 selection:bg-indigo-500/30">
      {/* Background Gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-3xl opacity-50 animate-pulse"></div>
        <div className="absolute top-[40%] -right-[10%] w-[40%] h-[40%] bg-violet-500/10 rounded-full blur-3xl opacity-50"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 py-8 md:py-12 flex flex-col lg:flex-row gap-8 lg:gap-12 min-h-screen">
        
        {/* Left Column: Input Form */}
        <div className="flex-1 max-w-2xl mx-auto w-full flex flex-col">
          <header className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-gradient-to-br from-indigo-500 to-violet-600 p-2.5 rounded-xl shadow-lg shadow-indigo-500/20">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                PromptMaster AI
              </h1>
            </div>
            <p className="text-slate-400 leading-relaxed text-sm md:text-base">
              Follow the <strong className="text-indigo-400">5-step formula</strong> to create perfect images. 
              Fill what you know, let AI do the rest.
            </p>
          </header>

          <div className="flex justify-end gap-3 mb-6">
            <button 
              onClick={handleClear}
              className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-2"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>
            <button 
              onClick={handleEnhanceAll}
              disabled={status !== GenerationStatus.IDLE}
              className="px-5 py-2 text-sm font-semibold bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-indigo-500/30 rounded-lg transition-all flex items-center gap-2 shadow-sm hover:shadow-indigo-900/20"
            >
              {status === GenerationStatus.LOADING_TEXT ? (
                <RefreshCcw className="w-4 h-4 animate-spin" />
              ) : (
                <Wand2 className="w-4 h-4" />
              )}
              Magic Fill & Translate
            </button>
          </div>

          <div className="space-y-4 flex-1 pb-20 lg:pb-0">
            <StepInput
              stepNumber={1}
              color="bg-pink-500"
              label="Subject"
              description="Who or what is the main protagonist?"
              placeholder="e.g., A fluffy astronaut cat, a futuristic city..."
              value={parts.subject}
              onChange={(val) => setParts(prev => ({ ...prev, subject: val }))}
            />
            <StepInput
              stepNumber={2}
              color="bg-orange-500"
              label="Action & Context"
              description="What are they doing and where?"
              placeholder="e.g., floating in zero gravity, eating ramen in rain..."
              value={parts.action}
              onChange={(val) => setParts(prev => ({ ...prev, action: val }))}
            />
            <StepInput
              stepNumber={3}
              color="bg-yellow-500"
              label="Art Style"
              description="What is the visual medium?"
              placeholder="e.g., Cyberpunk, Oil Painting, Pixar 3D..."
              value={parts.style}
              onChange={(val) => setParts(prev => ({ ...prev, style: val }))}
            />
            <StepInput
              stepNumber={4}
              color="bg-emerald-500"
              label="Lighting & Mood"
              description="Set the atmosphere."
              placeholder="e.g., Neon glow, golden hour, melancholic..."
              value={parts.lighting}
              onChange={(val) => setParts(prev => ({ ...prev, lighting: val }))}
            />
            <StepInput
              stepNumber={5}
              color="bg-blue-500"
              label="Composition & Details"
              description="Camera angles and quality tags."
              placeholder="e.g., Wide angle, macro lens, 8k resolution..."
              value={parts.composition}
              onChange={(val) => setParts(prev => ({ ...prev, composition: val }))}
            />

            {/* Examples Section */}
            <div className="pt-6 pb-4">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" /> Try an Example
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {EXAMPLES.map((example, idx) => (
                  <button
                    key={idx}
                    onClick={() => setParts(example)}
                    className="text-left p-3 rounded-xl bg-slate-800/50 border border-slate-700 hover:bg-slate-700 hover:border-indigo-500/50 transition-all group"
                  >
                    <p className="text-sm font-medium text-slate-200 group-hover:text-indigo-300 transition-colors line-clamp-1">
                      {example.subject}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                      {example.style}, {example.lighting}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sticky Prompt Display for Mobile (visible on lg too but handled differently via layout) */}
          <div className="lg:hidden mt-6">
             <PromptDisplay 
               fullPrompt={englishPrompt || fullPrompt} 
               onGenerate={handleGenerateImage}
               isGenerating={status === GenerationStatus.LOADING_IMAGE}
             />
          </div>
        </div>

        {/* Right Column: Preview & Result (Hidden on mobile if empty, or shown below) */}
        <div className="lg:w-[480px] xl:w-[560px] flex flex-col gap-6 lg:sticky lg:top-8 h-fit">
          
          {/* Desktop Prompt Display */}
          <div className="hidden lg:block">
            <PromptDisplay 
              fullPrompt={englishPrompt || fullPrompt} 
              onGenerate={handleGenerateImage}
              isGenerating={status === GenerationStatus.LOADING_IMAGE}
            />
          </div>

          {/* Result Area */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-4 min-h-[400px] flex flex-col items-center justify-center relative overflow-hidden group">
            {!generatedImage && status !== GenerationStatus.LOADING_IMAGE && (
              <div className="text-center p-8 opacity-40">
                <div className="w-24 h-24 bg-slate-700 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <ImageIcon className="w-10 h-10 text-slate-400" />
                </div>
                <h3 className="text-lg font-medium text-slate-300">No Image Generated</h3>
                <p className="text-sm text-slate-500 mt-2">Fill the steps and hit Generate to see magic.</p>
              </div>
            )}

            {status === GenerationStatus.LOADING_IMAGE && (
              <div className="absolute inset-0 bg-slate-900/80 z-10 flex flex-col items-center justify-center backdrop-blur-sm">
                <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
                <p className="text-indigo-300 animate-pulse font-medium">Creating masterpiece...</p>
              </div>
            )}

            {generatedImage && (
              <div className="relative w-full h-full flex items-center justify-center">
                <img 
                  src={generatedImage} 
                  alt="AI Generated" 
                  className="w-full h-auto rounded-xl shadow-2xl transition-transform duration-700 hover:scale-[1.02]" 
                />
                <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                   <a 
                     href={generatedImage} 
                     download={`prompt-master-${Date.now()}.png`}
                     className="bg-black/70 hover:bg-black text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-md flex items-center gap-2"
                   >
                     Download
                   </a>
                </div>
              </div>
            )}

            {errorMsg && (
               <div className="absolute bottom-4 left-4 right-4 bg-red-500/10 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg text-sm">
                 {errorMsg}
               </div>
            )}
          </div>
          
          <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-800/50">
             <h4 className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-3">Model Info</h4>
             <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
               <div className="flex justify-between p-2 bg-slate-800/50 rounded">
                 <span>Text Model</span>
                 <span className="text-indigo-300">Gemini 2.5 Flash</span>
               </div>
               <div className="flex justify-between p-2 bg-slate-800/50 rounded">
                 <span>Image Model</span>
                 <span className="text-violet-300">Gemini 3 Pro Image</span>
               </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}
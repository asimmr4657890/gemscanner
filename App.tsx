
import React, { useState, useRef } from 'react';
import { analyzeGemstone } from './services/geminiService';
import { GemstoneAnalysis, AnalysisStatus } from './types';
import { 
  Diamond, 
  Camera, 
  Upload, 
  Search, 
  ShieldCheck, 
  AlertCircle, 
  RefreshCcw,
  BadgeDollarSign,
  ScrollText,
  Activity,
  ChevronDown,
  ChevronUp,
  MapPin,
  Tag,
  Info,
  Zap,
  Focus,
  Sun,
  XCircle,
  Globe,
  Layers,
  Palette,
  Sparkles,
  Scissors,
  Weight
} from 'lucide-react';

const App: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [result, setResult] = useState<GemstoneAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
        setStatus(AnalysisStatus.IDLE);
        setShowDetails(false);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;

    setStatus(AnalysisStatus.LOADING);
    setError(null);
    setResult(null);

    try {
      const base64Data = image.split(',')[1];
      const mimeType = image.split(';')[0].split(':')[1];
      const analysis = await analyzeGemstone(base64Data, mimeType);
      setResult(analysis);
      setStatus(AnalysisStatus.SUCCESS);
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes('429')) {
        setError("Rate limit exceeded. Please wait a moment.");
      } else if (err.message?.includes('fetch')) {
        setError("Connection lost. Please check your internet.");
      } else {
        setError("A system error occurred. Try another image.");
      }
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setStatus(AnalysisStatus.IDLE);
    setError(null);
    setShowDetails(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const renderErrorIcon = (type: string) => {
    switch (type) {
      case 'BLURRY': return <Focus className="w-5 h-5 text-amber-500" />;
      case 'BAD_LIGHTING': return <Sun className="w-5 h-5 text-amber-500" />;
      case 'NOT_A_GEM': return <XCircle className="w-5 h-5 text-rose-500" />;
      default: return <AlertCircle className="w-5 h-5 text-amber-500" />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      <nav className="py-4 px-6 flex justify-between items-center bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="bg-emerald-600 p-1.5 rounded-lg shadow-sm">
            <Diamond className="w-4 h-4 text-white" />
          </div>
          <span className="font-serif font-bold text-slate-900 tracking-tight">GemExpert</span>
        </div>
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="text-slate-500 hover:text-emerald-600 transition-colors"
        >
          <Upload className="w-5 h-5" />
        </button>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12">
        <input 
          type="file" 
          accept="image/*" 
          className="hidden" 
          ref={fileInputRef} 
          onChange={handleImageUpload}
        />

        {!image && (
          <div className="max-w-xs w-full space-y-8 text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="group cursor-pointer aspect-square bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col items-center justify-center gap-4 transition-all hover:scale-[1.02] active:scale-95"
            >
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center group-hover:bg-emerald-50 transition-colors">
                <Camera className="w-8 h-8 text-slate-400 group-hover:text-emerald-600 transition-colors" />
              </div>
              <div className="space-y-1">
                <p className="font-bold text-slate-900">Upload Gemstone</p>
                <p className="text-xs text-slate-400">Tap to analyze your gem</p>
              </div>
            </div>
          </div>
        )}

        {image && (
          <div className="max-w-[340px] w-full space-y-4 animate-in zoom-in-95 duration-300">
            <div className={`bg-white rounded-[2.5rem] overflow-hidden shadow-2xl shadow-slate-300/40 border border-white/20 transition-all ${result?.analysisError ? 'ring-2 ring-amber-100' : ''}`}>
              <div className="relative aspect-square overflow-hidden bg-slate-50">
                <img src={image} alt="Gem" className="w-full h-full object-cover" />
                
                {status === AnalysisStatus.LOADING && (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-md flex flex-col items-center justify-center gap-3 text-center px-4">
                    <div className="w-8 h-8 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-700">Analyzing 4Cs...</span>
                  </div>
                )}

                {status === AnalysisStatus.SUCCESS && result && !result.analysisError && (
                  <div className="absolute top-4 left-4">
                    <div className="bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full border border-white flex items-center gap-1.5 shadow-sm">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[10px] font-black text-slate-800 uppercase tracking-tighter">{result.identification?.confidenceScore}% Acc.</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 text-center">
                {status === AnalysisStatus.IDLE && (
                  <button onClick={handleAnalyze} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all">
                    <Search className="w-4 h-4" /> Analyze
                  </button>
                )}

                {status === AnalysisStatus.SUCCESS && result && (
                  <div className="space-y-3">
                    {result.analysisError ? (
                      <div className="space-y-2">
                        <div className="flex justify-center mb-1">{renderErrorIcon(result.analysisError.type)}</div>
                        <h2 className="text-sm font-bold text-slate-900 leading-tight">{result.analysisError.message}</h2>
                      </div>
                    ) : (
                      <div>
                        <h2 className="text-xl font-serif font-bold text-slate-900 leading-tight">{result.identification?.primary}</h2>
                        <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mt-1">Professional Valuation</p>
                      </div>
                    )}

                    <button 
                      onClick={() => setShowDetails(!showDetails)}
                      className={`w-full py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                        showDetails ? 'bg-slate-100 text-slate-600' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                      }`}
                    >
                      {showDetails ? 'Hide' : 'Full Evaluation'}
                      {showDetails ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {status === AnalysisStatus.SUCCESS && result && showDetails && (
              <div className="animate-in slide-in-from-top-2 duration-300 flex flex-col gap-3 pb-8">
                {result.analysisError ? (
                  <div className="bg-white p-5 rounded-[2rem] border border-amber-100 shadow-sm">
                    <div className="flex items-center gap-1.5 mb-3">
                      <Zap className="w-3 h-3 text-amber-500" />
                      <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Capture Tips</span>
                    </div>
                    {result.analysisError.userGuidance.map((tip, i) => (
                      <div key={i} className="mb-2 last:mb-0 p-2 bg-slate-50 rounded-lg text-[10px] text-slate-600 border border-slate-100">{tip}</div>
                    ))}
                  </div>
                ) : (
                  <>
                    {/* Valuation & Origin Summary */}
                    <div className="bg-slate-900 text-white p-5 rounded-[2rem] shadow-xl space-y-4">
                      <div className="flex justify-between items-center">
                        <div className="space-y-0.5">
                          <p className="text-[8px] font-black text-emerald-400 uppercase tracking-widest">Market Value</p>
                          <p className="text-lg font-serif font-bold">{result.estimatedValue?.priceRange}</p>
                        </div>
                        <div className="bg-white/10 p-2 rounded-xl">
                          <BadgeDollarSign className="w-4 h-4 text-emerald-400" />
                        </div>
                      </div>
                      <div className="pt-3 border-t border-white/10 flex items-center gap-2">
                         <Globe className="w-3 h-3 text-blue-400" />
                         <span className="text-[10px] text-slate-300">{result.identification?.likelyOrigin} • {result.visualEvaluation?.cut.shape}</span>
                      </div>
                    </div>

                    {/* Detailed 4Cs Breakdown */}
                    <div className="bg-white p-5 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-5">
                      <div className="flex items-center gap-1.5">
                        <Activity className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">4Cs Visual Breakdown</span>
                      </div>

                      <div className="grid grid-cols-1 gap-4">
                        {/* Color */}
                        <div className="flex gap-4">
                          <div className="bg-rose-50 p-2.5 rounded-2xl h-fit">
                            <Palette className="w-4 h-4 text-rose-500" />
                          </div>
                          <div className="flex-1 space-y-1">
                            <div className="flex justify-between items-baseline">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Color</p>
                                <p className="text-[10px] font-bold text-rose-600">{result.visualEvaluation?.color.hue}</p>
                            </div>
                            <p className="text-[11px] text-slate-700 leading-snug">{result.visualEvaluation?.color.description}</p>
                            <div className="flex gap-3 pt-1">
                                <span className="text-[8px] bg-slate-50 text-slate-500 px-1.5 py-0.5 rounded border border-slate-100">Tone: {result.visualEvaluation?.color.tone}</span>
                                <span className="text-[8px] bg-slate-50 text-slate-500 px-1.5 py-0.5 rounded border border-slate-100">Saturation: {result.visualEvaluation?.color.saturation}</span>
                            </div>
                          </div>
                        </div>

                        {/* Clarity */}
                        <div className="flex gap-4 pt-2 border-t border-slate-50">
                          <div className="bg-blue-50 p-2.5 rounded-2xl h-fit">
                            <Sparkles className="w-4 h-4 text-blue-500" />
                          </div>
                          <div className="flex-1 space-y-1">
                            <div className="flex justify-between items-baseline">
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Clarity</p>
                                <p className="text-[10px] font-bold text-blue-600">{result.visualEvaluation?.clarity.grade}</p>
                            </div>
                            <p className="text-[11px] text-slate-700 leading-snug">{result.visualEvaluation?.clarity.inclusions}</p>
                          </div>
                        </div>

                        {/* Cut & Carat */}
                        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-50">
                          <div className="flex gap-3">
                            <div className="bg-amber-50 p-2 rounded-xl h-fit">
                              <Scissors className="w-3.5 h-3.5 text-amber-500" />
                            </div>
                            <div>
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Cut</p>
                                <p className="text-[10px] font-bold text-slate-800 leading-tight">{result.visualEvaluation?.cut.symmetry} Sym.</p>
                                <p className="text-[8px] text-slate-500">{result.visualEvaluation?.cut.polish} Polish</p>
                            </div>
                          </div>
                          <div className="flex gap-3">
                            <div className="bg-indigo-50 p-2 rounded-xl h-fit">
                              <Weight className="w-3.5 h-3.5 text-indigo-500" />
                            </div>
                            <div>
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Weight</p>
                                <p className="text-[10px] font-bold text-slate-800 leading-tight">{result.visualEvaluation?.caratEstimate}</p>
                                <p className="text-[8px] text-slate-500">Est. Carats</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Provenance Card */}
                    <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm space-y-3">
                        <div className="flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5 text-slate-500" />
                            <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Provenance & Context</span>
                        </div>
                        <div className="space-y-2">
                            <div>
                                <p className="text-[8px] font-bold text-slate-400 uppercase">Geological Source</p>
                                <p className="text-[10px] text-slate-700 leading-tight">{result.identification?.geologicalSource}</p>
                            </div>
                            <div>
                                <p className="text-[8px] font-bold text-slate-400 uppercase">Regional Traits</p>
                                <p className="text-[10px] text-slate-700 leading-tight italic">{result.identification?.originCharacteristics}</p>
                            </div>
                        </div>
                    </div>
                  </>
                )}
                <p className="text-[8px] text-slate-400 text-center px-6 italic pt-4">{result.disclaimer}</p>
              </div>
            )}

            {image && (
              <div className="flex justify-center pt-2">
                <button onClick={reset} className="text-[10px] font-bold text-slate-400 hover:text-slate-600 uppercase tracking-widest flex items-center gap-2">
                  <RefreshCcw className="w-3 h-3" /> New Scan
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;

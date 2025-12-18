import React, { useState, useRef } from 'react';
import { Camera, RefreshCw, Check, AlertCircle, ImagePlus } from 'lucide-react';
import { identifyIngredientsFromImage } from '../services/geminiService';
import { Ingredient, GenerationState } from '../types';

interface ScannerViewProps {
  setIngredients: React.Dispatch<React.SetStateAction<Ingredient[]>>;
  onComplete: () => void;
}

const ScannerView: React.FC<ScannerViewProps> = ({ setIngredients, onComplete }) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [status, setStatus] = useState<GenerationState>({ isLoading: false, error: null });
  const [detectedItems, setDetectedItems] = useState<Partial<Ingredient>[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setDetectedItems([]); 
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async () => {
    if (!imagePreview) return;
    setStatus({ isLoading: true, error: null });
    
    try {
      const items = await identifyIngredientsFromImage(imagePreview);
      setDetectedItems(items);
      if (items.length === 0) {
        setStatus({ isLoading: false, error: "No food items detected clearly. Try closer or better lighting." });
      } else {
        setStatus({ isLoading: false, error: null });
      }
    } catch (e) {
      console.error(e);
      setStatus({ isLoading: false, error: "Failed to analyze image." });
    }
  };

  const confirmAddItems = () => {
    const newIngredients: Ingredient[] = detectedItems.map(item => ({
      id: Math.random().toString(36).substr(2, 9),
      name: item.name || 'Unknown',
      quantity: item.quantity || '1',
      category: item.category as any || 'other',
      addedAt: Date.now()
    }));
    setIngredients(prev => [...prev, ...newIngredients]);
    onComplete();
  };

  return (
    <div className="flex flex-col h-full space-y-6 pb-4">
      {/* Viewport - Looks like a clear glass window */}
      <div className="flex-1 relative group">
        <div className="absolute inset-0 bg-white/20 backdrop-blur-xl rounded-[32px] border border-white/40 shadow-glass z-0"></div>
        
        <div className="relative z-10 w-full h-full rounded-[30px] overflow-hidden border-4 border-white/20 flex flex-col items-center justify-center bg-slate-900/5">
          {imagePreview ? (
            <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
          ) : (
            <div className="text-center p-8">
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-white/80 to-white/40 backdrop-blur-md flex items-center justify-center mx-auto mb-6 shadow-glow border border-white/60">
                <Camera className="w-10 h-10 text-blue-500" />
              </div>
              <h3 className="text-lg font-bold text-slate-700">Scan Groceries</h3>
              <p className="text-slate-500 mt-2 text-sm">Snap a photo to auto-fill your fridge.</p>
            </div>
          )}
          
          <input 
            ref={fileInputRef}
            type="file" 
            accept="image/*" 
            capture="environment" 
            className="absolute inset-0 opacity-0 cursor-pointer"
            onChange={handleFileChange}
          />
        </div>
      </div>

      {/* Controls - Frosted Glass Panel */}
      <div className="bg-white/40 backdrop-blur-xl p-5 rounded-3xl shadow-glass border border-white/40 space-y-4">
        {status.error && (
          <div className="p-3 bg-red-100/50 backdrop-blur-sm border border-red-200 text-red-700 rounded-xl flex items-center gap-2 text-xs font-semibold">
            <AlertCircle className="w-4 h-4" />
            {status.error}
          </div>
        )}

        {detectedItems.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
               <h4 className="font-bold text-slate-800">Detected Items</h4>
               <span className="text-xs font-bold text-blue-600 bg-blue-100/50 px-2 py-1 rounded-lg">{detectedItems.length} found</span>
            </div>
            
            <div className="max-h-32 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
              {detectedItems.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-sm p-3 bg-white/60 rounded-xl border border-white/50">
                  <span className="font-semibold text-slate-800">{item.name}</span>
                  <span className="text-slate-500 text-xs font-medium">{item.quantity}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-3 pt-2">
              <button 
                onClick={() => {
                  setImagePreview(null);
                  setDetectedItems([]);
                }}
                className="flex-1 py-3 text-slate-600 font-bold text-sm bg-white/50 hover:bg-white/70 rounded-2xl border border-white/40 transition-all"
              >
                Retake
              </button>
              <button 
                onClick={confirmAddItems}
                className="flex-1 py-3 bg-gradient-to-r from-green-400 to-emerald-500 text-white font-bold text-sm rounded-2xl shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                <Check className="w-4 h-4" /> Add All
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={imagePreview ? analyzeImage : () => fileInputRef.current?.click()}
            disabled={status.isLoading}
            className={`w-full py-4 rounded-2xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2
              ${status.isLoading 
                ? 'bg-slate-400/50 cursor-not-allowed' 
                : 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:shadow-cyan-500/30 hover:-translate-y-0.5 active:scale-95'}
            `}
          >
            {status.isLoading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" /> Analyzing...
              </>
            ) : imagePreview ? (
              <>Identify Food</>
            ) : (
              <>
                <ImagePlus className="w-5 h-5" /> Open Camera
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default ScannerView;
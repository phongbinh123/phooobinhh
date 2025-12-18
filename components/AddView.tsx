import React, { useState, useRef, useEffect } from 'react';
import { Mic, Type, ScanLine, Loader2, Save, X, Sparkles, Check, Image as ImageIcon, Calendar, Upload, MicOff } from 'lucide-react';
import { Ingredient, GenerationState, AppTheme, CategoryDefinition } from '../types';
import { estimateCalories, identifyIngredientsFromImage, parseIngredientsFromText } from '../services/geminiService';

interface AddViewProps {
  onSave: (items: Ingredient[]) => void;
  onCancel: () => void;
  initialData?: Ingredient | null;
  theme: AppTheme;
  categories: CategoryDefinition[];
}

const AddView: React.FC<AddViewProps> = ({ onSave, onCancel, initialData, theme, categories }) => {
  const [mode, setMode] = useState<'manual' | 'scan' | 'voice'>('manual');
  const [status, setStatus] = useState<GenerationState>({ isLoading: false, error: null });
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [calories, setCalories] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [category, setCategory] = useState(categories[0]?.id || 'other');
  const [image, setImage] = useState<string | undefined>(undefined);
  const [isCalorieLoading, setIsCalorieLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Voice State
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Theme Colors
  const getThemeColors = () => {
    if (theme === 'midnight') return {
      cardBg: 'bg-slate-900/50',
      border: 'border-white/10',
      textMain: 'text-white',
      textLabel: 'text-slate-400',
      inputBg: 'bg-slate-800/50',
      inputBorder: 'border-white/10',
      tabActive: 'bg-indigo-600 text-white',
      tabInactive: 'bg-white/5 text-slate-400 hover:bg-white/10',
      btnPrimary: 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-indigo-500/30'
    };
    if (theme === 'sunrise') return {
      cardBg: 'bg-white/60',
      border: 'border-white/50',
      textMain: 'text-slate-800',
      textLabel: 'text-stone-500',
      inputBg: 'bg-white/60',
      inputBorder: 'border-white/50',
      tabActive: 'bg-orange-500 text-white',
      tabInactive: 'bg-white/40 text-stone-600 hover:bg-white/60',
      btnPrimary: 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-orange-500/30'
    };
    // Frost
    return {
      cardBg: 'bg-white/40',
      border: 'border-white/50',
      textMain: 'text-slate-800',
      textLabel: 'text-slate-500',
      inputBg: 'bg-white/50',
      inputBorder: 'border-white/60',
      tabActive: 'bg-blue-500 text-white',
      tabInactive: 'bg-white/40 text-slate-600 hover:bg-white/60',
      btnPrimary: 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-blue-500/30'
    };
  };

  const colors = getThemeColors();

  // Initialize for Editing
  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setQuantity(initialData.quantity);
      setCalories(initialData.calories || '');
      // Ensure expiry date is set if available
      setExpiryDate(initialData.expiryDate || '');
      setCategory(initialData.category || categories[0]?.id || 'other');
      setImage(initialData.image);
      setMode('manual');
    }
  }, [initialData, categories]);

  // Auto-calculate calories
  useEffect(() => {
    if (initialData && name === initialData.name && quantity === initialData.quantity && initialData.calories) return;

    const calcCalories = async () => {
      if (name.trim() && quantity.trim()) {
        setIsCalorieLoading(true);
        try {
          const est = await estimateCalories(name, quantity);
          if (est) setCalories(est);
        } catch (e) {
          console.error("Calorie fetch failed", e);
        } finally {
          setIsCalorieLoading(false);
        }
      }
    };

    const timer = setTimeout(calcCalories, 1000);
    return () => clearTimeout(timer);
  }, [name, quantity, initialData]);

  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const manualImageInputRef = useRef<HTMLInputElement>(null);

  // Camera stream management
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (mode === 'scan') {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        .then(s => {
          stream = s;
          if (videoRef.current) videoRef.current.srcObject = s;
        })
        .catch(e => console.error("Camera access denied", e));
    }
    return () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
    };
  }, [mode]);

  // Cleanup speech recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const getExpiryDateFromDays = (days: number): string => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString().split('T')[0];
  };

  const handleManualSave = () => {
    setFormError(null);
    if (!name) return;

    // Expiry Validation
    if (expiryDate) {
      const todayStr = new Date().toISOString().split('T')[0];
      if (expiryDate < todayStr) {
        setFormError("Expiry date cannot be in the past");
        return;
      }
    }

    const newItem: Ingredient = {
      id: initialData ? initialData.id : Math.random().toString(36).substr(2, 9),
      name,
      quantity,
      category,
      calories,
      expiryDate,
      image,
      addedAt: initialData ? initialData.addedAt : Date.now()
    };
    onSave([newItem]);
    
    if (!initialData) {
        setName('');
        setQuantity('');
        setCalories('');
        setExpiryDate('');
        setImage(undefined);
        setSuccessMsg(`Added ${newItem.name}!`);
        setTimeout(() => setSuccessMsg(null), 2000);
    }
  };

  const handleManualImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const processAIItems = (items: any[]) => {
    if (items.length > 0) {
        const newItems: Ingredient[] = items.map(i => ({
          id: Math.random().toString(36).substr(2, 9),
          name: i.name || 'Unknown',
          quantity: i.quantity || '1',
          // Try to match returned category to available categories, else default
          category: categories.some(c => c.id === i.category) ? i.category : (categories[0]?.id || 'other'),
          calories: i.calories,
          expiryDate: i.shelfLifeDays ? getExpiryDateFromDays(i.shelfLifeDays) : undefined,
          addedAt: Date.now()
        }));
        onSave(newItems);
        setSuccessMsg(`Added ${newItems.length} items!`);
      } else {
        setStatus({ isLoading: false, error: "No food identified." });
      }
  };

  const processImage = async (base64: string) => {
    setStatus({ isLoading: true, error: null });
    try {
      const items = await identifyIngredientsFromImage(base64);
      processAIItems(items);
    } catch (e) {
      setStatus({ isLoading: false, error: "Analysis failed." });
    } finally {
      setStatus({ isLoading: false, error: null });
      setTimeout(() => setSuccessMsg(null), 3000);
    }
  };

  const handleScanCapture = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0);
    const base64 = canvas.toDataURL('image/jpeg');
    processImage(base64);
  };

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              processImage(reader.result as string);
          };
          reader.readAsDataURL(file);
      }
  };

  const processVoiceText = async (text: string) => {
    setStatus({ isLoading: true, error: null });
    try {
      const items = await parseIngredientsFromText(text);
      if (items.length === 1) {
        // If single item, populate form for review
        const item = items[0];
        setName(item.name || '');
        setQuantity(item.quantity || '');
        setCategory(categories.some(c => c.id === item.category) ? (item.category || categories[0].id) : categories[0].id);
        if(item.calories) setCalories(item.calories);
        if(item.shelfLifeDays) setExpiryDate(getExpiryDateFromDays(item.shelfLifeDays));
        setMode('manual');
        setStatus({ isLoading: false, error: null });
      } else if (items.length > 1) {
        // If multiple items, add directly like scan
        const newItems: Ingredient[] = items.map(i => ({
          id: Math.random().toString(36).substr(2, 9),
          name: i.name || 'Unknown',
          quantity: i.quantity || '1',
          category: categories.some(c => c.id === i.category) ? i.category : (categories[0]?.id || 'other'),
          calories: i.calories,
          expiryDate: i.shelfLifeDays ? getExpiryDateFromDays(i.shelfLifeDays) : undefined,
          addedAt: Date.now()
        }));
        onSave(newItems);
        setSuccessMsg(`Added ${newItems.length} items!`);
        setStatus({ isLoading: false, error: null });
        setTimeout(() => setSuccessMsg(null), 2000);
      } else {
        setStatus({ isLoading: false, error: "Could not understand." });
      }
    } catch (e) {
      setStatus({ isLoading: false, error: "Voice processing failed." });
    }
  };

  const toggleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setStatus({ isLoading: false, error: "Browser does not support speech." });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      setStatus({ isLoading: false, error: null });
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
      setStatus({ isLoading: false, error: "Mic error. Try again." });
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      processVoiceText(transcript);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  return (
    <div className={`flex flex-col h-full backdrop-blur-xl rounded-[32px] border shadow-glass overflow-hidden relative animate-in fade-in zoom-in-95 duration-300 ${colors.cardBg} ${colors.border}`}>
      
      {/* Header */}
      <div className="pt-5 pb-2 text-center relative flex items-center justify-center">
        <h2 className={`text-xl font-black tracking-tight ${colors.textMain}`}>{initialData ? 'Edit Item' : 'Add Item'}</h2>
        <button onClick={onCancel} className={`absolute right-5 w-8 h-8 flex items-center justify-center rounded-full transition-colors ${colors.tabInactive}`}>
          <X className="w-4 h-4" />
        </button>
      </div>

      {!initialData && (
        <div className="flex justify-center gap-2 px-5 mb-4">
            {[
            { id: 'manual', label: 'Manual', icon: Type },
            { id: 'scan', label: 'Scan', icon: ScanLine },
            { id: 'voice', label: 'Voice', icon: Mic },
            ].map((tab) => {
            const Icon = tab.icon;
            const isActive = mode === tab.id;
            return (
                <button 
                key={tab.id}
                onClick={() => setMode(tab.id as any)}
                className={`flex-1 py-2.5 flex items-center justify-center gap-2 text-xs font-bold rounded-xl transition-all shadow-sm ${
                    isActive 
                    ? colors.tabActive 
                    : colors.tabInactive
                }`}
                >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
                </button>
            )
            })}
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-6 pb-6 custom-scrollbar relative">
        {successMsg && (
          <div className="absolute top-0 left-6 right-6 z-20 bg-green-500 text-white py-2 px-4 rounded-xl shadow-lg flex items-center justify-center gap-2 text-sm font-bold animate-in slide-in-from-top-2 fade-in">
            <Check className="w-4 h-4" /> {successMsg}
          </div>
        )}

        {mode === 'manual' && (
          <div className="space-y-4 pt-2 animate-in fade-in slide-in-from-right-4">
            
            {/* Image Uploader */}
            <div className="flex justify-center">
              <div 
                onClick={() => manualImageInputRef.current?.click()}
                className={`w-24 h-24 rounded-2xl border-2 border-dashed flex items-center justify-center cursor-pointer relative overflow-hidden transition-all ${image ? 'border-transparent' : colors.inputBorder} ${colors.inputBg}`}
              >
                {image ? (
                   <img src={image} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                   <div className="flex flex-col items-center gap-1 text-slate-400">
                     <ImageIcon className={`w-6 h-6 ${colors.textLabel}`} />
                     <span className={`text-[9px] font-bold uppercase ${colors.textLabel}`}>Add Photo</span>
                   </div>
                )}
                {/* Overlay on hover or active */}
                <div className="absolute inset-0 bg-black/20 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                   <Upload className="w-6 h-6 text-white" />
                </div>
              </div>
              <input 
                ref={manualImageInputRef} 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleManualImageUpload} 
              />
            </div>

            <div className="space-y-1">
              <label className={`text-xs font-bold ml-1 uppercase ${colors.textLabel}`}>Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Greek Yogurt"
                className={`w-full rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-400/50 transition-all shadow-sm ${colors.inputBg} ${colors.inputBorder} ${colors.textMain} placeholder:opacity-50`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                <label className={`text-xs font-bold ml-1 uppercase ${colors.textLabel}`}>Amount</label>
                <input
                    type="text"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="e.g. 1 cup"
                    className={`w-full rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-400/50 transition-all shadow-sm ${colors.inputBg} ${colors.inputBorder} ${colors.textMain} placeholder:opacity-50`}
                />
                </div>
                <div className="space-y-1">
                <label className={`text-xs font-bold ml-1 uppercase ${colors.textLabel}`}>Expiry</label>
                <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className={`w-full rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-400/50 transition-all shadow-sm ${colors.inputBg} ${colors.inputBorder} ${colors.textMain}`}
                />
                </div>
            </div>

            <div className="space-y-1 relative">
              <label className={`text-xs font-bold ml-1 uppercase flex items-center gap-1 ${colors.textLabel}`}>
                Calories <Sparkles className="w-3 h-3 text-blue-400" />
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                  placeholder="Auto-calculating..."
                  className={`w-full rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-400/50 transition-all shadow-sm ${theme === 'midnight' ? 'bg-indigo-900/40 border-indigo-500/30 text-indigo-100 placeholder:text-indigo-300/50' : 'bg-blue-50/50 border-blue-100/60 text-blue-800 placeholder:text-blue-300'}`}
                />
                {isCalorieLoading && (
                  <div className="absolute right-3 top-3">
                    <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-1">
               <label className={`text-xs font-bold ml-1 uppercase ${colors.textLabel}`}>Category</label>
               <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={`w-full rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-400/50 transition-all shadow-sm ${colors.inputBg} ${colors.inputBorder} ${colors.textMain}`}
               >
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
               </select>
            </div>

            {formError && (
              <div className="p-3 bg-red-100/50 text-red-600 text-xs font-bold rounded-xl border border-red-200 text-center">
                {formError}
              </div>
            )}

            <button 
              onClick={handleManualSave}
              disabled={!name}
              className={`w-full font-bold py-4 rounded-xl shadow-md active:scale-95 transition-all mt-4 flex items-center justify-center gap-2 ${colors.btnPrimary}`}
            >
              <Save className="w-5 h-5" />
              {initialData ? 'Update Item' : 'Add to Fridge'}
            </button>
          </div>
        )}

        {mode === 'scan' && (
          <div className="flex flex-col items-center h-full justify-center space-y-4 animate-in fade-in slide-in-from-right-4">
            <div className="relative w-full aspect-[3/4] bg-slate-900 rounded-3xl overflow-hidden shadow-lg border-2 border-white/30">
              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover opacity-90" />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                 <div className="w-56 h-56 border-2 border-white/50 rounded-2xl relative">
                    <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-white"></div>
                    <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-white"></div>
                    <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-white"></div>
                    <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-white"></div>
                 </div>
                 <div className={`absolute top-1/2 left-10 right-10 h-0.5 shadow-[0_0_10px_rgba(96,165,250,0.8)] animate-[scan_2s_ease-in-out_infinite] ${theme === 'sunrise' ? 'bg-orange-400' : 'bg-blue-400'}`}></div>
              </div>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-4 right-4 w-10 h-10 bg-white/20 backdrop-blur-md border border-white/40 rounded-full flex items-center justify-center text-white hover:bg-white/40 transition-all pointer-events-auto"
              >
                  <ImageIcon className="w-5 h-5" />
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleGalleryUpload} />
            </div>
            
            <button 
              onClick={handleScanCapture}
              disabled={status.isLoading}
              className={`w-16 h-16 rounded-full bg-white border-4 shadow-xl flex items-center justify-center active:scale-95 transition-transform ${theme === 'sunrise' ? 'border-orange-500' : 'border-blue-500'}`}
            >
              {status.isLoading ? <Loader2 className={`w-8 h-8 animate-spin ${theme === 'sunrise' ? 'text-orange-500' : 'text-blue-500'}`} /> : <div className={`w-12 h-12 rounded-full ${theme === 'sunrise' ? 'bg-orange-500' : 'bg-blue-500'}`}></div>}
            </button>
            <p className={`text-xs font-medium bg-white/30 px-3 py-1 rounded-full backdrop-blur-sm ${colors.textMain}`}>
              Tap to capture or upload from gallery
            </p>
          </div>
        )}

        {mode === 'voice' && (
          <div className="flex flex-col items-center justify-center h-full space-y-8 animate-in fade-in slide-in-from-right-4">
            
            <button 
                onClick={toggleVoiceInput}
                disabled={status.isLoading}
                className={`relative w-40 h-40 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer shadow-lg active:scale-95 ${isListening ? 'scale-110 shadow-glow' : 'scale-100 hover:scale-105'} ${status.isLoading ? 'bg-blue-100' : (theme === 'sunrise' ? 'bg-gradient-to-tr from-orange-400 to-rose-400' : 'bg-gradient-to-tr from-blue-400 to-cyan-400')}`}
            >
              {(isListening || status.isLoading) && (
                 <div className={`absolute inset-0 border-4 rounded-full animate-ping opacity-20 ${theme === 'sunrise' ? 'border-orange-400' : 'border-blue-400'}`}></div>
              )}
              {isListening ? (
                 <Mic className={`w-16 h-16 text-white animate-pulse`} />
              ) : (
                 <Mic className={`w-16 h-16 text-white`} />
              )}
            </button>
            
            <div className="text-center space-y-2">
              <h3 className={`font-bold text-lg ${colors.textMain}`}>{isListening ? "Listening..." : "Voice Input"}</h3>
              {status.error ? (
                  <p className="text-sm text-red-500 font-bold">{status.error}</p>
              ) : (
                <p className={`text-sm max-w-[200px] ${colors.textLabel}`}>
                    {isListening ? "Say your items now..." : (
                        <>
                        Tap microphone and say: <br/> 
                        <span className={`font-medium ${theme === 'sunrise' ? 'text-orange-600' : 'text-blue-600'}`}>"Milk expiring in 5 days"</span>
                        </>
                    )}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
      <style>{`
        @keyframes scan {
          0% { transform: translateY(-100px); opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { transform: translateY(100px); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default AddView;
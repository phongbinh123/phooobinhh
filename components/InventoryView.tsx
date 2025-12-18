import React, { useState } from 'react';
import { Ingredient, AppTheme, CategoryDefinition } from '../types';
import { Trash2, Snowflake, Pencil, Flame, ArrowUpDown, CalendarClock, Package, ArrowDownAZ, CheckCircle, Circle, MoveRight, X, Apple, Milk, Beef, Coffee, Fish, Pizza, Carrot, HelpCircle, AlertTriangle } from 'lucide-react';

interface InventoryViewProps {
  ingredients: Ingredient[];
  setIngredients: React.Dispatch<React.SetStateAction<Ingredient[]>>;
  availableCategories: CategoryDefinition[];
  onEdit: (item: Ingredient) => void;
  onAddClick: () => void;
  theme: AppTheme;
}

const InventoryView: React.FC<InventoryViewProps> = ({ ingredients, setIngredients, onEdit, onAddClick, availableCategories, theme }) => {
  const [sortMode, setSortMode] = useState<'added' | 'expiry' | 'name'>('added');
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showMoveDialog, setShowMoveDialog] = useState(false);
  
  // Confirmation Dialog State
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    type: 'single' | 'batch';
    itemId?: string;
  }>({ isOpen: false, type: 'single' });

  const requestSingleDelete = (id: string) => {
    setDeleteConfirm({ isOpen: true, type: 'single', itemId: id });
  };

  const requestBatchDelete = () => {
    if (selectedIds.size === 0) return;
    setDeleteConfirm({ isOpen: true, type: 'batch' });
  };

  const confirmDelete = () => {
    if (deleteConfirm.type === 'single' && deleteConfirm.itemId) {
      setIngredients(prev => prev.filter(i => i.id !== deleteConfirm.itemId));
    } else if (deleteConfirm.type === 'batch') {
      setIngredients(prev => prev.filter(i => !selectedIds.has(i.id)));
      setSelectedIds(new Set());
      setIsSelectionMode(false);
    }
    setDeleteConfirm({ isOpen: false, type: 'single' });
  };

  const toggleSelection = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  const batchMove = (targetCategory: string) => {
    setIngredients(prev => prev.map(i => selectedIds.has(i.id) ? { ...i, category: targetCategory } : i));
    setSelectedIds(new Set());
    setIsSelectionMode(false);
    setShowMoveDialog(false);
  };

  const iconMap: Record<string, any> = {
    Apple, Milk, Beef, Package, Snowflake, Coffee, Fish, Pizza, Carrot, HelpCircle, Circle
  };

  // Theme Helpers
  const getThemeColors = () => {
    if (theme === 'midnight') return {
      cardBg: 'bg-slate-900/50',
      cardBorder: 'border-white/10',
      textMain: 'text-slate-100',
      textSec: 'text-slate-400',
      accentBg: 'bg-indigo-500/20',
      accentText: 'text-indigo-300',
      btnHover: 'hover:bg-white/10',
      iconColor: 'text-slate-300',
      selectRing: 'ring-indigo-500'
    };
    if (theme === 'sunrise') return {
      cardBg: 'bg-white/60',
      cardBorder: 'border-white/50',
      textMain: 'text-stone-800',
      textSec: 'text-stone-500',
      accentBg: 'bg-orange-100',
      accentText: 'text-orange-700',
      btnHover: 'hover:bg-white/60',
      iconColor: 'text-stone-400',
      selectRing: 'ring-orange-500'
    };
    return {
      cardBg: 'bg-white/40',
      cardBorder: 'border-white/40',
      textMain: 'text-slate-800',
      textSec: 'text-slate-500',
      accentBg: 'bg-white/40',
      accentText: 'text-slate-600',
      btnHover: 'hover:bg-white/60',
      iconColor: 'text-slate-400',
      selectRing: 'ring-blue-500'
    };
  };

  const colors = getThemeColors();

  const getSortedIngredients = () => {
    const items = [...ingredients];
    if (sortMode === 'added') {
      return items.sort((a, b) => b.addedAt - a.addedAt);
    } else if (sortMode === 'expiry') {
      return items.sort((a, b) => {
        if (!a.expiryDate) return 1;
        if (!b.expiryDate) return -1;
        return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
      });
    } else {
      return items.sort((a, b) => a.name.localeCompare(b.name));
    }
  };

  const cycleSort = () => {
    if (sortMode === 'added') setSortMode('expiry');
    else if (sortMode === 'expiry') setSortMode('name');
    else setSortMode('added');
  };

  const getSortLabel = () => {
    switch(sortMode) {
      case 'expiry': return 'Expiring Soon';
      case 'name': return 'A-Z';
      default: return 'Newest First';
    }
  };

  const getSortIcon = () => {
    switch(sortMode) {
      case 'expiry': return <CalendarClock className="w-3.5 h-3.5" />;
      case 'name': return <ArrowDownAZ className="w-3.5 h-3.5" />;
      default: return <ArrowUpDown className="w-3.5 h-3.5" />;
    }
  };

  const groupedIngredients = getSortedIngredients().reduce((acc, curr) => {
    const catId = curr.category || 'other';
    if (!acc[catId]) acc[catId] = [];
    acc[catId].push(curr);
    return acc;
  }, {} as Record<string, Ingredient[]>);

  // Check if expiry is soon (within 3 days)
  const isExpiringSoon = (dateStr?: string) => {
    if (!dateStr) return false;
    const diff = new Date(dateStr).getTime() - Date.now();
    const days = diff / (1000 * 3600 * 24);
    return days <= 3 && days > -1;
  };

  const PlaceholderImage = () => {
    let bgClass = '';
    let iconClass = '';
    if (theme === 'midnight') {
      bgClass = 'bg-gradient-to-br from-slate-800 to-indigo-900';
      iconClass = 'text-indigo-400/50';
    } else if (theme === 'sunrise') {
      bgClass = 'bg-gradient-to-br from-orange-50 to-amber-100';
      iconClass = 'text-orange-400/50';
    } else { 
      bgClass = 'bg-gradient-to-br from-slate-50 to-blue-50';
      iconClass = 'text-blue-400/50';
    }
    return (
      <div className={`w-full h-full ${bgClass} flex items-center justify-center`} aria-label="No image available">
        <Package className={`w-6 h-6 ${iconClass}`} />
      </div>
    );
  };

  return (
    <div className={`space-y-6 pb-20 relative min-h-[50vh] ${isSelectionMode ? 'pb-40' : ''}`}>
      
      {/* Tools Row */}
      <div className="flex justify-between items-center px-1">
        <h3 className={`font-bold text-lg ${colors.textMain}`}>My Fridge</h3>
        <div className="flex gap-2">
           <button 
             onClick={() => {
                if(isSelectionMode) setSelectedIds(new Set());
                setIsSelectionMode(!isSelectionMode);
             }}
             className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${isSelectionMode ? 'bg-blue-500 text-white border-blue-600' : `${colors.accentBg} ${colors.cardBorder} ${colors.accentText} ${colors.btnHover}`}`}
           >
              {isSelectionMode ? 'Cancel' : 'Select'}
           </button>
           {!isSelectionMode && (
                <button 
                onClick={cycleSort}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${colors.accentBg} ${colors.cardBorder} ${colors.accentText} ${colors.btnHover}`}
                >
                {getSortIcon()}
                {getSortLabel()}
                </button>
           )}
        </div>
      </div>

      {ingredients.length === 0 ? (
        <div className="text-center py-20 px-6 flex flex-col items-center justify-center">
          <button 
            onClick={onAddClick}
            className="group relative w-32 h-32 mb-6 transition-transform hover:scale-105 active:scale-95"
          >
            <div className={`absolute inset-0 blur-xl opacity-20 rounded-full animate-pulse ${theme === 'sunrise' ? 'bg-orange-400' : 'bg-blue-400'}`}></div>
            <div className={`relative w-full h-full backdrop-blur-md rounded-full border-2 flex items-center justify-center shadow-glass transition-colors ${colors.cardBg} ${colors.cardBorder} group-hover:bg-white/50`}>
              <Snowflake className={`w-12 h-12 transition-transform duration-700 group-hover:rotate-180 ${theme === 'sunrise' ? 'text-orange-400' : 'text-cyan-500'}`} />
            </div>
          </button>
          <h3 className={`text-xl font-bold ${colors.textMain}`}>Fridge is empty...</h3>
          <p className={`${colors.textSec} max-w-xs mt-2 font-medium leading-relaxed`}>
            Fill it up! Tap the snowflake to add items.
          </p>
        </div>
      ) : (
        <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2">
          {Object.entries(groupedIngredients).map(([catId, items]) => {
            const catDef = availableCategories.find(c => c.id === catId) || { name: 'Other', icon: 'HelpCircle' };
            const Icon = iconMap[catDef.icon] || HelpCircle;
            
            return (
                <div key={catId} className="space-y-3">
                <h3 className={`text-[10px] font-black uppercase tracking-widest px-2 flex items-center gap-2 ${colors.textSec}`}>
                    <Icon className="w-3 h-3" />
                    {catDef.name}
                </h3>
                <div className="grid gap-3">
                    {items.map(item => {
                    const expiring = isExpiringSoon(item.expiryDate);
                    const expiryColor = expiring ? 'text-red-500' : colors.textSec;
                    const isSelected = selectedIds.has(item.id);
                    
                    return (
                        <div key={item.id} className="group relative">
                        {/* Glow effect */}
                        <div className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity blur-md pointer-events-none ${theme === 'midnight' ? 'bg-indigo-500/20' : 'bg-white/40'}`}></div>
                        
                        <div 
                           onClick={() => {
                               if (isSelectionMode) toggleSelection(item.id);
                           }}
                           className={`relative backdrop-blur-md p-3 rounded-2xl border shadow-sm flex items-center justify-between transition-all ${isSelectionMode ? 'cursor-pointer active:scale-95' : ''} ${isSelected ? `ring-2 ${colors.selectRing} bg-blue-50/50` : ''} ${colors.cardBg} ${expiring ? 'border-red-400/60 ring-1 ring-red-400/20' : colors.cardBorder}`}
                        >
                            
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                                {isSelectionMode && (
                                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${isSelected ? 'bg-blue-500 border-blue-500 text-white' : 'border-slate-300'}`}>
                                        {isSelected && <CheckCircle className="w-3.5 h-3.5" />}
                                    </div>
                                )}
                            
                                {/* Image Thumbnail */}
                                <div className="w-14 h-14 shrink-0 rounded-xl overflow-hidden border border-white/10 shadow-sm relative flex items-center justify-center">
                                    {item.image ? (
                                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                    ) : (
                                    <PlaceholderImage />
                                    )}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 mb-0.5">
                                    <p className={`font-semibold text-sm truncate ${colors.textMain}`}>{item.name}</p>
                                    </div>
                                    
                                    <div className={`flex flex-wrap items-center gap-2 text-xs font-medium ${colors.textSec}`}>
                                    <span>{item.quantity}</span>
                                    {item.calories && (
                                        <>
                                        <span className="opacity-40">•</span>
                                        <span className={`flex items-center gap-0.5 ${theme === 'midnight' ? 'text-orange-300' : 'text-orange-500/80'}`}>
                                            <Flame className="w-3 h-3" /> {item.calories}
                                        </span>
                                        </>
                                    )}
                                    </div>
                                    {item.expiryDate && (
                                    <p className={`text-[10px] mt-0.5 font-semibold ${expiryColor}`}>
                                        Exp: {new Date(item.expiryDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                    </p>
                                    )}
                                </div>
                            </div>
                            
                            {/* Buttons Container */}
                            {!isSelectionMode && (
                                <div 
                                    className="flex flex-col gap-1 pl-2 relative z-20"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                <button 
                                    onClick={(e) => {
                                    e.stopPropagation();
                                    onEdit(item);
                                    }}
                                    className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${colors.iconColor} hover:text-blue-500 hover:bg-blue-500/10 cursor-pointer`}
                                >
                                    <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                    onClick={(e) => {
                                    e.stopPropagation();
                                    requestSingleDelete(item.id);
                                    }}
                                    className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${colors.iconColor} hover:text-red-500 hover:bg-red-500/10 cursor-pointer`}
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                                </div>
                            )}
                        </div>
                        </div>
                    );
                    })}
                </div>
                </div>
            );
          })}
        </div>
      )}

      {/* Batch Actions Bar */}
      {isSelectionMode && selectedIds.size > 0 && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 animate-in slide-in-from-bottom-10 fade-in">
             <div className="bg-slate-900/90 backdrop-blur-md text-white px-4 py-2 rounded-2xl shadow-xl flex items-center gap-4 border border-white/10">
                <span className="text-xs font-bold text-slate-300">{selectedIds.size} selected</span>
                <div className="h-4 w-px bg-white/20"></div>
                <button onClick={() => setShowMoveDialog(true)} className="flex items-center gap-1.5 hover:text-blue-300 transition-colors">
                    <MoveRight className="w-4 h-4" />
                    <span className="text-xs font-bold">Move</span>
                </button>
                <button onClick={requestBatchDelete} className="flex items-center gap-1.5 hover:text-red-400 transition-colors">
                    <Trash2 className="w-4 h-4" />
                    <span className="text-xs font-bold">Delete</span>
                </button>
             </div>
          </div>
      )}

      {/* Confirmation Dialog */}
      {deleteConfirm.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in">
          <div className={`w-full max-w-xs m-4 p-5 rounded-3xl shadow-2xl space-y-4 animate-in zoom-in-95 ${theme === 'midnight' ? 'bg-slate-900 border border-white/10 text-white' : 'bg-white text-slate-900'}`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <h3 className="font-bold text-lg">Delete Item?</h3>
            </div>
            
            <p className={`text-sm ${colors.textSec}`}>
              {deleteConfirm.type === 'batch' 
                ? `Are you sure you want to delete ${selectedIds.size} items?` 
                : "This item will be permanently removed from your fridge."}
            </p>

            <div className="flex gap-3 pt-2">
              <button 
                onClick={() => setDeleteConfirm({ isOpen: false, type: 'single' })}
                className={`flex-1 py-3 rounded-xl font-bold text-sm transition-colors ${theme === 'midnight' ? 'bg-white/10 hover:bg-white/20' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete}
                className="flex-1 py-3 rounded-xl font-bold text-sm bg-red-500 text-white hover:bg-red-600 transition-colors shadow-lg shadow-red-500/30"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Move Dialog */}
      {showMoveDialog && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in">
             <div className={`w-full max-w-sm m-4 p-5 rounded-3xl shadow-2xl space-y-4 animate-in slide-in-from-bottom-10 ${theme === 'midnight' ? 'bg-slate-900 border border-white/10 text-white' : 'bg-white text-slate-900'}`}>
                <div className="flex justify-between items-center">
                    <h3 className="font-bold">Move to Category</h3>
                    <button onClick={() => setShowMoveDialog(false)}><X className="w-5 h-5 opacity-50" /></button>
                </div>
                <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                    {availableCategories.map(cat => {
                         const Icon = iconMap[cat.icon] || HelpCircle;
                         return (
                            <button
                                key={cat.id}
                                onClick={() => batchMove(cat.id)}
                                className={`flex items-center gap-2 p-3 rounded-xl border text-sm font-bold transition-all hover:scale-95 ${theme === 'midnight' ? 'border-white/10 hover:bg-white/10' : 'border-slate-200 hover:bg-slate-50'}`}
                            >
                                <Icon className="w-4 h-4 opacity-70" />
                                {cat.name}
                            </button>
                         )
                    })}
                </div>
             </div>
          </div>
      )}
    </div>
  );
};

export default InventoryView;
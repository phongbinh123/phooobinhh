import React, { useState } from 'react';
import { UserSettings, AppTheme } from '../types';
import { Bell, Palette, Layers, Plus, X, Check, Moon, Sun, CloudSnow, LogOut, Type, ZoomIn, Apple, Milk, Beef, Package, Snowflake, HelpCircle, Coffee, Fish, Pizza, Carrot } from 'lucide-react';

interface SettingsViewProps {
  settings: UserSettings;
  updateSettings: (newSettings: Partial<UserSettings>) => void;
  onClose: () => void;
  onLogout: () => void;
  theme: AppTheme;
}

const SettingsView: React.FC<SettingsViewProps> = ({ settings, updateSettings, onClose, onLogout, theme }) => {
  const [newCategory, setNewCategory] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('Apple');

  const themes: { id: AppTheme; label: string; icon: any; color: string }[] = [
    { id: 'frost', label: 'Frost', icon: CloudSnow, color: 'bg-cyan-400' },
    { id: 'sunrise', label: 'Sunrise', icon: Sun, color: 'bg-orange-400' },
    { id: 'midnight', label: 'Midnight', icon: Moon, color: 'bg-indigo-500' },
  ];

  const availableIcons = [
    { name: 'Apple', icon: Apple },
    { name: 'Milk', icon: Milk },
    { name: 'Beef', icon: Beef },
    { name: 'Package', icon: Package },
    { name: 'Snowflake', icon: Snowflake },
    { name: 'Coffee', icon: Coffee },
    { name: 'Fish', icon: Fish },
    { name: 'Pizza', icon: Pizza },
    { name: 'Carrot', icon: Carrot },
    { name: 'Other', icon: HelpCircle },
  ];

  const getThemeColors = () => {
    if (theme === 'midnight') return {
      cardBg: 'bg-slate-900/50',
      border: 'border-white/10',
      textMain: 'text-white',
      textSec: 'text-slate-400',
      inputBg: 'bg-slate-800/50',
      btn: 'bg-white text-slate-900'
    };
    if (theme === 'sunrise') return {
      cardBg: 'bg-white/60',
      border: 'border-white/50',
      textMain: 'text-slate-800',
      textSec: 'text-stone-500',
      inputBg: 'bg-white/40',
      btn: 'bg-slate-900 text-white'
    };
    return {
      cardBg: 'bg-white/40',
      border: 'border-white/40',
      textMain: 'text-slate-800',
      textSec: 'text-slate-500',
      inputBg: 'bg-white/40',
      btn: 'bg-slate-900 text-white'
    };
  };

  const colors = getThemeColors();

  const handleAddCategory = () => {
    if (!newCategory.trim()) return;
    const catId = newCategory.trim().toLowerCase().replace(/\s+/g, '-');
    if (settings.customCategories.some(c => c.id === catId)) return;
    
    updateSettings({
      customCategories: [...settings.customCategories, {
        id: catId,
        name: newCategory.trim(),
        icon: selectedIcon
      }]
    });
    setNewCategory('');
  };

  const removeCategory = (id: string) => {
    updateSettings({
      customCategories: settings.customCategories.filter(c => c.id !== id)
    });
  };

  return (
    <div className="space-y-6 pb-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Notifications Section */}
      <section className={`backdrop-blur-xl rounded-[32px] p-6 border shadow-glass ${colors.cardBg} ${colors.border}`}>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-100/50 rounded-xl text-blue-600">
            <Bell className="w-5 h-5" />
          </div>
          <h3 className={`font-bold text-lg ${colors.textMain}`}>Notifications</h3>
        </div>
        
        <div className={`flex items-center justify-between p-4 rounded-2xl border ${colors.inputBg} ${colors.border}`}>
          <div>
            <p className={`font-semibold text-sm ${colors.textMain}`}>Expiry Alerts</p>
            <p className={`text-xs ${colors.textSec}`}>Get notified when food is expiring</p>
          </div>
          <button 
            onClick={() => updateSettings({ expiryNotifications: !settings.expiryNotifications })}
            className={`w-12 h-7 rounded-full transition-colors relative ${settings.expiryNotifications ? 'bg-blue-500' : 'bg-slate-300'}`}
          >
            <div className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${settings.expiryNotifications ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>
      </section>

      {/* Theme Section */}
      <section className={`backdrop-blur-xl rounded-[32px] p-6 border shadow-glass ${colors.cardBg} ${colors.border}`}>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-purple-100/50 rounded-xl text-purple-600">
            <Palette className="w-5 h-5" />
          </div>
          <h3 className={`font-bold text-lg ${colors.textMain}`}>App Theme</h3>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {themes.map((t) => {
             const Icon = t.icon;
             const isActive = settings.theme === t.id;
             return (
               <button
                 key={t.id}
                 onClick={() => updateSettings({ theme: t.id })}
                 className={`relative flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all ${
                   isActive 
                   ? 'bg-white/20 border-blue-400 shadow-glass scale-105' 
                   : 'bg-white/5 border-transparent hover:bg-white/10'
                 }`}
               >
                 <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white ${t.color} shadow-sm`}>
                   <Icon className="w-4 h-4" />
                 </div>
                 <span className={`text-xs font-bold ${isActive ? colors.textMain : colors.textSec}`}>
                   {t.label}
                 </span>
                 {isActive && (
                   <div className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full"></div>
                 )}
               </button>
             );
          })}
        </div>
      </section>

      {/* Display Size Section */}
      <section className={`backdrop-blur-xl rounded-[32px] p-6 border shadow-glass ${colors.cardBg} ${colors.border}`}>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-orange-100/50 rounded-xl text-orange-600">
            <ZoomIn className="w-5 h-5" />
          </div>
          <h3 className={`font-bold text-lg ${colors.textMain}`}>Display Size</h3>
        </div>

        <div className={`flex items-center justify-between p-2 rounded-2xl border ${colors.inputBg} ${colors.border}`}>
           <button 
             onClick={() => updateSettings({ uiScale: 0.9 })} 
             className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${settings.uiScale === 0.9 ? 'bg-white shadow-sm text-blue-600' : colors.textSec}`}
           >
             <span className="text-[10px] block mb-1">A</span>
             Small
           </button>
           <button 
             onClick={() => updateSettings({ uiScale: 1.0 })} 
             className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${settings.uiScale === 1.0 ? 'bg-white shadow-sm text-blue-600' : colors.textSec}`}
           >
             <span className="text-sm block mb-1">A</span>
             Normal
           </button>
           <button 
             onClick={() => updateSettings({ uiScale: 1.1 })} 
             className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${settings.uiScale === 1.1 ? 'bg-white shadow-sm text-blue-600' : colors.textSec}`}
           >
             <span className="text-lg block mb-1">A</span>
             Large
           </button>
        </div>
      </section>

      {/* Categories Section */}
      <section className={`backdrop-blur-xl rounded-[32px] p-6 border shadow-glass ${colors.cardBg} ${colors.border}`}>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-green-100/50 rounded-xl text-green-600">
            <Layers className="w-5 h-5" />
          </div>
          <h3 className={`font-bold text-lg ${colors.textMain}`}>Manage Categories</h3>
        </div>

        <div className="space-y-4">
          {/* Add New */}
          <div className="flex flex-col gap-3">
             <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                {availableIcons.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.name}
                      onClick={() => setSelectedIcon(item.name)}
                      className={`p-2 rounded-lg border shrink-0 transition-all ${selectedIcon === item.name ? 'bg-blue-500 text-white border-blue-600' : 'bg-white/30 border-white/20 text-slate-500 hover:bg-white/50'}`}
                    >
                      <Icon className="w-5 h-5" />
                    </button>
                  )
                })}
             </div>
             <div className="flex gap-2">
                <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="New category..."
                className={`flex-1 border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/50 ${colors.inputBg} ${colors.border} ${colors.textMain}`}
                />
                <button 
                onClick={handleAddCategory}
                className="bg-slate-800 text-white p-2 rounded-xl hover:bg-slate-700 transition-colors"
                >
                <Plus className="w-5 h-5" />
                </button>
             </div>
          </div>

          {/* List */}
          <div className="flex flex-wrap gap-2">
            {settings.customCategories.map((cat) => {
              const Icon = availableIcons.find(i => i.name === cat.icon)?.icon || HelpCircle;
              return (
                <div key={cat.id} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border shadow-sm ${colors.inputBg} ${colors.border}`}>
                  <Icon className={`w-3.5 h-3.5 opacity-70 ${colors.textMain}`} />
                  <span className={`text-xs font-bold uppercase tracking-wide ${colors.textMain}`}>{cat.name}</span>
                  <button 
                    onClick={() => removeCategory(cat.id)}
                    className="w-4 h-4 rounded-full bg-slate-200/50 flex items-center justify-center hover:bg-red-500 hover:text-white ml-1 transition-colors text-slate-500"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="pt-2 flex flex-col gap-3">
        <button 
          onClick={onClose}
          className={`w-full py-4 font-bold rounded-2xl shadow-lg active:scale-95 transition-all ${colors.btn}`}
        >
          Done
        </button>

        <button 
          onClick={onLogout}
          className="w-full py-4 bg-red-100/50 text-red-600 font-bold rounded-2xl border border-red-200 hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
        >
          <LogOut className="w-4 h-4" /> Log Out
        </button>
      </div>
    </div>
  );
};

export default SettingsView;
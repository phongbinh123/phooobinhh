import React, { useState, useEffect } from 'react';
import { AppView, Ingredient, UserSettings, User, Recipe, ChatMessage, MessageRole } from './types';
import InventoryView from './components/InventoryView';
import RecipesView from './components/RecipesView';
import AddView from './components/AddView';
import ChatView from './components/ChatView';
import SettingsView from './components/SettingsView';
import AuthView from './components/AuthView';
import { LayoutGrid, UtensilsCrossed, PlusCircle, MessageSquareText, Settings, AlertTriangle, X } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.INVENTORY);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [itemToEdit, setItemToEdit] = useState<Ingredient | null>(null);
  const [notifications, setNotifications] = useState<string[]>([]);
  
  // Persisted State (Lifted Up)
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: MessageRole.MODEL,
      text: "Hello! I'm your Sous Chef. Ask me about storage tips, cooking times, or substitutions!",
      timestamp: Date.now()
    }
  ]);
  
  // Auth State
  const [user, setUser] = useState<User | null>(null);
  
  // Settings State
  const [userSettings, setUserSettings] = useState<UserSettings>({
    expiryNotifications: true,
    theme: 'frost',
    customCategories: [
      { id: 'dairy', name: 'Dairy', icon: 'Milk' },
      { id: 'meat', name: 'Meat', icon: 'Beef' },
      { id: 'pantry', name: 'Pantry', icon: 'Package' },
      { id: 'frozen', name: 'Frozen', icon: 'Snowflake' },
      { id: 'other', name: 'Other', icon: 'Circle' }
    ],
    uiScale: 1.0
  });

  // Check expirations when ingredients or settings change
  useEffect(() => {
    if (!userSettings.expiryNotifications || !user) return;

    const today = new Date();
    const expiringItems = ingredients.filter(item => {
      if (!item.expiryDate) return false;
      const expDate = new Date(item.expiryDate);
      const diffTime = expDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 3 && diffDays >= 0; // Expiring in next 3 days
    });

    if (expiringItems.length > 0) {
      setNotifications([`${expiringItems.length} items are expiring soon!`]);
    } else {
      setNotifications([]);
    }
  }, [ingredients, userSettings.expiryNotifications, user]);

  const updateSettings = (newSettings: Partial<UserSettings>) => {
    setUserSettings(prev => ({ ...prev, ...newSettings }));
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView(AppView.INVENTORY);
  };

  const handleSaveItems = (itemsToSave: Ingredient[]) => {
    setIngredients(prev => {
      const newIngredients = [...prev];
      itemsToSave.forEach(newItem => {
        const index = newIngredients.findIndex(i => i.id === newItem.id);
        if (index !== -1) {
          // Update existing
          newIngredients[index] = newItem;
        } else {
          // Add new
          newIngredients.push(newItem);
        }
      });
      return newIngredients;
    });
    setItemToEdit(null);
    setCurrentView(AppView.INVENTORY);
  };

  const handleEditClick = (item: Ingredient) => {
    setItemToEdit(item);
    setCurrentView(AppView.ADD);
  };

  const handleAddClick = () => {
    setItemToEdit(null);
    setCurrentView(AppView.ADD);
  };

  // Determine Background based on Theme
  const getThemeBackground = () => {
    switch (userSettings.theme) {
      case 'midnight':
        return 'bg-gradient-to-br from-slate-900 via-purple-950 to-indigo-950 text-white';
      case 'sunrise':
        return 'bg-gradient-to-br from-orange-50 via-rose-100 to-amber-50 text-slate-800';
      case 'frost':
      default:
        return 'bg-ice-gradient text-slate-800';
    }
  };

  // Main Render Helper
  const renderView = () => {
    switch (currentView) {
      case AppView.INVENTORY:
        return <InventoryView 
          ingredients={ingredients} 
          setIngredients={setIngredients} 
          availableCategories={userSettings.customCategories}
          onEdit={handleEditClick}
          onAddClick={handleAddClick}
          theme={userSettings.theme}
        />;
      case AppView.ADD:
        return <AddView 
          onSave={handleSaveItems} 
          onCancel={() => {
            setItemToEdit(null);
            setCurrentView(AppView.INVENTORY);
          }}
          initialData={itemToEdit}
          theme={userSettings.theme}
          categories={userSettings.customCategories}
        />;
      case AppView.RECIPES:
        return <RecipesView 
          ingredients={ingredients} 
          theme={userSettings.theme}
          recipes={recipes}
          setRecipes={setRecipes}
        />;
      case AppView.CHAT:
        return <ChatView 
          theme={userSettings.theme}
          messages={chatMessages}
          setMessages={setChatMessages}
        />;
      case AppView.SETTINGS:
        return <SettingsView 
          settings={userSettings} 
          updateSettings={updateSettings} 
          onClose={() => setCurrentView(AppView.INVENTORY)}
          onLogout={handleLogout}
          theme={userSettings.theme}
        />;
      default:
        return <InventoryView 
          ingredients={ingredients} 
          setIngredients={setIngredients} 
          availableCategories={userSettings.customCategories}
          onEdit={handleEditClick}
          onAddClick={handleAddClick}
          theme={userSettings.theme}
        />;
    }
  };

  const navItems = [
    { view: AppView.INVENTORY, label: 'Fridge', icon: LayoutGrid },
    { view: AppView.ADD, label: 'Add', icon: PlusCircle },
    { view: AppView.RECIPES, label: 'Cook', icon: UtensilsCrossed },
    { view: AppView.CHAT, label: 'Chef', icon: MessageSquareText },
  ];

  const getNavColors = () => {
    if (userSettings.theme === 'midnight') return {
      container: 'bg-slate-900/60 border-white/10',
      activeText: 'text-indigo-300',
      inactiveText: 'text-slate-400',
      activeBg: 'bg-indigo-600 text-white',
      inactiveBg: 'text-slate-300 hover:bg-white/10'
    };
    if (userSettings.theme === 'sunrise') return {
      container: 'bg-white/60 border-white/40',
      activeText: 'text-orange-600',
      inactiveText: 'text-stone-500',
      activeBg: 'bg-gradient-to-tr from-orange-500 to-rose-400 text-white',
      inactiveBg: 'text-stone-600 hover:bg-white/30'
    };
    return {
      container: 'bg-white/40 border-white/40',
      activeText: 'text-blue-700',
      inactiveText: 'text-slate-600',
      activeBg: 'bg-gradient-to-tr from-blue-500 to-cyan-400 text-white',
      inactiveBg: 'text-slate-700 hover:bg-white/30'
    };
  };

  const navColors = getNavColors();

  // Auth Layout (if no user)
  if (!user) {
    return (
      <div className={`min-h-[100dvh] flex flex-col max-w-md mx-auto relative md:my-8 md:h-[90vh] md:rounded-[40px] md:overflow-hidden md:border md:border-white/30 md:shadow-2xl transition-all duration-500`}>
        <div className={`absolute inset-0 z-0 transition-colors duration-700 ${getThemeBackground()}`}>
          {userSettings.theme === 'frost' && (
             <div className="absolute inset-0 bg-white/20 backdrop-blur-sm pointer-events-none"></div>
          )}
        </div>
        <div className="relative z-10 flex-1 flex items-center justify-center">
          <AuthView onLogin={(u) => setUser(u)} theme={userSettings.theme} />
        </div>
      </div>
    );
  }

  // Main App Layout
  return (
    // Main Container - Floating Glass on Desktop, Full on Mobile
    // Changed transition-all to specific properties to avoid containing block issues for fixed elements on mobile
    <div className={`min-h-[100dvh] flex flex-col max-w-md mx-auto relative md:my-8 md:h-[90vh] md:rounded-[40px] md:overflow-hidden md:border md:border-white/30 md:shadow-2xl transition-[margin,height,border-radius,box-shadow] duration-500`}>
      
      {/* Dynamic Background Layer */}
      <div className={`absolute inset-0 z-0 transition-colors duration-700 ${getThemeBackground()}`}>
        {/* Overlay for glass effect consistency */}
        {userSettings.theme === 'frost' && (
           <div className="absolute inset-0 bg-white/20 backdrop-blur-sm pointer-events-none"></div>
        )}
      </div>

      {/* Header - Glass Bar */}
      <header className={`sticky top-0 z-20 px-6 py-5 flex justify-between items-center backdrop-blur-xl border-b shadow-sm transition-all duration-300 ${
        userSettings.theme === 'midnight' ? 'bg-slate-900/40 border-white/10' : 'bg-white/30 border-white/20'
      }`}>
        <h1 className={`text-2xl font-black text-transparent bg-clip-text tracking-tighter drop-shadow-sm ${
          userSettings.theme === 'midnight' 
            ? 'bg-gradient-to-r from-indigo-300 to-purple-300' 
            : userSettings.theme === 'sunrise'
            ? 'bg-gradient-to-r from-orange-500 to-rose-500'
            : 'bg-gradient-to-r from-blue-600 to-cyan-500'
        }`}>
          ffridge.
        </h1>
        
        <div className="flex items-center gap-3">
           <div className="relative group">
            <div className={`absolute inset-0 blur-md opacity-20 group-hover:opacity-40 transition-opacity rounded-full ${
              userSettings.theme === 'midnight' ? 'bg-indigo-400' : 'bg-blue-400'
            }`}></div>
            <div className={`relative w-9 h-9 rounded-full border flex items-center justify-center font-bold text-sm shadow-glass ${
              userSettings.theme === 'midnight' 
                ? 'bg-white/10 border-white/20 text-indigo-300' 
                : 'bg-gradient-to-tr from-white/60 to-white/30 border-white/50 text-blue-700'
            }`}>
              {ingredients.length}
            </div>
          </div>
          
          <button 
            onClick={() => setCurrentView(AppView.SETTINGS)}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
              currentView === AppView.SETTINGS 
                ? (userSettings.theme === 'midnight' ? 'bg-white text-slate-900' : 'bg-slate-800 text-white')
                : (userSettings.theme === 'midnight' ? 'hover:bg-white/10 text-slate-300' : 'hover:bg-white/40 text-slate-600')
            }`}
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Notifications Toast */}
      {notifications.map((msg, idx) => (
        <div key={idx} className="absolute top-20 left-4 right-4 z-30 animate-in slide-in-from-top-4 fade-in">
           <div className={`backdrop-blur-md border px-4 py-3 rounded-2xl shadow-lg flex items-center gap-3 ${
             userSettings.theme === 'midnight' 
               ? 'bg-indigo-900/90 border-indigo-700 text-indigo-100' 
               : 'bg-orange-100/90 border-orange-200 text-orange-800'
           }`}>
             <AlertTriangle className="w-5 h-5 opacity-90" />
             <span className="text-sm font-bold flex-1">{msg}</span>
             <button onClick={() => setNotifications([])} className="opacity-70 hover:opacity-100">
               <X className="w-4 h-4" />
             </button>
           </div>
        </div>
      ))}

      {/* Main Content Area */}
      <main 
        className="flex-1 p-4 overflow-y-auto scroll-smooth z-10 custom-scrollbar" 
        style={{ zoom: userSettings.uiScale }}
      >
        {renderView()}
      </main>

      {/* Bottom Navigation - Floating Glass Dock */}
      {currentView !== AppView.SETTINGS && (
        <div className="sticky bottom-0 z-20 p-4 pointer-events-none">
          <nav className={`pointer-events-auto backdrop-blur-xl border shadow-glass rounded-3xl px-6 py-3 flex justify-between items-center mx-2 mb-2 ${navColors.container}`}>
            {navItems.map((item) => {
              const isActive = currentView === item.view;
              const Icon = item.icon;
              return (
                <button
                  key={item.view}
                  onClick={() => {
                    if (item.view === AppView.ADD) handleAddClick();
                    else setCurrentView(item.view);
                  }}
                  className={`relative flex flex-col items-center gap-1 transition-all duration-300 ${
                    isActive ? 'scale-110' : 'opacity-60 hover:opacity-100 scale-100'
                  }`}
                >
                  {/* Active Indicator Glow */}
                  {isActive && (
                    <div className={`absolute inset-0 blur-lg opacity-30 rounded-full ${
                      userSettings.theme === 'midnight' ? 'bg-indigo-400' : 'bg-blue-400'
                    }`}></div>
                  )}
                  
                  <div className={`relative p-2 rounded-2xl transition-all ${
                    isActive ? navColors.activeBg : navColors.inactiveBg
                  }`}>
                    <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} />
                  </div>
                  <span className={`text-[9px] font-bold tracking-wide transition-colors ${
                    isActive ? navColors.activeText : navColors.inactiveText
                  }`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

    </div>
  );
};

export default App;
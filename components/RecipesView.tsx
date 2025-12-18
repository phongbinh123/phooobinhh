import React, { useState } from 'react';
import { Ingredient, Recipe, GenerationState, AppTheme } from '../types';
import { generateRecipesFromIngredients } from '../services/geminiService';
import { ChefHat, Clock, Flame, ChevronRight, ArrowRight, Utensils } from 'lucide-react';

interface RecipesViewProps {
  ingredients: Ingredient[];
  theme: AppTheme;
  recipes: Recipe[];
  setRecipes: React.Dispatch<React.SetStateAction<Recipe[]>>;
}

const RecipesView: React.FC<RecipesViewProps> = ({ ingredients, theme, recipes, setRecipes }) => {
  const [status, setStatus] = useState<GenerationState>({ isLoading: false, error: null });
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  const getThemeColors = () => {
    if (theme === 'midnight') return {
      cardBg: 'bg-slate-900/50',
      border: 'border-white/10',
      textMain: 'text-white',
      textSec: 'text-slate-400',
      listBg: 'bg-indigo-950/40',
      accent: 'text-indigo-300',
      accentBg: 'bg-indigo-500',
      headerGradient: 'bg-gradient-to-br from-indigo-900 to-purple-900',
      btnHover: 'hover:bg-white/10'
    };
    if (theme === 'sunrise') return {
      cardBg: 'bg-white/60',
      border: 'border-white/50',
      textMain: 'text-stone-800',
      textSec: 'text-stone-600',
      listBg: 'bg-white/40',
      accent: 'text-orange-600',
      accentBg: 'bg-orange-400',
      headerGradient: 'bg-gradient-to-br from-orange-400 to-rose-400',
      btnHover: 'hover:bg-white/60'
    };
    return {
      cardBg: 'bg-white/40',
      border: 'border-white/50',
      textMain: 'text-slate-800',
      textSec: 'text-slate-600',
      listBg: 'bg-white/40',
      accent: 'text-blue-600',
      accentBg: 'bg-blue-400',
      headerGradient: 'bg-deep-frost',
      btnHover: 'hover:bg-white/60'
    };
  };

  const colors = getThemeColors();

  const handleGenerate = async () => {
    if (ingredients.length === 0) {
      setStatus({ isLoading: false, error: "Add ingredients to your fridge first!" });
      return;
    }

    setStatus({ isLoading: true, error: null });
    try {
      const results = await generateRecipesFromIngredients(ingredients);
      setRecipes(results);
    } catch (e) {
      setStatus({ isLoading: false, error: "Failed to generate recipes. Try again later." });
    } finally {
      setStatus({ isLoading: false, error: null });
    }
  };

  if (selectedRecipe) {
    return (
      <div className={`backdrop-blur-xl rounded-[32px] shadow-glass border overflow-hidden min-h-[70vh] flex flex-col relative animate-in fade-in slide-in-from-bottom-4 duration-300 ${colors.cardBg} ${colors.border}`}>
        
        {/* Sticky Header */}
        <div className={`p-4 border-b flex items-center gap-3 backdrop-blur-lg sticky top-0 z-10 ${colors.border} ${theme === 'midnight' ? 'bg-slate-900/80' : 'bg-white/80'}`}>
          <button 
            onClick={() => setSelectedRecipe(null)}
            className={`w-9 h-9 shrink-0 rounded-full border flex items-center justify-center transition-colors ${colors.border} ${theme === 'midnight' ? 'bg-white/10 hover:bg-white/20' : 'bg-white/50 hover:bg-white'}`}
          >
            <ArrowRight className={`w-5 h-5 rotate-180 ${colors.textMain}`} />
          </button>
          <h2 className={`font-bold truncate text-lg flex-1 min-w-0 ${colors.textMain}`}>Back to Recipes</h2>
        </div>

        <div className="overflow-y-auto flex-1 custom-scrollbar">
            {/* Image */}
            <div className="w-full h-56 bg-slate-200 relative">
                <img 
                    src={`https://image.pollinations.ai/prompt/${encodeURIComponent(selectedRecipe.imagePrompt || selectedRecipe.title)}?width=800&height=400&nologo=true`} 
                    alt={selectedRecipe.title}
                    className="w-full h-full object-cover object-center"
                    loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
            </div>

            <div className="p-6 space-y-6">
                
                {/* Title & Stats */}
                <div className="space-y-3">
                    <h2 className={`text-2xl font-black leading-tight ${colors.textMain}`}>{selectedRecipe.title}</h2>
                    
                    {/* Aligned Pills */}
                    <div className="flex flex-wrap gap-2">
                        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold text-xs ${colors.border} ${theme === 'midnight' ? 'bg-indigo-600/30 text-indigo-200' : 'bg-white/60 text-slate-700'}`}>
                            <Clock className="w-3.5 h-3.5" />
                            {selectedRecipe.prepTime}
                        </div>
                        {selectedRecipe.calories && (
                            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold text-xs ${colors.border} ${theme === 'midnight' ? 'bg-orange-600/30 text-orange-200' : 'bg-white/60 text-slate-700'}`}>
                                <Flame className="w-3.5 h-3.5 text-orange-500" />
                                {selectedRecipe.calories}
                            </div>
                        )}
                        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold text-xs ${colors.border} ${theme === 'midnight' ? 'bg-green-600/30 text-green-200' : 'bg-white/60 text-slate-700'}`}>
                           <Utensils className="w-3.5 h-3.5" />
                           {selectedRecipe.ingredients.length} Items
                        </div>
                    </div>
                </div>

                {/* Description */}
                <div className={`p-4 rounded-2xl border ${colors.border} ${theme === 'midnight' ? 'bg-indigo-950/30 text-indigo-100' : 'bg-white/50 text-slate-700'}`}>
                    <p className="italic leading-relaxed text-sm">"{selectedRecipe.description}"</p>
                </div>

                {/* Ingredients */}
                <div>
                    <h3 className={`font-black mb-3 flex items-center gap-2 text-sm uppercase tracking-wide ${colors.textMain}`}>
                        Ingredients
                    </h3>
                    <ul className="grid gap-2">
                    {selectedRecipe.ingredients.map((ing, i) => (
                        <li key={i} className={`flex items-start gap-3 text-sm p-3 rounded-xl border ${colors.border} ${colors.listBg} ${colors.textSec}`}>
                        <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${colors.accentBg}`} />
                        <span className="leading-snug">{ing}</span>
                        </li>
                    ))}
                    </ul>
                </div>

                {/* Steps */}
                <div>
                    <h3 className={`font-black mb-3 flex items-center gap-2 text-sm uppercase tracking-wide ${colors.textMain}`}>
                        Instructions
                    </h3>
                    <div className="space-y-4">
                    {selectedRecipe.instructions.map((step, i) => (
                        <div key={i} className={`flex gap-4 text-sm ${colors.textSec}`}>
                        <span className={`flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center font-bold text-xs shadow-sm ${theme === 'midnight' ? 'bg-indigo-900 border-indigo-700 text-indigo-200' : 'bg-white border-slate-200 ' + colors.accent}`}>
                            {i + 1}
                        </span>
                        <p className="pt-0.5 leading-relaxed">{step}</p>
                        </div>
                    ))}
                    </div>
                </div>
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-4">
      {/* Hero Card */}
      <div className={`relative overflow-hidden rounded-[32px] p-6 text-white shadow-xl group ${colors.headerGradient}`}>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        
        {/* Decorative Circles */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/20 blur-3xl rounded-full"></div>
        <div className="absolute bottom-0 left-10 w-20 h-20 bg-white/10 blur-2xl rounded-full"></div>

        <div className="relative z-10 flex items-start justify-between">
          <div>
            <h2 className="text-3xl font-black mb-1 tracking-tight">Chef AI</h2>
            <p className="text-white/80 font-medium text-sm mb-6">
              {ingredients.length > 0 
                ? `${ingredients.length} items ready to transform.` 
                : "Fridge empty? Add items first."}
            </p>
          </div>
          <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md border border-white/30 shadow-glass">
            <ChefHat className="w-8 h-8 text-white" />
          </div>
        </div>
        
        <button
          onClick={handleGenerate}
          disabled={status.isLoading}
          className={`relative z-10 w-full bg-white/90 font-bold py-4 rounded-2xl hover:bg-white disabled:opacity-80 transition-all active:scale-95 shadow-lg flex items-center justify-center gap-2 ${theme === 'sunrise' ? 'text-orange-600' : (theme === 'midnight' ? 'text-indigo-600' : 'text-blue-600')}`}
        >
          {status.isLoading ? (
            <>Generating...</>
          ) : (
            <>
              Suggest Recipes <Utensils className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      {status.error && (
        <div className="text-center bg-red-100/50 backdrop-blur-sm border border-red-200/50 text-red-600 text-sm py-3 rounded-xl font-medium">
          {status.error}
        </div>
      )}

      <div className="grid gap-4">
        {recipes.map((recipe) => (
          <div 
            key={recipe.id}
            onClick={() => setSelectedRecipe(recipe)}
            className={`group flex flex-col backdrop-blur-lg rounded-3xl border shadow-sm hover:shadow-glass hover:-translate-y-1 transition-all cursor-pointer overflow-hidden ${colors.cardBg} ${colors.border}`}
          >
             {/* Thumbnail Area - Now separate from text for better flow */}
            <div className="h-40 w-full relative bg-slate-100 overflow-hidden shrink-0">
                <img 
                    src={`https://image.pollinations.ai/prompt/${encodeURIComponent(recipe.imagePrompt || recipe.title)}?width=400&height=200&nologo=true`} 
                    alt="" 
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                />
                {/* Gradient overlay for text contrast if needed, but we are putting text below now */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
                
                <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-bold shadow-sm flex items-center gap-1 text-slate-800">
                    <Clock className="w-3 h-3" /> {recipe.prepTime}
                </div>
            </div>

            {/* Content Area */}
            <div className="p-5 flex flex-col flex-1 min-w-0">
                <div className="flex justify-between items-start gap-2 mb-2">
                    <h3 className={`font-bold text-lg leading-snug break-words ${colors.textMain} group-hover:${colors.accent}`}>
                        {recipe.title}
                    </h3>
                    <div className={`p-1.5 rounded-full border transition-all shadow-sm shrink-0 ${colors.border} bg-white/20 text-slate-400 group-hover:text-blue-500`}>
                        <ChevronRight className="w-4 h-4" />
                    </div>
                </div>
                
                <p className={`text-sm line-clamp-2 mb-4 font-medium flex-1 break-words ${colors.textSec}`}>
                    {recipe.description}
                </p>
                
                <div className={`flex items-center gap-3 text-xs font-bold tracking-wide uppercase mt-auto pt-2 border-t ${colors.border} ${colors.textSec}`}>
                    <span>{recipe.ingredients.length} ingredients</span>
                    {recipe.calories && (
                        <>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                                <Flame className="w-3 h-3 text-orange-400" /> {recipe.calories}
                            </span>
                        </>
                    )}
                </div>
            </div>
          </div>
        ))}
        {recipes.length === 0 && !status.isLoading && (
          <div className="text-center py-10">
            <div className={`inline-block p-4 rounded-full backdrop-blur-md mb-3 border ${colors.cardBg} ${colors.border}`}>
               <Utensils className={`w-6 h-6 opacity-60 ${colors.textMain}`} />
            </div>
            <p className={`text-sm font-medium ${colors.textSec}`}>Tap the button above to cook something up.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecipesView;
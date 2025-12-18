import React, { useState } from 'react';
import { Mail, Lock, User, ArrowRight, Loader2, Snowflake } from 'lucide-react';
import { AppTheme } from '../types';

interface AuthViewProps {
  onLogin: (user: { name: string; email: string }) => void;
  theme: AppTheme;
}

const AuthView: React.FC<AuthViewProps> = ({ onLogin, theme }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  
  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const getThemeColors = () => {
    if (theme === 'midnight') return {
      cardBg: 'bg-slate-900/40',
      border: 'border-white/10',
      textMain: 'text-white',
      textSec: 'text-slate-400',
      inputBg: 'bg-slate-800/50',
      btn: 'bg-gradient-to-r from-indigo-600 to-purple-600 shadow-indigo-500/30'
    };
    if (theme === 'sunrise') return {
      cardBg: 'bg-white/40',
      border: 'border-white/50',
      textMain: 'text-slate-800',
      textSec: 'text-stone-500',
      inputBg: 'bg-white/50',
      btn: 'bg-gradient-to-r from-orange-500 to-rose-500 shadow-orange-500/30'
    };
    return {
      cardBg: 'bg-white/40',
      border: 'border-white/50',
      textMain: 'text-slate-800',
      textSec: 'text-slate-500',
      inputBg: 'bg-white/50',
      btn: 'bg-gradient-to-r from-blue-600 to-cyan-500 shadow-cyan-500/30'
    };
  };

  const colors = getThemeColors();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password || (!isLogin && !name)) {
      setError("Please fill in all fields.");
      return;
    }

    setIsLoading(true);

    // Simulate API delay
    setTimeout(() => {
      setIsLoading(false);
      // Mock successful login
      onLogin({
        name: isLogin ? email.split('@')[0] : name,
        email: email
      });
    }, 1500);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] w-full px-6 animate-in fade-in zoom-in-95 duration-500">
      
      {/* Brand Logo */}
      <div className="mb-10 text-center">
        <div className="relative w-20 h-20 mx-auto mb-4">
          <div className={`absolute inset-0 blur-2xl opacity-40 rounded-full animate-pulse ${theme === 'sunrise' ? 'bg-orange-400' : 'bg-blue-400'}`}></div>
          <div className={`relative w-full h-full backdrop-blur-xl rounded-[2rem] border flex items-center justify-center shadow-glass transform rotate-3 ${colors.cardBg} ${colors.border}`}>
             <Snowflake className={`w-10 h-10 ${theme === 'sunrise' ? 'text-orange-500' : (theme === 'midnight' ? 'text-indigo-400' : 'text-blue-500')}`} />
          </div>
        </div>
        <h1 className={`text-4xl font-black text-transparent bg-clip-text tracking-tighter drop-shadow-sm mb-2 ${theme === 'sunrise' ? 'bg-gradient-to-r from-orange-600 to-rose-500' : (theme === 'midnight' ? 'bg-gradient-to-r from-indigo-300 to-purple-300' : 'bg-gradient-to-r from-blue-700 to-cyan-500')}`}>
          ffridge.
        </h1>
        <p className={`font-medium ${colors.textSec}`}>Your smart kitchen assistant.</p>
      </div>

      {/* Glass Card */}
      <div className={`w-full backdrop-blur-2xl rounded-[32px] p-8 border shadow-glass relative overflow-hidden ${colors.cardBg} ${colors.border}`}>
        {/* Decorative Shine */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/50 to-transparent opacity-50"></div>

        <h2 className={`text-xl font-bold mb-6 text-center ${colors.textMain}`}>
          {isLogin ? 'Welcome Back' : 'Create Account'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {!isLogin && (
            <div className="space-y-1">
              <label className={`text-xs font-bold ml-3 uppercase tracking-wide ${colors.textSec}`}>Name</label>
              <div className="relative group">
                <div className="absolute inset-0 bg-white/40 rounded-2xl blur-sm opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
                <div className={`relative flex items-center backdrop-blur-md rounded-2xl border px-4 py-3 shadow-inner ${colors.inputBg} ${colors.border}`}>
                  <User className="w-5 h-5 text-slate-400 mr-3" />
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Sous Chef"
                    className={`flex-1 bg-transparent border-none outline-none placeholder:opacity-50 font-medium ${colors.textMain}`}
                  />
                </div>
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className={`text-xs font-bold ml-3 uppercase tracking-wide ${colors.textSec}`}>Email</label>
            <div className="relative group">
              <div className="absolute inset-0 bg-white/40 rounded-2xl blur-sm opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
              <div className={`relative flex items-center backdrop-blur-md rounded-2xl border px-4 py-3 shadow-inner ${colors.inputBg} ${colors.border}`}>
                <Mail className="w-5 h-5 text-slate-400 mr-3" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="chef@kitchen.com"
                  className={`flex-1 bg-transparent border-none outline-none placeholder:opacity-50 font-medium ${colors.textMain}`}
                />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className={`text-xs font-bold ml-3 uppercase tracking-wide ${colors.textSec}`}>Password</label>
            <div className="relative group">
              <div className="absolute inset-0 bg-white/40 rounded-2xl blur-sm opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
              <div className={`relative flex items-center backdrop-blur-md rounded-2xl border px-4 py-3 shadow-inner ${colors.inputBg} ${colors.border}`}>
                <Lock className="w-5 h-5 text-slate-400 mr-3" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`flex-1 bg-transparent border-none outline-none placeholder:opacity-50 font-medium ${colors.textMain}`}
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="text-red-500 text-sm font-medium text-center py-1">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full mt-6 text-white font-bold py-4 rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-2 group ${colors.btn}`}
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                {isLogin ? 'Sign In' : 'Sign Up'}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>
      </div>

      {/* Toggle */}
      <div className="mt-8 text-center">
        <button 
          onClick={() => {
            setIsLogin(!isLogin);
            setError(null);
          }}
          className={`font-semibold text-sm transition-colors ${colors.textSec} hover:${colors.textMain}`}
        >
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <span className={`underline decoration-white/30 underline-offset-4 ${theme === 'sunrise' ? 'text-orange-600' : (theme === 'midnight' ? 'text-indigo-300' : 'text-blue-600')}`}>
            {isLogin ? "Sign Up" : "Sign In"}
          </span>
        </button>
      </div>

    </div>
  );
};

export default AuthView;
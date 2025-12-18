import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, MessageRole, AppTheme } from '../types';
import { sendChatMessage } from '../services/geminiService';
import { Send, User, Bot, Loader2, Sparkles, Trash2, AlertTriangle } from 'lucide-react';

interface ChatViewProps {
  theme: AppTheme;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

const ChatView: React.FC<ChatViewProps> = ({ theme, messages, setMessages }) => {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const getThemeColors = () => {
    if (theme === 'midnight') return {
      userBubble: 'bg-indigo-600 text-white',
      botBubble: 'bg-slate-900/60 border-white/10 text-slate-200',
      inputBg: 'bg-slate-900/60 border-white/10 text-white',
      accentText: 'text-indigo-400',
      btn: 'bg-indigo-600 hover:bg-indigo-700',
      iconColor: 'text-slate-400 hover:text-white',
      cardBg: 'bg-slate-900 border-white/10 text-white',
      secText: 'text-slate-400'
    };
    if (theme === 'sunrise') return {
      userBubble: 'bg-orange-500 text-white',
      botBubble: 'bg-white/60 border-white/40 text-stone-800',
      inputBg: 'bg-white/60 border-white/40 text-stone-800',
      accentText: 'text-orange-600',
      btn: 'bg-orange-500 hover:bg-orange-600',
      iconColor: 'text-stone-400 hover:text-stone-600',
      cardBg: 'bg-white text-stone-800',
      secText: 'text-stone-500'
    };
    return {
      userBubble: 'bg-slate-700 text-white',
      botBubble: 'bg-white/60 border-white/40 text-slate-800',
      inputBg: 'bg-white/60 border-white/50 text-slate-800',
      accentText: 'text-blue-500',
      btn: 'bg-blue-600 hover:bg-blue-700',
      iconColor: 'text-slate-400 hover:text-slate-600',
      cardBg: 'bg-white text-slate-800',
      secText: 'text-slate-500'
    };
  };

  const colors = getThemeColors();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const confirmClearHistory = () => {
    setMessages([{
      id: 'welcome',
      role: MessageRole.MODEL,
      text: "Hello! I'm your Sous Chef. Ask me about storage tips, cooking times, or substitutions!",
      timestamp: Date.now()
    }]);
    setShowClearConfirm(false);
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: MessageRole.USER,
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const history = messages
        .filter(m => m.id !== 'welcome')
        .map(m => ({
          role: m.role === MessageRole.USER ? 'user' : 'model',
          parts: [{ text: m.text }]
        }));

      const responseText = await sendChatMessage(history, userMsg.text);

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: MessageRole.MODEL,
        text: responseText,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (e) {
      console.error(e);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: MessageRole.MODEL,
        text: "My brain froze! Can you try asking that again?",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const formatText = (text: string) => {
    return text.split('\n').map((line, i) => (
      <p key={i} className="min-h-[1rem]">
        {line.split(/(\*\*.*?\*\*)/).map((part, j) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={j}>{part.slice(2, -2)}</strong>;
          }
          return part;
        })}
      </p>
    ));
  };

  return (
    <div className="flex flex-col h-[calc(100vh-14rem)] md:h-[calc(90vh-12rem)] relative">
      
      {/* Header for Clear Action */}
      <div className="absolute top-0 right-0 z-20 p-2">
        <button 
          onClick={() => setShowClearConfirm(true)}
          className={`p-2 rounded-full transition-colors bg-white/10 backdrop-blur-md border border-white/10 shadow-sm ${colors.iconColor}`}
          title="Clear History"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-2 space-y-6 custom-scrollbar pb-4 pt-8">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex items-end gap-3 ${msg.role === MessageRole.USER ? 'flex-row-reverse' : 'flex-row'}`}
          >
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm border border-white/20 ${
              msg.role === MessageRole.USER 
                ? 'bg-slate-700 text-white' 
                : 'bg-white/80 backdrop-blur-md ' + colors.accentText
            }`}>
              {msg.role === MessageRole.USER ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
            </div>

            {/* Bubble */}
            <div className={`max-w-[85%] px-5 py-3 rounded-2xl text-sm leading-relaxed shadow-sm border ${
              msg.role === MessageRole.USER 
                ? colors.userBubble + ' rounded-br-sm border-transparent' 
                : colors.botBubble + ' backdrop-blur-md rounded-bl-sm'
            }`}>
              {msg.role === MessageRole.USER ? msg.text : formatText(msg.text)}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-end gap-3">
             <div className={`w-8 h-8 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center flex-shrink-0 border border-white/20 shadow-sm ${colors.accentText}`}>
               <Bot className="w-4 h-4" />
             </div>
             <div className={`backdrop-blur-md px-5 py-4 rounded-2xl rounded-bl-sm border shadow-sm ${colors.botBubble}`}>
               <div className="flex gap-1.5">
                 <div className={`w-1.5 h-1.5 rounded-full animate-bounce ${theme === 'sunrise' ? 'bg-orange-400' : (theme === 'midnight' ? 'bg-indigo-400' : 'bg-blue-400')}`} style={{ animationDelay: '0ms' }} />
                 <div className={`w-1.5 h-1.5 rounded-full animate-bounce ${theme === 'sunrise' ? 'bg-orange-400' : (theme === 'midnight' ? 'bg-indigo-400' : 'bg-blue-400')}`} style={{ animationDelay: '150ms' }} />
                 <div className={`w-1.5 h-1.5 rounded-full animate-bounce ${theme === 'sunrise' ? 'bg-orange-400' : (theme === 'midnight' ? 'bg-indigo-400' : 'bg-blue-400')}`} style={{ animationDelay: '300ms' }} />
               </div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="mt-2">
        <div className="relative group">
          <div className={`absolute -inset-0.5 rounded-2xl blur opacity-20 group-hover:opacity-40 transition-opacity bg-gradient-to-r ${theme === 'sunrise' ? 'from-orange-300 to-rose-300' : (theme === 'midnight' ? 'from-indigo-400 to-purple-400' : 'from-blue-300 to-cyan-300')}`}></div>
          <div className={`relative flex items-center gap-2 backdrop-blur-xl p-1.5 rounded-2xl border shadow-glass ${colors.inputBg}`}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask Chef..."
              className="flex-1 bg-transparent border-none px-4 py-3 text-sm focus:ring-0 focus:outline-none placeholder:opacity-50"
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className={`text-white p-2.5 rounded-xl transition-all shadow-md active:scale-95 disabled:bg-slate-400/50 ${colors.btn}`}
            >
              {isTyping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in">
          <div className={`w-full max-w-xs m-4 p-5 rounded-3xl shadow-2xl space-y-4 animate-in zoom-in-95 ${colors.cardBg}`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <h3 className="font-bold text-lg">Clear Chat?</h3>
            </div>
            
            <p className={`text-sm ${colors.secText}`}>
              This will remove your entire conversation history with the chef.
            </p>

            <div className="flex gap-3 pt-2">
              <button 
                onClick={() => setShowClearConfirm(false)}
                className={`flex-1 py-3 rounded-xl font-bold text-sm transition-colors ${theme === 'midnight' ? 'bg-white/10 hover:bg-white/20' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}
              >
                Cancel
              </button>
              <button 
                onClick={confirmClearHistory}
                className="flex-1 py-3 rounded-xl font-bold text-sm bg-red-500 text-white hover:bg-red-600 transition-colors shadow-lg shadow-red-500/30"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatView;
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Sparkles, Loader2 } from 'lucide-react';

interface ChatInterfaceProps {
  onSubmit: (text: string) => void;
  isAnalyzing: boolean;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ onSubmit, isAnalyzing }) => {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isAnalyzing) {
      onSubmit(input);
      setInput('');
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-6">
      <div className="relative">
        <form 
          onSubmit={handleSubmit}
          className="relative group"
        >
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl blur opacity-20 group-focus-within:opacity-40 transition duration-500" />
          <div className="relative bg-[#0A0A0A] border border-white/10 rounded-2xl p-2 flex items-center gap-2 shadow-2xl">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe your workflow intent..."
              className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder-slate-500 px-4 py-3 text-lg"
              disabled={isAnalyzing}
            />
            <button
              type="submit"
              disabled={!input.trim() || isAnalyzing}
              className="p-3 bg-white text-black rounded-xl hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isAnalyzing ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <Send className="w-6 h-6" />
              )}
            </button>
          </div>
        </form>

        <AnimatePresence>
          {isAnalyzing && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-8 space-y-4"
            >
              <div className="flex flex-col items-center gap-4 text-center">
                <div className="flex items-center gap-3 text-indigo-400 font-medium">
                  <Sparkles className="w-5 h-5 animate-pulse" />
                  <span>Analyzing Intent...</span>
                </div>
                <div className="w-full max-w-xs h-1 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-600"
                    animate={{ x: ['-100%', '100%'] }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                  />
                </div>
                <div className="text-slate-500 text-sm animate-pulse">
                  Decomposing tasks and creating agent colony...
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

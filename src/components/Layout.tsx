import React from 'react';
import { motion } from 'motion/react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#050505] text-slate-200 font-sans selection:bg-indigo-500/30">
      {/* Background Gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-indigo-500/10 blur-[120px] rounded-full" />
        <div className="absolute top-[20%] -right-[10%] w-[30%] h-[50%] bg-purple-500/10 blur-[120px] rounded-full" />
        <div className="absolute -bottom-[10%] left-[20%] w-[50%] h-[30%] bg-blue-500/10 blur-[120px] rounded-full" />
      </div>

      <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-black/20 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <span className="text-white font-bold text-xl">A</span>
            </div>
            <span className="font-semibold text-lg tracking-tight text-white">AgentOS</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">Documentation</a>
            <a href="#" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">Agents</a>
            <a href="#" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">Settings</a>
          </nav>
          <div className="flex items-center gap-4">
            <button className="px-4 py-1.5 text-sm font-medium text-slate-300 hover:text-white transition-colors">
              Login
            </button>
            <button className="px-4 py-1.5 bg-white text-black rounded-full text-sm font-semibold hover:bg-slate-200 transition-colors">
              Get Started
            </button>
          </div>
        </div>
      </header>

      <main className="relative pt-16">
        {children}
      </main>
    </div>
  );
};

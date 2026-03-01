import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Shield, Zap, Database, RefreshCw, Target, Info, History } from 'lucide-react';
import { Agent } from '../types';

interface AgentDNAPanelProps {
  agent: Agent | null;
  onClose: () => void;
}

export const AgentDNAPanel: React.FC<AgentDNAPanelProps> = ({ agent, onClose }) => {
  if (!agent) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed top-0 right-0 h-full w-96 bg-[#0A0A0A] border-l border-white/10 z-[60] shadow-2xl flex flex-col"
      >
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-400">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-white">Agent DNA</h3>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest">Configuration & Logic</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg text-slate-400 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-none">
          {/* Core Identity */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Identity</span>
              <span className="text-[10px] px-2 py-0.5 bg-indigo-500/20 text-indigo-400 rounded border border-indigo-500/30">v{agent.version}</span>
            </div>
            <div className="space-y-2">
              <h4 className="text-lg font-bold text-white">{agent.name}</h4>
              <p className="text-sm text-slate-400 leading-relaxed">{agent.purpose}</p>
            </div>
          </section>

          {/* Explainability */}
          <section className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-2">
            <div className="flex items-center gap-2 text-indigo-400">
              <Info className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Explainability</span>
            </div>
            <p className="text-xs text-slate-300 italic leading-relaxed">
              "{agent.explainability}"
            </p>
          </section>

          {/* Technical Specs */}
          <section className="space-y-4">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Technical Specs</span>
            <div className="grid grid-cols-1 gap-3">
              <SpecItem icon={<Target className="w-4 h-4" />} label="Objective" value={agent.objective} />
              <SpecItem icon={<Shield className="w-4 h-4" />} label="Risk Score" value={agent.riskLevel} highlight={agent.riskLevel === 'High'} />
              <SpecItem icon={<Database className="w-4 h-4" />} label="Memory Access" value={agent.memoryAccess} />
              <SpecItem icon={<RefreshCw className="w-4 h-4" />} label="Retry Strategy" value={agent.retryStrategy} />
            </div>
          </section>

          {/* Tools */}
          <section className="space-y-4">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Assigned Tools</span>
            <div className="flex flex-wrap gap-2">
              {agent.tools.map(tool => (
                <span key={tool} className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs text-slate-300">
                  {tool}
                </span>
              ))}
            </div>
          </section>

          {/* Evolution Indicator */}
          <section className="p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/20 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-400">
                <History className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Evolution</span>
              </div>
              <span className="text-[10px] text-emerald-500 font-bold">OPTIMIZED</span>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-slate-500 uppercase">Last Optimization</div>
              <div className="text-xs text-slate-200">{agent.lastOptimization}</div>
            </div>
          </section>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

const SpecItem = ({ icon, label, value, highlight }: { icon: React.ReactNode; label: string; value: string; highlight?: boolean }) => (
  <div className="flex items-start gap-3 p-3 bg-white/5 rounded-xl border border-white/5">
    <div className={`mt-0.5 ${highlight ? 'text-rose-500' : 'text-slate-500'}`}>{icon}</div>
    <div className="space-y-1">
      <div className="text-[10px] text-slate-500 uppercase tracking-wider">{label}</div>
      <div className={`text-xs font-medium ${highlight ? 'text-rose-400' : 'text-slate-200'}`}>{value}</div>
    </div>
  </div>
);

import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, TrendingUp, Zap, Target } from 'lucide-react';

interface ReflectionPanelProps {
  efficiency: number;
  accuracy: number;
  confidence: number;
}

export const ReflectionPanel: React.FC<ReflectionPanelProps> = ({ efficiency, accuracy, confidence }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#0A0A0A] border border-white/10 rounded-2xl p-8 shadow-2xl relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 p-8 opacity-5">
        <TrendingUp className="w-32 h-32" />
      </div>

      <div className="flex items-center gap-3 mb-8">
        <CheckCircle2 className="w-6 h-6 text-emerald-500" />
        <h2 className="text-2xl font-bold text-white">Execution Complete</h2>
      </div>

      <div className="grid md:grid-cols-2 gap-12">
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Reflection Summary</h3>
            <ul className="space-y-3">
              {[
                'Successfully identified recruiter intent from incoming stream',
                'Cross-referenced company data with internal knowledge base',
                'Optimized response tone based on historical success rates',
                'Auto-resolved calendar conflicts for proposed slot'
              ].map((item, i) => (
                <li key={i} className="flex gap-3 text-sm text-slate-300">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
            <div className="text-xs font-bold text-indigo-400 uppercase mb-1">Optimization Applied</div>
            <div className="text-sm text-slate-300 italic">
              "Future runs will prioritize LinkedIn data for deeper company insights."
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <StatBar label="Efficiency" value={efficiency} icon={<Zap className="w-4 h-4" />} color="bg-blue-500" />
          <StatBar label="Accuracy" value={accuracy} icon={<Target className="w-4 h-4" />} color="bg-purple-500" />
          <StatBar label="Confidence" value={confidence} icon={<TrendingUp className="w-4 h-4" />} color="bg-emerald-500" />
        </div>
      </div>
    </motion.div>
  );
};

const StatBar = ({ label, value, icon, color }: { label: string; value: number; icon: React.ReactNode; color: string }) => (
  <div className="space-y-2">
    <div className="flex items-center justify-between text-sm">
      <div className="flex items-center gap-2 text-slate-400">
        {icon}
        <span>{label}</span>
      </div>
      <span className="font-bold text-white">{value}%</span>
    </div>
    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 1, ease: 'easeOut' }}
        className={`h-full ${color}`}
      />
    </div>
  </div>
);

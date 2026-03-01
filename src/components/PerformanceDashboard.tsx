import React from 'react';
import { motion } from 'motion/react';
import { Clock, CheckCircle2, RefreshCw, Zap, Activity } from 'lucide-react';

interface PerformanceDashboardProps {
  executionTime: number;
  successRate: number;
  retryCount: number;
  efficiency: number;
}

export const PerformanceDashboard: React.FC<PerformanceDashboardProps> = ({ executionTime, successRate, retryCount, efficiency }) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <MetricCard 
        label="Execution Time" 
        value={`${executionTime}ms`} 
        icon={<Clock className="w-4 h-4" />} 
        progress={Math.min(100, (executionTime / 5000) * 100)}
        color="bg-blue-500"
      />
      <MetricCard 
        label="Success Rate" 
        value={`${successRate}%`} 
        icon={<CheckCircle2 className="w-4 h-4" />} 
        progress={successRate}
        color="bg-emerald-500"
      />
      <MetricCard 
        label="Retry Count" 
        value={retryCount.toString()} 
        icon={<RefreshCw className="w-4 h-4" />} 
        progress={Math.min(100, (retryCount / 5) * 100)}
        color="bg-amber-500"
      />
      <MetricCard 
        label="Efficiency Score" 
        value={`${efficiency}%`} 
        icon={<Zap className="w-4 h-4" />} 
        progress={efficiency}
        color="bg-indigo-500"
      />
    </div>
  );
};

const MetricCard = ({ label, value, icon, progress, color }: { label: string; value: string; icon: React.ReactNode; progress: number; color: string }) => (
  <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-slate-500">
        {icon}
        <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
      </div>
      <Activity className="w-3 h-3 text-white/10" />
    </div>
    <div className="text-2xl font-bold text-white">{value}</div>
    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
        className={`h-full ${color}`}
      />
    </div>
  </div>
);

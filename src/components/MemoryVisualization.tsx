import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Database, User, Cpu, Layers } from 'lucide-react';
import { MemoryState } from '../types';

interface MemoryVisualizationProps {
  memory: MemoryState;
}

export const MemoryVisualization: React.FC<MemoryVisualizationProps> = ({ memory }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <MemoryCard 
        title="Session Memory" 
        icon={<Layers className="w-4 h-4" />} 
        data={memory.session} 
        color="text-blue-400"
        borderColor="border-blue-500/20"
      />
      <MemoryCard 
        title="User Memory" 
        icon={<User className="w-4 h-4" />} 
        data={memory.user} 
        color="text-purple-400"
        borderColor="border-purple-500/20"
      />
      <MemoryCard 
        title="Agent Memory" 
        icon={<Cpu className="w-4 h-4" />} 
        data={memory.agent} 
        color="text-indigo-400"
        borderColor="border-indigo-500/20"
      />
    </div>
  );
};

const MemoryCard = ({ title, icon, data, color, borderColor }: { title: string; icon: React.ReactNode; data: any; color: string; borderColor: string }) => (
  <div className={`bg-[#0A0A0A] border ${borderColor} rounded-2xl p-6 flex flex-col h-64 shadow-xl overflow-hidden relative`}>
    <div className="flex items-center gap-3 mb-4">
      <div className={`${color} bg-white/5 p-2 rounded-lg`}>
        {icon}
      </div>
      <h3 className="text-sm font-bold text-white uppercase tracking-widest">{title}</h3>
    </div>
    
    <div className="flex-1 overflow-y-auto font-mono text-[10px] scrollbar-none">
      <AnimatePresence mode="popLayout">
        <motion.pre
          key={JSON.stringify(data)}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 10 }}
          className="text-slate-400 leading-relaxed"
        >
          {JSON.stringify(data, null, 2)}
        </motion.pre>
      </AnimatePresence>
    </div>

    <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-[#0A0A0A] to-transparent pointer-events-none" />
  </div>
);

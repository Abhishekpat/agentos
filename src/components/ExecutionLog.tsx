import React, { useEffect, useRef } from 'react';
import { Terminal } from 'lucide-react';
import { ExecutionLog } from '../types';

interface ExecutionLogPanelProps {
  logs: ExecutionLog[];
}

export const ExecutionLogPanel: React.FC<ExecutionLogPanelProps> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="bg-[#0A0A0A] border border-white/10 rounded-xl overflow-hidden flex flex-col h-full shadow-2xl">
      <div className="bg-white/5 px-4 py-2 border-b border-white/10 flex items-center gap-2">
        <Terminal className="w-4 h-4 text-slate-400" />
        <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">System Execution Log</span>
      </div>
      <div 
        ref={scrollRef}
        className="p-4 font-mono text-sm space-y-1 overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-white/10"
      >
        {logs.length === 0 && (
          <div className="text-slate-600 italic">Waiting for execution...</div>
        )}
        {logs.map((log, i) => (
          <div key={i} className="flex gap-3">
            <span className="text-slate-600 shrink-0">[{log.timestamp}]</span>
            <span className={`
              ${log.type === 'success' ? 'text-emerald-400' : 
                log.type === 'warning' ? 'text-amber-400' : 
                log.type === 'error' ? 'text-rose-400' : 
                'text-slate-300'}
            `}>
              {log.message}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

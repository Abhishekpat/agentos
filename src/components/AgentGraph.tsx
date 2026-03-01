import React from 'react';
import { ReactFlow, Background, Controls, Edge, Node, Position } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Agent } from '../types';

interface AgentGraphProps {
  agents: Agent[];
  activeAgentIds?: string[]; // Support multiple active agents
  onNodeClick?: (agent: Agent) => void;
}

const AgentNode = ({ data }: { data: { agent: Agent; isActive: boolean; onClick?: (agent: Agent) => void } }) => {
  const { agent, isActive, onClick } = data;
  const isHighRisk = agent.riskLevel === 'High';
  
  return (
    <div 
      onClick={() => onClick?.(agent)}
      className={`
        px-4 py-3 rounded-xl border transition-all duration-500 w-48 cursor-pointer
        ${isActive 
          ? isHighRisk 
            ? 'bg-rose-500/20 border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.4)]' 
            : 'bg-indigo-500/20 border-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.3)]' 
          : agent.status === 'completed'
            ? 'bg-emerald-500/10 border-emerald-500/50'
            : isHighRisk
              ? 'bg-rose-500/5 border-rose-500/20'
              : 'bg-black/40 border-white/10 backdrop-blur-md'
        }
        hover:border-white/30
      `}
    >
      <div className="flex items-center gap-2 mb-1">
        <div className={`w-2 h-2 rounded-full ${isActive ? isHighRisk ? 'bg-rose-400 animate-ping' : 'bg-indigo-400 animate-ping' : agent.status === 'completed' ? 'bg-emerald-400' : isHighRisk ? 'bg-rose-600' : 'bg-slate-600'}`} />
        <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">{agent.type}</span>
      </div>
      <div className="text-sm font-semibold text-white truncate">{agent.name}</div>
      <div className="text-[10px] text-slate-500 mt-1 line-clamp-1">{agent.purpose}</div>
      {isHighRisk && (
        <div className="mt-2 text-[8px] font-bold text-rose-500 uppercase tracking-widest flex items-center gap-1">
          <div className="w-1 h-1 rounded-full bg-rose-500" />
          High Risk Action
        </div>
      )}
    </div>
  );
};

const nodeTypes = {
  agent: AgentNode,
};

export const AgentGraph: React.FC<AgentGraphProps> = ({ agents, activeAgentIds = [], onNodeClick }) => {
  const nodes: Node[] = agents.map((agent, index) => ({
    id: agent.id,
    type: 'agent',
    position: { x: index * 250, y: 100 },
    data: { 
      agent, 
      isActive: activeAgentIds.includes(agent.id),
      onClick: onNodeClick
    },
  }));

  const edges: Edge[] = agents.slice(0, -1).map((agent, index) => ({
    id: `e-${agent.id}-${agents[index + 1].id}`,
    source: agent.id,
    target: agents[index + 1].id,
    animated: activeAgentIds.includes(agent.id) || (agents[index].status === 'completed' && agents[index+1].status === 'idle'),
    style: { stroke: agents[index].status === 'completed' ? '#10b981' : '#6366f1', strokeWidth: 2 },
  }));

  return (
    <div className="w-full h-[400px] border border-white/5 rounded-2xl overflow-hidden bg-black/20 backdrop-blur-sm">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#1e293b" gap={20} />
        <Controls />
      </ReactFlow>
    </div>
  );
};

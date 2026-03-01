import React, { useState, useEffect, useRef } from 'react';
import { Layout } from './components/Layout';
import { ChatInterface } from './components/ChatInterface';
import { AgentGraph } from './components/AgentGraph';
import { ExecutionLogPanel } from './components/ExecutionLog';
import { ApprovalModal } from './components/ApprovalModal';
import { ReflectionPanel } from './components/ReflectionPanel';
import { AgentDNAPanel } from './components/AgentDNAPanel';
import { MemoryVisualization } from './components/MemoryVisualization';
import { PerformanceDashboard } from './components/PerformanceDashboard';
import { decomposeIntent } from './utils/agentDecomposer';
import { Agent, ExecutionLog, MemoryState } from './types';
import { formatTimestamp } from './utils/helpers';
import { motion, AnimatePresence } from 'motion/react';
import { Play, RotateCcw, BrainCircuit, Sparkles, ArrowRight, Database, Activity, LayoutDashboard } from 'lucide-react';

export default function App() {
  const [step, setStep] = useState<'landing' | 'chat' | 'orchestration' | 'execution' | 'reflection'>('landing');
  const [activeTab, setActiveTab] = useState<'graph' | 'memory' | 'performance'>('graph');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [logs, setLogs] = useState<ExecutionLog[]>([]);
  const [activeAgentIds, setActiveAgentIds] = useState<string[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [showApproval, setShowApproval] = useState(false);
  const [isAutoMode, setIsAutoMode] = useState(false);
  const [showAutoSuggestion, setShowAutoSuggestion] = useState(false);
  const approvalResolver = useRef<(() => void) | null>(null);
  const [memory, setMemory] = useState<MemoryState>({
    session: { status: 'initialized', startTime: new Date().toISOString() },
    user: { preferences: { mode: 'autonomous' }, history: [] },
    agent: {}
  });

  const handleIntentSubmit = async (text: string) => {
    setIsAnalyzing(true);
    // Simulate thinking
    await new Promise(r => setTimeout(r, 2500));
    const decomposedAgents = decomposeIntent(text);
    setAgents(decomposedAgents);
    setIsAnalyzing(false);
    setStep('orchestration');
    
    // Update memory
    setMemory(prev => ({
      ...prev,
      session: { ...prev.session, intent: text, agentCount: decomposedAgents.length }
    }));
  };

  const runExecution = async () => {
    setStep('execution');
    setLogs([]);
    
    // Group agents for parallel execution (simplified logic: email and research can run together)
    const groups: string[][] = [];
    const independentAgents = agents.filter(a => a.type === 'email' || a.type === 'research' || a.type === 'job_reader').map(a => a.id);
    if (independentAgents.length > 0) groups.push(independentAgents);
    
    agents.forEach(a => {
      if (!independentAgents.includes(a.id)) {
        groups.push([a.id]);
      }
    });

    for (const group of groups) {
      setActiveAgentIds(group);
      
      // Update agent status
      setAgents(prev => prev.map(a => group.includes(a.id) ? { ...a, status: 'running' } : a));
      
      // Add logs for each agent in group
      group.forEach(id => {
        const agent = agents.find(a => a.id === id);
        if (agent) {
          addLog(`${agent.name} initialized.`, 'info', id);
          
          if (agent.type === 'job_reader') addLog('Parsing job description from link...', 'info', id);
          if (agent.type === 'resume_editor') addLog('Connecting to Overleaf and updating LaTeX source...', 'info', id);
          if (agent.type === 'form_filler') addLog('Mapping data to application fields...', 'info', id);
          if (agent.type === 'submitter') addLog('Preparing final transaction for submission...', 'info', id);
          
          // Update memory
          setMemory(prev => ({
            ...prev,
            agent: { ...prev.agent, [agent.type]: { status: 'active', task: agent.objective } }
          }));
        }
      });

      await new Promise(r => setTimeout(r, 1500));

      // Check for approval in group
      const needsApproval = group.some(id => {
        const agent = agents.find(a => a.id === id);
        return agent?.executionMode === 'Approval Required' && !isAutoMode;
      });

      if (needsApproval) {
        setShowApproval(true);
        addLog('Waiting for human approval...', 'warning');
        await new Promise<void>(resolve => {
          approvalResolver.current = resolve;
        });
        setShowApproval(false);
      }

      // Complete group
      group.forEach(id => completeAgent(id));
    }
    
    finishExecution();
  };

  const completeAgent = (id: string) => {
    setAgents(prev => prev.map(a => a.id === id ? { ...a, status: 'completed' } : a));
    const agent = agents.find(a => a.id === id);
    addLog(`Task completed by ${agent?.name}.`, 'success', id);
    
    // Update memory with result
    if (agent) {
      setMemory(prev => ({
        ...prev,
        agent: { ...prev.agent, [agent.type]: { status: 'completed', result: 'Success' } },
        session: { ...prev.session, lastCompleted: agent.type }
      }));
    }
  };

  const handleApprove = async () => {
    if (approvalResolver.current) {
      approvalResolver.current();
      approvalResolver.current = null;
    }
  };

  const finishExecution = async () => {
    setActiveAgentIds([]);
    addLog('All tasks executed successfully.', 'success');
    
    // Evolution logic: Upgrade agent versions
    setAgents(prev => prev.map(a => ({
      ...a,
      version: (parseFloat(a.version) + 0.1).toFixed(1),
      lastOptimization: 'Post-execution feedback loop applied'
    })));

    await new Promise(r => setTimeout(r, 1000));
    setStep('reflection');
    
    // Save to backend
    try {
      await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agents, logs, memory })
      });
    } catch (e) {
      console.error('Failed to save session', e);
    }

    setTimeout(() => setShowAutoSuggestion(true), 3000);
  };

  const addLog = (message: string, type: ExecutionLog['type'], agentId?: string) => {
    setLogs(prev => [...prev, { timestamp: formatTimestamp(), message, type, agentId }]);
  };

  const reset = () => {
    setStep('chat');
    setAgents([]);
    setLogs([]);
    setActiveAgentIds([]);
    setShowApproval(false);
  };

  return (
    <Layout>
      <AnimatePresence mode="wait">
        {step === 'landing' && (
          <motion.div
            key="landing"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-4xl mx-auto px-6 pt-32 text-center"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium mb-8"
            >
              <Sparkles className="w-4 h-4" />
              <span>The Future of Autonomous Work</span>
            </motion.div>
            <h1 className="text-6xl md:text-8xl font-bold text-white tracking-tight mb-8">
              Turn Intent into <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-blue-400">
                Autonomous Execution
              </span>
            </h1>
            <p className="text-xl text-slate-400 mb-12 max-w-2xl mx-auto leading-relaxed">
              AgentOS is the world's first conversational operating system. 
              Decompose complex goals into specialized agent colonies that work for you.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <button
                onClick={() => setStep('chat')}
                className="group px-8 py-4 bg-white text-black rounded-full font-bold text-lg hover:bg-slate-200 transition-all flex items-center gap-2"
              >
                Create Your First Agent
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="px-8 py-4 bg-white/5 text-white border border-white/10 rounded-full font-bold text-lg hover:bg-white/10 transition-all">
                Watch Demo
              </button>
            </div>
          </motion.div>
        )}

        {step === 'chat' && (
          <motion.div
            key="chat"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="max-w-4xl mx-auto pt-40"
          >
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-white mb-4">What should we build today?</h2>
              <p className="text-slate-400">Describe a workflow, and AgentOS will orchestrate the rest.</p>
            </div>
            <ChatInterface onSubmit={handleIntentSubmit} isAnalyzing={isAnalyzing} />
            
            <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-4 px-6">
              {[
                "Whenever I get a recruiter email, research them and draft a reply.",
                "When I give a job apply link, read the JD, update my resume on Overleaf, fill the form and ask for approval before submitting.",
                "Monitor my mentions on Twitter and summarize sentiment daily.",
                "Sync my Notion tasks with Google Calendar and resolve conflicts."
              ].map((suggestion, i) => (
                <button
                  key={i}
                  onClick={() => handleIntentSubmit(suggestion)}
                  className="p-4 bg-white/5 border border-white/5 rounded-2xl text-left text-sm text-slate-400 hover:bg-white/10 hover:border-white/20 transition-all"
                >
                  "{suggestion}"
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {(step === 'orchestration' || step === 'execution' || step === 'reflection') && (
          <motion.div
            key="workspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-7xl mx-auto px-6 pb-20"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <button 
                  onClick={reset}
                  className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-colors"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>
                <div>
                  <h2 className="text-2xl font-bold text-white">Agent Colony Orchestration</h2>
                  <p className="text-sm text-slate-400">System has identified {agents.length} specialized agents for this intent.</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="flex bg-white/5 p-1 rounded-xl border border-white/5">
                  <TabButton active={activeTab === 'graph'} onClick={() => setActiveTab('graph')} icon={<Activity className="w-4 h-4" />} label="Workflow" />
                  <TabButton active={activeTab === 'memory'} onClick={() => setActiveTab('memory')} icon={<Database className="w-4 h-4" />} label="Memory" />
                  <TabButton active={activeTab === 'performance'} onClick={() => setActiveTab('performance')} icon={<LayoutDashboard className="w-4 h-4" />} label="Metrics" />
                </div>

                {step === 'orchestration' && (
                  <button
                    onClick={runExecution}
                    className="px-6 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-500/20 transition-all"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Run Agent
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <AnimatePresence mode="wait">
                  {activeTab === 'graph' && (
                    <motion.div
                      key="graph"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="space-y-8"
                    >
                      <AgentGraph 
                        agents={agents} 
                        activeAgentIds={activeAgentIds} 
                        onNodeClick={setSelectedAgent}
                      />
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {agents.map((agent) => (
                          <div 
                            key={agent.id}
                            onClick={() => setSelectedAgent(agent)}
                            className={`p-5 rounded-2xl border transition-all duration-500 cursor-pointer ${activeAgentIds.includes(agent.id) ? 'bg-indigo-500/10 border-indigo-500/50' : 'bg-white/5 border-white/10'} hover:border-white/30`}
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${agent.status === 'completed' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-indigo-500/20 text-indigo-400'}`}>
                                  <BrainCircuit className="w-6 h-6" />
                                </div>
                                <div>
                                  <div className="font-bold text-white">{agent.name}</div>
                                  <div className="text-[10px] uppercase tracking-widest font-bold text-slate-500">{agent.type}</div>
                                </div>
                              </div>
                              <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${agent.riskLevel === 'High' ? 'bg-rose-500/20 text-rose-500' : agent.riskLevel === 'Medium' ? 'bg-amber-500/20 text-amber-500' : 'bg-blue-500/20 text-blue-500'}`}>
                                {agent.riskLevel} Risk
                              </div>
                            </div>
                            <p className="text-xs text-slate-400 mb-4 leading-relaxed">{agent.purpose}</p>
                            <div className="flex items-center justify-between">
                              <div className="flex flex-wrap gap-2">
                                {agent.tools.slice(0, 2).map(tool => (
                                  <span key={tool} className="px-2 py-1 bg-white/5 rounded text-[10px] text-slate-500 border border-white/5">{tool}</span>
                                ))}
                                {agent.tools.length > 2 && <span className="text-[10px] text-slate-600">+{agent.tools.length - 2}</span>}
                              </div>
                              <span className="text-[10px] text-slate-600 font-mono">v{agent.version}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'memory' && (
                    <motion.div
                      key="memory"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                    >
                      <MemoryVisualization memory={memory} />
                    </motion.div>
                  )}

                  {activeTab === 'performance' && (
                    <motion.div
                      key="performance"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                    >
                      <PerformanceDashboard 
                        executionTime={step === 'reflection' ? 3420 : 0} 
                        successRate={step === 'reflection' ? 98 : 0} 
                        retryCount={step === 'reflection' ? 1 : 0} 
                        efficiency={step === 'reflection' ? 94 : 0} 
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                {step === 'reflection' && activeTab === 'graph' && (
                  <ReflectionPanel efficiency={94} accuracy={98} confidence={93} />
                )}
              </div>

              <div className="space-y-8">
                <div className="h-[600px]">
                  <ExecutionLogPanel logs={logs} />
                </div>
                
                <div className="p-6 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-white/10 rounded-2xl">
                  <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                    System Insights
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Parallelization</span>
                      <span className="text-emerald-400 font-bold">Active</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Memory Context</span>
                      <span className="text-indigo-400 font-bold">Active</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Risk Layer</span>
                      <span className="text-rose-400 font-bold">Monitoring</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AgentDNAPanel agent={selectedAgent} onClose={() => setSelectedAgent(null)} />

      <ApprovalModal 
        isOpen={showApproval} 
        onApprove={handleApprove} 
        onCancel={() => {
          if (approvalResolver.current) {
            approvalResolver.current();
            approvalResolver.current = null;
          }
          setShowApproval(false);
          addLog('Action cancelled by user.', 'error');
        }} 
      />

      <AnimatePresence>
        {showAutoSuggestion && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-8 right-8 z-50 w-80 bg-[#1A1A1A] border border-indigo-500/30 rounded-2xl p-6 shadow-2xl"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <h4 className="font-bold text-white">Predictive Suggestion</h4>
            </div>
            <p className="text-sm text-slate-400 mb-6">
              You frequently create recruiter-response workflows. Would you like to enable automatic execution next time?
            </p>
            <div className="flex flex-col gap-2">
              <button 
                onClick={() => {
                  setIsAutoMode(true);
                  setShowAutoSuggestion(false);
                }}
                className="w-full py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg text-sm font-bold transition-all"
              >
                Enable Auto Mode
              </button>
              <button 
                onClick={() => setShowAutoSuggestion(false)}
                className="w-full py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-bold transition-all"
              >
                Keep Manual Approval
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  );
}

const TabButton = ({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${active ? 'bg-white/10 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
  >
    {icon}
    {label}
  </button>
);

export type AgentType = 'email' | 'research' | 'draft' | 'calendar' | 'knowledge' | 'approval' | 'job_reader' | 'resume_editor' | 'form_filler' | 'submitter';

export interface Agent {
  id: string;
  type: AgentType;
  name: string;
  purpose: string;
  tools: string[];
  riskLevel: 'Low' | 'Medium' | 'High';
  executionMode: 'Auto' | 'Approval Required';
  status: 'idle' | 'running' | 'completed' | 'failed';
  // New fields
  objective: string;
  memoryAccess: 'Session' | 'User' | 'Agent';
  retryStrategy: string;
  lastOptimization: string;
  explainability: string;
  version: string;
}

export interface ExecutionLog {
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  agentId?: string; // Link log to agent
}

export interface MemoryState {
  session: Record<string, any>;
  user: Record<string, any>;
  agent: Record<string, any>;
}

export type NodeType = 'input' | 'agent' | 'condition' | 'tool' | 'output';

export interface RFNodeData {
  label?: string;
  
  // agent
  agentName?: string;
  agentId?: string;
  
  // condition
  conditionExpr?: string;
  
  // tool
  toolName?: string;
  apiEndpoint?: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  
  // input
  sourceType?: string;
  inputSchema?: string;
  
  // output
  sinkType?: string;
  outputSchema?: string;
}

export interface RFEdgeData {
  branch?: 'branch1' | 'branch2';
  condition?: string;
  label?: string;
}

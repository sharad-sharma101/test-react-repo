export type NodeType = 'input' | 'agent' | 'condition' | 'tool' | 'output';

export type NodeIcon =
  | 'play'
  | 'bot'
  | 'gitfork'
  | 'wrench'
  | 'logout'
  | 'zap'
  | 'database'
  | 'globe'
  | 'mail'
  | 'settings'
  | 'cpu'
  | 'shield';

export type NodeShape = 'rectangle' | 'rounded' | 'pill' | 'diamond';

export type EdgePathType = 'bezier' | 'straight' | 'step' | 'smoothstep';

export type EdgeArrowStyle = 'none' | 'arrow' | 'arrowclosed';

export type EdgeArrowDirection = 'forward' | 'backward' | 'both';

export type EdgeKind = 'default' | 'success' | 'error' | 'warning' | 'data' | 'control';

export interface PortConfig {
  showTarget?: boolean;
  showSource?: boolean;
  targetLabel?: string;
  sourceLabel?: string;
  branch1Label?: string;
  branch2Label?: string;
}

export interface RFNodeData {
  label?: string;
  description?: string;
  icon?: NodeIcon;
  accentColor?: string;
  shape?: NodeShape;
  portConfig?: PortConfig;
  retryCount?: number;
  timeoutMs?: number;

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
  pathType?: EdgePathType;
  arrowStyle?: EdgeArrowStyle;
  arrowDirection?: EdgeArrowDirection;
  edgeKind?: EdgeKind;
  animated?: boolean;
}

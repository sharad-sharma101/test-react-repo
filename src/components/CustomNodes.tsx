import React from 'react';
import { Handle, Position } from 'reactflow';
import {
  Play,
  Bot,
  GitFork,
  Wrench,
  LogOut,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { RFNodeData, NodeShape } from '../types';
import { getNodeIcon } from '../utils/nodeIcons';

interface NodeProps {
  id: string;
  data: RFNodeData;
  selected?: boolean;
}

interface BaseNodeProps {
  data: RFNodeData;
  selected?: boolean;
  typeClass: string;
  typeLabel: string;
  defaultIcon: LucideIcon;
  title: string;
  showTarget?: boolean;
  showSource?: boolean;
  isCondition?: boolean;
  children: React.ReactNode;
}

function nodeStyle(data: RFNodeData): React.CSSProperties | undefined {
  if (!data.accentColor) return undefined;
  return {
    '--node-accent': data.accentColor,
    '--node-accent-bg': `${data.accentColor}26`,
    '--node-accent-glow': `${data.accentColor}40`,
  } as React.CSSProperties;
}

function shapeClass(shape?: NodeShape): string {
  if (!shape || shape === 'rounded') return '';
  return `node-shape-${shape}`;
}

const BaseNode: React.FC<BaseNodeProps> = ({
  data,
  selected,
  typeClass,
  typeLabel,
  defaultIcon,
  title,
  showTarget = true,
  showSource = true,
  isCondition = false,
  children,
}) => {
  const ports = data.portConfig ?? {};
  const showTargetPort = ports.showTarget !== false && showTarget;
  const showSourcePort = ports.showSource !== false && showSource;
  const Icon = getNodeIcon(data.icon) ?? defaultIcon;

  return (
    <div
      className={`custom-node ${typeClass} ${shapeClass(data.shape)} ${selected ? 'selected-node' : ''}`}
      style={nodeStyle(data)}
    >
      {showTargetPort && (
        <Handle type="target" position={Position.Top} id="target" />
      )}
      {ports.targetLabel && showTargetPort && (
        <span className="handle-label handle-label-top">{ports.targetLabel}</span>
      )}

      <div className="custom-node-header">
        <Icon size={18} />
        <div className="custom-node-header-info">
          <span className="custom-node-type">{typeLabel}</span>
          <span className="custom-node-title">{title}</span>
        </div>
      </div>

      {data.description && (
        <p className="custom-node-description">{data.description}</p>
      )}

      <div className="custom-node-body">{children}</div>

      {(data.retryCount !== undefined && data.retryCount > 0) ||
      (data.timeoutMs !== undefined && data.timeoutMs > 0) ? (
        <div className="custom-node-meta">
          {data.retryCount !== undefined && data.retryCount > 0 && (
            <span className="node-meta-badge">Retry: {data.retryCount}</span>
          )}
          {data.timeoutMs !== undefined && data.timeoutMs > 0 && (
            <span className="node-meta-badge">Timeout: {data.timeoutMs}ms</span>
          )}
        </div>
      ) : null}

      {isCondition ? (
        <div className="handle-label-container">
          <div className="handle-branch-wrap handle-branch-left">
            <Handle type="source" position={Position.Bottom} id="branch1" style={{ left: '25%' }} />
            <span className="handle-label">{ports.branch1Label || 'branch1'}</span>
          </div>
          <div className="handle-branch-wrap handle-branch-right">
            <Handle type="source" position={Position.Bottom} id="branch2" style={{ left: '75%' }} />
            <span className="handle-label">{ports.branch2Label || 'branch2'}</span>
          </div>
        </div>
      ) : (
        showSourcePort && (
          <>
            <Handle type="source" position={Position.Bottom} id="source" />
            {ports.sourceLabel && (
              <span className="handle-label handle-label-bottom">{ports.sourceLabel}</span>
            )}
          </>
        )
      )}
    </div>
  );
};

export const InputNode: React.FC<NodeProps> = ({ data, selected }) => (
  <BaseNode
    data={data}
    selected={selected}
    typeClass="input-node"
    typeLabel="Input"
    defaultIcon={Play}
    title={data.label || 'Workflow Input'}
    showTarget={false}
  >
    <div className="custom-node-field">
      <span className="custom-node-field-label">Source Type</span>
      <span className="custom-node-field-value">{data.sourceType || 'manual'}</span>
    </div>
    {data.inputSchema && (
      <div className="custom-node-field">
        <span className="custom-node-field-label">Input Schema</span>
        <span className="custom-node-field-value">{data.inputSchema}</span>
      </div>
    )}
  </BaseNode>
);

export const AgentNode: React.FC<NodeProps> = ({ data, selected }) => (
  <BaseNode
    data={data}
    selected={selected}
    typeClass="agent-node"
    typeLabel="Agent Step"
    defaultIcon={Bot}
    title={data.agentName || data.label || 'Agent'}
  >
    <div className="custom-node-field">
      <span className="custom-node-field-label">Agent ID</span>
      <span className="custom-node-field-value">{data.agentId || 'Not Set'}</span>
    </div>
  </BaseNode>
);

export const ConditionNode: React.FC<NodeProps> = ({ data, selected }) => (
  <BaseNode
    data={data}
    selected={selected}
    typeClass="condition-node"
    typeLabel="Condition"
    defaultIcon={GitFork}
    title={data.label || 'Branch Router'}
    isCondition
    showSource={false}
  >
    <div className="custom-node-field">
      <span className="custom-node-field-label">Expression</span>
      <span className="custom-node-field-value" title={data.conditionExpr}>
        {data.conditionExpr || 'None'}
      </span>
    </div>
  </BaseNode>
);

export const ToolNode: React.FC<NodeProps> = ({ data, selected }) => (
  <BaseNode
    data={data}
    selected={selected}
    typeClass="tool-node"
    typeLabel="Tool Activity"
    defaultIcon={Wrench}
    title={data.toolName || data.label || 'Activity'}
  >
    <div
      className="custom-node-field"
      style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
    >
      <span className="custom-node-field-label">Method</span>
      <span
        className="custom-node-field-value"
        style={{
          padding: '2px 6px',
          background: 'rgba(59, 130, 246, 0.2)',
          color: '#60a5fa',
          fontWeight: 'bold',
        }}
      >
        {data.method || 'GET'}
      </span>
    </div>
    <div className="custom-node-field">
      <span className="custom-node-field-label">API Endpoint</span>
      <span className="custom-node-field-value" title={data.apiEndpoint}>
        {data.apiEndpoint || 'Not Set'}
      </span>
    </div>
  </BaseNode>
);

export const OutputNode: React.FC<NodeProps> = ({ data, selected }) => (
  <BaseNode
    data={data}
    selected={selected}
    typeClass="output-node"
    typeLabel="Output"
    defaultIcon={LogOut}
    title={data.label || 'Workflow Output'}
    showSource={false}
  >
    <div className="custom-node-field">
      <span className="custom-node-field-label">Sink Type</span>
      <span className="custom-node-field-value">{data.sinkType || 'default'}</span>
    </div>
    {data.outputSchema && (
      <div className="custom-node-field">
        <span className="custom-node-field-label">Output Schema</span>
        <span className="custom-node-field-value">{data.outputSchema}</span>
      </div>
    )}
  </BaseNode>
);

export const nodeTypes = {
  input: InputNode,
  agent: AgentNode,
  condition: ConditionNode,
  tool: ToolNode,
  output: OutputNode,
};

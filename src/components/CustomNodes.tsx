import React from 'react';
import { Handle, Position } from 'reactflow';
import { 
  Play, 
  Bot, 
  GitFork, 
  Wrench, 
  LogOut 
} from 'lucide-react';
import type { RFNodeData } from '../types';

interface NodeProps {
  id: string;
  data: RFNodeData;
  selected?: boolean;
}

export const InputNode: React.FC<NodeProps> = ({ data, selected }) => {
  return (
    <div className={`custom-node input-node ${selected ? 'selected-node' : ''}`}>
      <div className="custom-node-header">
        <Play size={18} />
        <div className="custom-node-header-info">
          <span className="custom-node-type">Input</span>
          <span className="custom-node-title">{data.label || 'Workflow Input'}</span>
        </div>
      </div>
      <div className="custom-node-body">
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
      </div>
      <Handle 
        type="source" 
        position={Position.Bottom} 
        id="source"
      />
    </div>
  );
};

export const AgentNode: React.FC<NodeProps> = ({ data, selected }) => {
  return (
    <div className={`custom-node agent-node ${selected ? 'selected-node' : ''}`}>
      <Handle 
        type="target" 
        position={Position.Top} 
        id="target"
      />
      <div className="custom-node-header">
        <Bot size={18} />
        <div className="custom-node-header-info">
          <span className="custom-node-type">Agent Step</span>
          <span className="custom-node-title">{data.agentName || data.label || 'Agent'}</span>
        </div>
      </div>
      <div className="custom-node-body">
        <div className="custom-node-field">
          <span className="custom-node-field-label">Agent ID</span>
          <span className="custom-node-field-value">{data.agentId || 'Not Set'}</span>
        </div>
      </div>
      <Handle 
        type="source" 
        position={Position.Bottom} 
        id="source"
      />
    </div>
  );
};

export const ConditionNode: React.FC<NodeProps> = ({ data, selected }) => {
  return (
    <div className={`custom-node condition-node ${selected ? 'selected-node' : ''}`}>
      <Handle 
        type="target" 
        position={Position.Top} 
        id="target"
      />
      <div className="custom-node-header">
        <GitFork size={18} />
        <div className="custom-node-header-info">
          <span className="custom-node-type">Condition</span>
          <span className="custom-node-title">{data.label || 'Branch Router'}</span>
        </div>
      </div>
      <div className="custom-node-body">
        <div className="custom-node-field">
          <span className="custom-node-field-label">Expression</span>
          <span className="custom-node-field-value" title={data.conditionExpr}>
            {data.conditionExpr || 'None'}
          </span>
        </div>
      </div>
      
      {/* Two explicit handles on the bottom for branch1 and branch2 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px', position: 'relative' }}>
        <div style={{ position: 'relative', left: '10px' }}>
          <Handle 
            type="source" 
            position={Position.Bottom} 
            id="branch1"
            style={{ left: '0%' }}
          />
          <span className="handle-label" style={{ fontSize: '10px', color: '#94a3b8', position: 'absolute', top: '10px', left: '-20px' }}>
            branch1
          </span>
        </div>
        <div style={{ position: 'relative', right: '10px' }}>
          <Handle 
            type="source" 
            position={Position.Bottom} 
            id="branch2"
            style={{ left: '100%' }}
          />
          <span className="handle-label" style={{ fontSize: '10px', color: '#94a3b8', position: 'absolute', top: '10px', right: '-20px' }}>
            branch2
          </span>
        </div>
      </div>
    </div>
  );
};

export const ToolNode: React.FC<NodeProps> = ({ data, selected }) => {
  return (
    <div className={`custom-node tool-node ${selected ? 'selected-node' : ''}`}>
      <Handle 
        type="target" 
        position={Position.Top} 
        id="target"
      />
      <div className="custom-node-header">
        <Wrench size={18} />
        <div className="custom-node-header-info">
          <span className="custom-node-type">Tool Activity</span>
          <span className="custom-node-title">{data.toolName || data.label || 'Activity'}</span>
        </div>
      </div>
      <div className="custom-node-body">
        <div className="custom-node-field" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="custom-node-field-label">Method</span>
          <span className="custom-node-field-value" style={{ padding: '2px 6px', background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', fontWeight: 'bold' }}>
            {data.method || 'GET'}
          </span>
        </div>
        <div className="custom-node-field">
          <span className="custom-node-field-label">API Endpoint</span>
          <span className="custom-node-field-value" title={data.apiEndpoint}>
            {data.apiEndpoint || 'Not Set'}
          </span>
        </div>
      </div>
      <Handle 
        type="source" 
        position={Position.Bottom} 
        id="source"
      />
    </div>
  );
};

export const OutputNode: React.FC<NodeProps> = ({ data, selected }) => {
  return (
    <div className={`custom-node output-node ${selected ? 'selected-node' : ''}`}>
      <Handle 
        type="target" 
        position={Position.Top} 
        id="target"
      />
      <div className="custom-node-header">
        <LogOut size={18} />
        <div className="custom-node-header-info">
          <span className="custom-node-type">Output</span>
          <span className="custom-node-title">{data.label || 'Workflow Output'}</span>
        </div>
      </div>
      <div className="custom-node-body">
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
      </div>
    </div>
  );
};

export const nodeTypes = {
  input: InputNode,
  agent: AgentNode,
  condition: ConditionNode,
  tool: ToolNode,
  output: OutputNode,
};

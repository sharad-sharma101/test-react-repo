import React from 'react';
import type { Node, Edge } from 'reactflow';
import { MousePointerClick, Settings } from 'lucide-react';
import type { RFNodeData, RFEdgeData } from '../types';

interface InspectorProps {
  selectedNode: Node<RFNodeData> | null;
  selectedEdge: Edge<RFEdgeData> | null;
  onUpdateNode: (nodeId: string, updatedData: Partial<RFNodeData>) => void;
  onUpdateEdge: (edgeId: string, updatedData: Partial<RFEdgeData>) => void;
}

export const Inspector: React.FC<InspectorProps> = ({
  selectedNode,
  selectedEdge,
  onUpdateNode,
  onUpdateEdge,
}) => {
  if (selectedNode) {
    const { id, type, data } = selectedNode;

    const handleNodeChange = (key: keyof RFNodeData, value: string) => {
      onUpdateNode(id, { [key]: value });
    };

    return (
      <aside className="inspector">
        <div className="inspector-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Settings size={18} style={{ color: 'var(--accent)' }} />
            <h3 className="inspector-title">Node Inspector</h3>
          </div>
          <span className="inspector-subtitle">ID: {id}</span>
        </div>

        <div className="inspector-form">
          <div className="form-group">
            <label>Display Label</label>
            <input
              type="text"
              className="form-input"
              value={data.label || ''}
              onChange={(e) => handleNodeChange('label', e.target.value)}
              placeholder="e.g. My Node"
            />
          </div>

          {type === 'input' && (
            <>
              <div className="form-group">
                <label>Source Type</label>
                <input
                  type="text"
                  className="form-input"
                  value={data.sourceType || ''}
                  onChange={(e) => handleNodeChange('sourceType', e.target.value)}
                  placeholder="e.g. manual, http, event"
                />
              </div>
              <div className="form-group">
                <label>Input Schema</label>
                <input
                  type="text"
                  className="form-input"
                  value={data.inputSchema || ''}
                  onChange={(e) => handleNodeChange('inputSchema', e.target.value)}
                  placeholder="e.g. UserQuerySchema"
                />
              </div>
            </>
          )}

          {type === 'agent' && (
            <>
              <div className="form-group">
                <label>Agent Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={data.agentName || ''}
                  onChange={(e) => {
                    handleNodeChange('agentName', e.target.value);
                    // Keep label in sync if it is empty or matches name
                    if (!data.label || data.label === data.agentName) {
                      handleNodeChange('label', e.target.value);
                    }
                  }}
                  placeholder="e.g. TriageAgent"
                />
              </div>
              <div className="form-group">
                <label>Agent ID</label>
                <input
                  type="text"
                  className="form-input"
                  value={data.agentId || ''}
                  onChange={(e) => handleNodeChange('agentId', e.target.value)}
                  placeholder="e.g. agent-100"
                />
              </div>
            </>
          )}

          {type === 'condition' && (
            <>
              <div className="form-group">
                <label>Routing Expression</label>
                <textarea
                  className="form-textarea"
                  value={data.conditionExpr || ''}
                  onChange={(e) => handleNodeChange('conditionExpr', e.target.value)}
                  placeholder="e.g. result.intent === 'billing'"
                />
              </div>
            </>
          )}

          {type === 'tool' && (
            <>
              <div className="form-group">
                <label>Tool Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={data.toolName || ''}
                  onChange={(e) => {
                    handleNodeChange('toolName', e.target.value);
                    if (!data.label || data.label === data.toolName) {
                      handleNodeChange('label', e.target.value);
                    }
                  }}
                  placeholder="e.g. DatabaseLookup"
                />
              </div>
              <div className="form-group">
                <label>API Endpoint</label>
                <input
                  type="text"
                  className="form-input"
                  value={data.apiEndpoint || ''}
                  onChange={(e) => handleNodeChange('apiEndpoint', e.target.value)}
                  placeholder="e.g. /api/user/{id}"
                />
              </div>
              <div className="form-group">
                <label>HTTP Method</label>
                <select
                  className="form-select"
                  value={data.method || 'GET'}
                  onChange={(e) => handleNodeChange('method', e.target.value)}
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="DELETE">DELETE</option>
                </select>
              </div>
            </>
          )}

          {type === 'output' && (
            <>
              <div className="form-group">
                <label>Sink Type</label>
                <input
                  type="text"
                  className="form-input"
                  value={data.sinkType || ''}
                  onChange={(e) => handleNodeChange('sinkType', e.target.value)}
                  placeholder="e.g. default, webhook, kafka"
                />
              </div>
              <div className="form-group">
                <label>Output Schema</label>
                <input
                  type="text"
                  className="form-input"
                  value={data.outputSchema || ''}
                  onChange={(e) => handleNodeChange('outputSchema', e.target.value)}
                  placeholder="e.g. SuccessResponse"
                />
              </div>
            </>
          )}
        </div>
      </aside>
    );
  }

  if (selectedEdge) {
    const { id, source, target, data = {} } = selectedEdge;

    const handleEdgeChange = (key: keyof RFEdgeData, value: string) => {
      onUpdateEdge(id, { [key]: value });
    };

    return (
      <aside className="inspector">
        <div className="inspector-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Settings size={18} style={{ color: 'var(--accent)' }} />
            <h3 className="inspector-title">Edge Inspector</h3>
          </div>
          <span className="inspector-subtitle">ID: {id}</span>
        </div>

        <div className="inspector-form">
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            Connection from <strong>{source}</strong> to <strong>{target}</strong>
          </div>

          <div className="form-group">
            <label>Edge Label</label>
            <input
              type="text"
              className="form-input"
              value={data.label || ''}
              onChange={(e) => handleEdgeChange('label', e.target.value)}
              placeholder="e.g. Transition Label"
            />
          </div>

          <div className="form-group">
            <label>Branch Tag (For Condition Node targets)</label>
            <select
              className="form-select"
              value={data.branch || ''}
              onChange={(e) => handleEdgeChange('branch', e.target.value)}
            >
              <option value="">None (Plain connection)</option>
              <option value="branch1">branch1 (First condition path)</option>
              <option value="branch2">branch2 (Second condition path)</option>
            </select>
          </div>

          <div className="form-group">
            <label>Routing Condition (For Agent routing)</label>
            <input
              type="text"
              className="form-input"
              value={data.condition || ''}
              onChange={(e) => handleEdgeChange('condition', e.target.value)}
              placeholder="e.g. type == 'HOTEL'"
            />
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside className="inspector">
      <div className="inspector-placeholder">
        <MousePointerClick size={48} />
        <p>Select a node or edge on the canvas to configure its parameters.</p>
      </div>
    </aside>
  );
};

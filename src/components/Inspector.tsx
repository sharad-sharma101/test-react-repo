import React from 'react';
import type { Node, Edge } from 'reactflow';
import { MousePointerClick, Settings } from 'lucide-react';
import type {
  RFNodeData,
  RFEdgeData,
  NodeIcon,
  NodeShape,
  EdgePathType,
  EdgeArrowStyle,
  EdgeArrowDirection,
  EdgeKind,
  PortConfig,
} from '../types';
import { NODE_ICON_OPTIONS } from '../utils/nodeIcons';
import { EDGE_KIND_COLORS } from '../utils/edgeStyle';

interface InspectorProps {
  selectedNode: Node<RFNodeData> | null;
  selectedEdge: Edge<RFEdgeData> | null;
  onUpdateNode: (nodeId: string, updatedData: Partial<RFNodeData>) => void;
  onUpdateEdge: (edgeId: string, updatedData: Partial<RFEdgeData>) => void;
}

const COLOR_PRESETS = [
  { label: 'Default', value: '' },
  { label: 'Green', value: '#10b981' },
  { label: 'Purple', value: '#8b5cf6' },
  { label: 'Amber', value: '#f59e0b' },
  { label: 'Blue', value: '#3b82f6' },
  { label: 'Pink', value: '#ec4899' },
  { label: 'Red', value: '#ef4444' },
  { label: 'Cyan', value: '#06b6d4' },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="inspector-section">
      <h4 className="inspector-section-title">{title}</h4>
      {children}
    </div>
  );
}

export const Inspector: React.FC<InspectorProps> = ({
  selectedNode,
  selectedEdge,
  onUpdateNode,
  onUpdateEdge,
}) => {
  if (selectedNode) {
    const { id, type, data } = selectedNode;
    const ports: PortConfig = data.portConfig ?? {};

    const handleNodeChange = (key: keyof RFNodeData, value: string | number | undefined) => {
      onUpdateNode(id, { [key]: value });
    };

    const updatePort = (patch: Partial<PortConfig>) => {
      onUpdateNode(id, { portConfig: { ...ports, ...patch } });
    };

    const handleNumberChange = (key: 'retryCount' | 'timeoutMs', raw: string) => {
      const parsed = raw === '' ? undefined : Number(raw);
      onUpdateNode(id, { [key]: Number.isNaN(parsed) ? undefined : parsed });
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
          <Section title="Labels & description">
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
            <div className="form-group">
              <label>Description</label>
              <textarea
                className="form-textarea"
                value={data.description || ''}
                onChange={(e) => handleNodeChange('description', e.target.value)}
                placeholder="Short description shown on the node"
                rows={2}
              />
            </div>
          </Section>

          <Section title="Icon, color & shape">
            <div className="form-group">
              <label>Icon</label>
              <select
                className="form-select"
                value={data.icon || ''}
                onChange={(e) =>
                  handleNodeChange('icon', (e.target.value || undefined) as NodeIcon | undefined)
                }
              >
                <option value="">Default for type</option>
                {NODE_ICON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Accent Color</label>
              <select
                className="form-select"
                value={data.accentColor || ''}
                onChange={(e) => handleNodeChange('accentColor', e.target.value || undefined)}
              >
                {COLOR_PRESETS.map((p) => (
                  <option key={p.label} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Shape</label>
              <select
                className="form-select"
                value={data.shape || 'rounded'}
                onChange={(e) => handleNodeChange('shape', e.target.value as NodeShape)}
              >
                <option value="rounded">Rounded rectangle</option>
                <option value="rectangle">Rectangle</option>
                <option value="pill">Pill</option>
                <option value="diamond">Diamond</option>
              </select>
            </div>
          </Section>

          <Section title="Input / output ports">
            {type !== 'input' && (
              <label className="form-checkbox">
                <input
                  type="checkbox"
                  checked={ports.showTarget !== false}
                  onChange={(e) => updatePort({ showTarget: e.target.checked })}
                />
                Show input (target) port
              </label>
            )}
            {type !== 'output' && type !== 'condition' && (
              <>
                <label className="form-checkbox">
                  <input
                    type="checkbox"
                    checked={ports.showSource !== false}
                    onChange={(e) => updatePort({ showSource: e.target.checked })}
                  />
                  Show output (source) port
                </label>
                <div className="form-group">
                  <label>Source port label</label>
                  <input
                    type="text"
                    className="form-input"
                    value={ports.sourceLabel || ''}
                    onChange={(e) => updatePort({ sourceLabel: e.target.value })}
                    placeholder="e.g. out"
                  />
                </div>
              </>
            )}
            {type !== 'input' && (
              <div className="form-group">
                <label>Target port label</label>
                <input
                  type="text"
                  className="form-input"
                  value={ports.targetLabel || ''}
                  onChange={(e) => updatePort({ targetLabel: e.target.value })}
                  placeholder="e.g. in"
                />
              </div>
            )}
            {type === 'condition' && (
              <>
                <div className="form-group">
                  <label>Branch 1 label</label>
                  <input
                    type="text"
                    className="form-input"
                    value={ports.branch1Label || ''}
                    onChange={(e) => updatePort({ branch1Label: e.target.value })}
                    placeholder="branch1"
                  />
                </div>
                <div className="form-group">
                  <label>Branch 2 label</label>
                  <input
                    type="text"
                    className="form-input"
                    value={ports.branch2Label || ''}
                    onChange={(e) => updatePort({ branch2Label: e.target.value })}
                    placeholder="branch2"
                  />
                </div>
              </>
            )}
          </Section>

          <Section title="Retry & timeout">
            <div className="form-group">
              <label>Retry count</label>
              <input
                type="number"
                min={0}
                className="form-input"
                value={data.retryCount ?? 0}
                onChange={(e) => handleNumberChange('retryCount', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Timeout (ms)</label>
              <input
                type="number"
                min={0}
                step={100}
                className="form-input"
                value={data.timeoutMs ?? 1500}
                onChange={(e) => handleNumberChange('timeoutMs', e.target.value)}
              />
            </div>
          </Section>

          <Section title={`${String(type)} settings`}>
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
              <div className="form-group">
                <label>Routing Expression</label>
                <textarea
                  className="form-textarea"
                  value={data.conditionExpr || ''}
                  onChange={(e) => handleNodeChange('conditionExpr', e.target.value)}
                  placeholder="e.g. result.intent === 'billing'"
                />
              </div>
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
          </Section>
        </div>
      </aside>
    );
  }

  if (selectedEdge) {
    const { id, source, target, data = {} } = selectedEdge;
    const edgeData = data as RFEdgeData;

    const handleEdgeChange = <K extends keyof RFEdgeData>(key: K, value: RFEdgeData[K]) => {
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

          <Section title="Path style">
            <div className="form-group">
              <label>Connector shape</label>
              <select
                className="form-select"
                value={edgeData.pathType || 'bezier'}
                onChange={(e) => handleEdgeChange('pathType', e.target.value as EdgePathType)}
              >
                <option value="bezier">Curved (bezier)</option>
                <option value="straight">Straight</option>
                <option value="step">Stepped</option>
                <option value="smoothstep">Smooth step</option>
              </select>
            </div>
            <label className="form-checkbox">
              <input
                type="checkbox"
                checked={edgeData.animated !== false}
                onChange={(e) => handleEdgeChange('animated', e.target.checked)}
              />
              Animated flow
            </label>
          </Section>

          <Section title="Arrow style & direction">
            <div className="form-group">
              <label>Arrow style</label>
              <select
                className="form-select"
                value={edgeData.arrowStyle || 'arrowclosed'}
                onChange={(e) => handleEdgeChange('arrowStyle', e.target.value as EdgeArrowStyle)}
              >
                <option value="none">None</option>
                <option value="arrow">Open arrow</option>
                <option value="arrowclosed">Closed arrow</option>
              </select>
            </div>
            <div className="form-group">
              <label>Arrow direction</label>
              <select
                className="form-select"
                value={edgeData.arrowDirection || 'forward'}
                onChange={(e) =>
                  handleEdgeChange('arrowDirection', e.target.value as EdgeArrowDirection)
                }
              >
                <option value="forward">Source → target</option>
                <option value="backward">Target → source</option>
                <option value="both">Both ends</option>
              </select>
            </div>
          </Section>

          <Section title="Labels & conditions">
            <div className="form-group">
              <label>Edge label</label>
              <input
                type="text"
                className="form-input"
                value={edgeData.label || ''}
                onChange={(e) => handleEdgeChange('label', e.target.value)}
                placeholder="e.g. Transition Label"
              />
            </div>
            <div className="form-group">
              <label>Branch tag (condition nodes)</label>
              <select
                className="form-select"
                value={edgeData.branch || ''}
                onChange={(e) =>
                  handleEdgeChange(
                    'branch',
                    (e.target.value || undefined) as RFEdgeData['branch']
                  )
                }
              >
                <option value="">None (plain connection)</option>
                <option value="branch1">branch1</option>
                <option value="branch2">branch2</option>
              </select>
            </div>
            <div className="form-group">
              <label>Routing condition</label>
              <input
                type="text"
                className="form-input"
                value={edgeData.condition || ''}
                onChange={(e) => handleEdgeChange('condition', e.target.value)}
                placeholder="e.g. type == 'HOTEL'"
              />
            </div>
          </Section>

          <Section title="Color by type">
            <div className="form-group">
              <label>Edge kind</label>
              <select
                className="form-select"
                value={edgeData.edgeKind || 'default'}
                onChange={(e) => handleEdgeChange('edgeKind', e.target.value as EdgeKind)}
              >
                <option value="default">Default</option>
                <option value="success">Success</option>
                <option value="error">Error</option>
                <option value="warning">Warning</option>
                <option value="data">Data</option>
                <option value="control">Control</option>
              </select>
            </div>
            <div
              className="edge-color-preview"
              style={{ backgroundColor: EDGE_KIND_COLORS[edgeData.edgeKind || 'default'] }}
            />
          </Section>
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

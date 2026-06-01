import React, { useState, useEffect } from 'react';
import type { Node, Edge } from 'reactflow';
import { Undo, Redo, GitMerge, Download, Code, RotateCcw, Copy, Check, Save } from 'lucide-react';
import type { RFNodeData, RFEdgeData } from '../types';

interface HeaderProps {
  nodes: Node<RFNodeData>[];
  edges: Edge<RFEdgeData>[];
  onReset: () => void;
  onLoadTemplate: (name: string) => void;
  onSave: () => void;
  lastSavedAt?: string | null;
  onUndo: () => void; 
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export const Header: React.FC<HeaderProps> = ({ 
  nodes, 
  edges, 
  onReset, 
  onLoadTemplate,
  onSave,
  lastSavedAt,
  onUndo, 
  onRedo, 
  canUndo, 
  canRedo
}) => {
  const [dslModalOpen, setDslModalOpen] = useState(false);
  const [generatedDsl, setGeneratedDsl] = useState('');
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!lastSavedAt) {
      setSaved(false);
      return;
    }
    setSaved(true);
    const timer = setTimeout(() => setSaved(false), 2000);
    return () => clearTimeout(timer);
  }, [lastSavedAt]);

  // Helper to generate Zigflow DSL in JS matching python serialisation
  const generateDslString = () => {
    // Find entry points
    const sourceIds = new Set(edges.map(e => e.target));
    const entryPoints = nodes
      .filter(n => n.type === 'input' || !sourceIds.has(n.id))
      .map(n => n.id);

    const lines: string[] = [
      `workflow: generated_workflow`,
      `version: 1.0.0`,
      `entry_points: [${entryPoints.join(', ')}]`,
      ``,
      `steps:`
    ];

    // For simplicity, we order nodes starting with input, then other nodes
    const orderedNodes = [...nodes].sort((a, b) => {
      if (a.type === 'input') return -1;
      if (b.type === 'input') return 1;
      return a.position.y - b.position.y;
    });

    orderedNodes.forEach(node => {
      const outEdges = edges.filter(e => e.source === node.id);

      lines.push(`  - id: ${node.id}`);
      
      let kind = 'unknown';
      if (node.type === 'input') kind = 'workflow_input';
      else if (node.type === 'agent') kind = 'execute_agent';
      else if (node.type === 'condition') kind = 'condition';
      else if (node.type === 'tool') kind = 'execute_activity';
      else if (node.type === 'output') kind = 'workflow_output';

      lines.push(`    kind: ${kind}`);

      if (node.type === 'input') {
        lines.push(`    source_type: ${node.data.sourceType || 'manual'}`);
        if (node.data.inputSchema) {
          lines.push(`    input_schema: ${node.data.inputSchema}`);
        }
        appendTransitions(lines, outEdges);
      } else if (node.type === 'agent') {
        lines.push(`    agent_name: ${node.data.agentName || node.data.label || node.id}`);
        if (node.data.agentId) {
          lines.push(`    agent_id: ${node.data.agentId}`);
        }
        if (node.data.retryCount) {
          lines.push(`    retry_count: ${node.data.retryCount}`);
        }
        if (node.data.timeoutMs) {
          lines.push(`    timeout_ms: ${node.data.timeoutMs}`);
        }
        appendTransitions(lines, outEdges);
      } else if (node.type === 'condition') {
        lines.push(`    expression: "${node.data.conditionExpr || '/* TODO: set conditionExpr */'}"`);
        
        const b1 = outEdges.find(e => e.data?.branch === 'branch1');
        const b2 = outEdges.find(e => e.data?.branch === 'branch2');
        
        lines.push(`    branch1: ${b1 ? b1.target : 'null'}`);
        lines.push(`    branch2: ${b2 ? b2.target : 'null'}`);
      } else if (node.type === 'tool') {
        lines.push(`    tool_name: ${node.data.toolName || node.data.label || node.id}`);
        if (node.data.apiEndpoint) {
          lines.push(`    api_endpoint: ${node.data.apiEndpoint}`);
        }
        if (node.data.method) {
          lines.push(`    method: ${node.data.method}`);
        }
        if (node.data.retryCount) {
          lines.push(`    retry_count: ${node.data.retryCount}`);
        }
        if (node.data.timeoutMs) {
          lines.push(`    timeout_ms: ${node.data.timeoutMs}`);
        }
        appendTransitions(lines, outEdges);
      } else if (node.type === 'output') {
        lines.push(`    sink_type: ${node.data.sinkType || 'default'}`);
        if (node.data.outputSchema) {
          lines.push(`    output_schema: ${node.data.outputSchema}`);
        }
      }
      lines.push(''); // Blank line
    });

    return lines.join('\n');
  };

  const appendTransitions = (lines: string[], transitions: Edge<RFEdgeData>[]) => {
    if (transitions.length === 0) return;
    if (transitions.length === 1 && !transitions[0].data?.condition) {
      lines.push(`    next: ${transitions[0].target}`);
      return;
    }
    lines.push(`    next:`);
    transitions.forEach(t => {
      lines.push(`      - target: ${t.target}`);
      if (t.data?.condition) {
        lines.push(`        condition: "${t.data.condition}"`);
      }
      if (t.data?.pathType) {
        lines.push(`        path_type: ${t.data.pathType}`);
      }
      if (t.data?.edgeKind && t.data.edgeKind !== 'default') {
        lines.push(`        edge_kind: ${t.data.edgeKind}`);
      }
    });
  };

  const exportJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(
      JSON.stringify({ nodes, edges }, null, 2)
    );
    console.log({dataStr});
    
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "reactflow-workflow.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const openDslModal = () => {
    setGeneratedDsl(generateDslString());
    setDslModalOpen(true);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedDsl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <header className="header">
        <div className="header-logo">
          <GitMerge size={26} />
          <h1 className="header-title">Lyzr Workflow Builder</h1>
        </div>

        <div className="header-actions">
            <button className="btn btn-outline" onClick={onUndo} disabled={!canUndo}>
              <Undo size={14} style={{ opacity: canUndo ? 1 : 0.5 }} /> Undo
            </button>
            <button className="btn btn-outline" onClick={onRedo} disabled={!canRedo} style={{ marginLeft: '6px' }}>
              <Redo size={14} style={{ opacity: canRedo ? 1 : 0.5 }} /> Redo
            </button>
            <button className="btn" onClick={() => onLoadTemplate('customer_support')}>
            Load Demo
          </button>
          
          <button className="btn" onClick={onReset}>
            <RotateCcw size={14} /> Reset
          </button>

          <button className="btn btn-outline" onClick={onSave}>
            {saved ? <Check size={14} style={{ color: '#10b981' }} /> : <Save size={14} />}
            {saved ? 'Saved!' : 'Save'}
          </button>

          <button className="btn btn-outline" onClick={openDslModal}>
            <Code size={14} /> View DSL
          </button>

          <button className="btn btn-primary" onClick={exportJson}>
            <Download size={14} /> Export JSON
          </button>
        </div>
      </header>

      {dslModalOpen && (
        <div className="modal-overlay" onClick={() => setDslModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Generated Zigflow DSL</h3>
              <button className="close-btn" onClick={() => setDslModalOpen(false)}>
                &times;
              </button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                This matches the format parsed by <code>reactflow_to_zigflow.py</code> to compile into a Temporal workflow.
              </p>
              <pre className="dsl-pre">{generatedDsl}</pre>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={copyToClipboard}>
                {copied ? <Check size={14} style={{ color: '#10b981' }} /> : <Copy size={14} />}
                {copied ? 'Copied!' : 'Copy to Clipboard'}
              </button>
              <button className="btn btn-primary" onClick={() => setDslModalOpen(false)}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

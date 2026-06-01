import React, { useState } from 'react';
import type { Node, Edge } from 'reactflow';
import { Undo, Redo, GitMerge, Download, Code, RotateCcw, Copy, Check, Save, FolderOpen } from 'lucide-react';
import { WorkflowStorageModal } from './WorkflowStorageModal';
import type { RFNodeData, RFEdgeData } from '../types';
import { getAgentById } from '../constants/agents';
import { buildExportPayload } from '../utils/exportWorkflow';

interface HeaderProps {
  nodes: Node<RFNodeData>[];
  edges: Edge<RFEdgeData>[];
  onReset: () => void;
  onLoadTemplate: (name: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onLoadWorkflow: (nodes: Node<RFNodeData>[], edges: Edge<RFEdgeData>[]) => void;
}

export const Header: React.FC<HeaderProps> = ({
  nodes,
  edges,
  onReset,
  onLoadTemplate,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onLoadWorkflow,
}) => {
  const [storageModal, setStorageModal] = useState<'save' | 'load' | null>(null);
  const [dslModalOpen, setDslModalOpen] = useState(false);
  const [generatedDsl, setGeneratedDsl] = useState('');
  const [copied, setCopied] = useState(false);

  const generateDslString = () => {
    const sourceIds = new Set(edges.map((e) => e.target));
    const entryPoints = nodes
      .filter((n) => n.type === 'start' || n.type === 'input' || !sourceIds.has(n.id))
      .map((n) => n.id);

    const lines: string[] = [
      `workflow: generated_workflow`,
      `version: 1.0.0`,
      `entry_points: [${entryPoints.join(', ')}]`,
      ``,
      `steps:`,
    ];

    const orderedNodes = [...nodes].sort((a, b) => {
      if (a.type === 'start') return -1;
      if (b.type === 'start') return 1;
      if (a.type === 'input') return -1;
      if (b.type === 'input') return 1;
      return a.position.y - b.position.y;
    });

    orderedNodes.forEach((node) => {
      const outEdges = edges.filter((e) => e.source === node.id);
      lines.push(`  - id: ${node.id}`);

      const kindMap: Record<string, string> = {
        start: 'workflow_start',
        end: 'workflow_end',
        input: 'workflow_input',
        if: 'condition',
        action: 'execute_action',
        agent: 'execute_agent',
        output: 'workflow_output',
      };
      lines.push(`    kind: ${kindMap[node.type || ''] || 'unknown'}`);

      if (node.type === 'input') {
        const fields = node.data.inputFields ?? [];
        if (fields.length) {
          lines.push(`    inputs:`);
          fields.forEach((f) => {
            lines.push(`      - field: ${f.field}`);
            lines.push(`        store_as: ${f.store_as}`);
            lines.push(`        type: ${f.type}`);
          });
        }
        appendTransitions(lines, outEdges);
      } else if (node.type === 'if') {
        const c = node.data.ifCondition;
        lines.push(
          `    condition: "${c?.left || ''} ${c?.operator || '=='} ${c?.right || ''}"`
        );
        const b1 = outEdges.find((e) => e.data?.branch === 'branch1');
        const b2 = outEdges.find((e) => e.data?.branch === 'branch2');
        lines.push(`    true_branch: ${b1 ? b1.target : 'null'}`);
        lines.push(`    false_branch: ${b2 ? b2.target : 'null'}`);
      } else if (node.type === 'action') {
        if (node.data.actionOperation) {
          lines.push(`    operation: ${node.data.actionOperation}`);
        }
        if (node.data.actionInputs) {
          lines.push(`    inputs: ${node.data.actionInputs}`);
        }
        if (node.data.actionOutput) {
          lines.push(`    output: ${node.data.actionOutput}`);
        }
        appendTransitions(lines, outEdges);
      } else if (node.type === 'agent') {
        const agent = getAgentById(node.data.selectedAgentId);
        lines.push(`    agent_id: ${node.data.selectedAgentId || 'null'}`);
        lines.push(`    agent_name: ${agent?.name || node.data.label || node.id}`);
        appendTransitions(lines, outEdges);
      } else if (node.type === 'output') {
        const fields = node.data.outputFields ?? [];
        if (fields.length) {
          lines.push(`    outputs:`);
          fields.forEach((f) => {
            lines.push(`      - field: ${f.field}`);
            lines.push(`        type: ${f.type}`);
          });
        }
        appendTransitions(lines, outEdges);
      } else if (node.type === 'start') {
        appendTransitions(lines, outEdges);
      } else if (node.type === 'end') {
        /* terminal */
      }

      lines.push('');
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
    transitions.forEach((t) => {
      lines.push(`      - target: ${t.target}`);
      if (t.data?.condition) {
        lines.push(`        condition: "${t.data.condition}"`);
      }
    });
  };

  const exportJson = () => {
    const payload = buildExportPayload(nodes, edges);
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(payload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'workflow.json');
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
          <button
            className="btn btn-outline"
            onClick={onRedo}
            disabled={!canRedo}
            style={{ marginLeft: '6px' }}
          >
            <Redo size={14} style={{ opacity: canRedo ? 1 : 0.5 }} /> Redo
          </button>
          <button className="btn" onClick={() => onLoadTemplate('customer_support')}>
            Load Demo
          </button>

          <button className="btn" onClick={onReset}>
            <RotateCcw size={14} /> Reset
          </button>

          <button className="btn btn-outline" onClick={() => setStorageModal('save')}>
            <Save size={14} /> Save
          </button>
          <button className="btn btn-outline" onClick={() => setStorageModal('load')}>
            <FolderOpen size={14} /> Open
          </button>

          <button className="btn btn-outline" onClick={openDslModal}>
            <Code size={14} /> View DSL
          </button>

          <button className="btn btn-primary" onClick={exportJson}>
            <Download size={14} /> Export JSON
          </button>
        </div>
      </header>

      {storageModal && (
        <WorkflowStorageModal
          mode={storageModal}
          nodes={nodes}
          edges={edges}
          onClose={() => setStorageModal(null)}
          onLoad={onLoadWorkflow}
        />
      )}

      {dslModalOpen && (
        <div className="modal-overlay" onClick={() => setDslModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Generated Workflow DSL</h3>
              <button className="close-btn" onClick={() => setDslModalOpen(false)}>
                &times;
              </button>
            </div>
            <div className="modal-body">
              <p
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--text-secondary)',
                  marginBottom: '12px',
                }}
              >
                Serialized view of your graph (START, INPUT, IF, ACTION, AGENT, OUTPUT, END).
              </p>
              <pre className="dsl-pre">{generatedDsl}</pre>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={copyToClipboard}>
                {copied ? (
                  <Check size={14} style={{ color: '#10b981' }} />
                ) : (
                  <Copy size={14} />
                )}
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

import React from 'react';
import {
  Play,
  Bot,
  GitFork,
  Wrench,
  LogOut,
  Sparkles
} from 'lucide-react';
import type { NodeType } from '../types';

interface SidebarProps {
  onLoadTemplate: (templateName: string) => void;
  onAddNode: (type: NodeType) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onLoadTemplate, onAddNode }) => {
  const onDragStart = (event: React.DragEvent, nodeType: NodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside className="sidebar">
      <div>
        <h3 className="sidebar-section-title">Drag Node to Canvas</h3>
        <div className="node-palette">
          <div
            className="palette-node palette-node-input"
            draggable
            onDragStart={(e) => onDragStart(e, 'input')}
            onClick={() => onAddNode('input')}
            title="Click or drag to add"
          >
            <Play size={20} />
            <div className="palette-node-info">
              <span className="palette-node-title">Input</span>
              <span className="palette-node-desc">Workflow entry point</span>
            </div>
          </div>

          <div
            className="palette-node palette-node-agent"
            draggable
            onDragStart={(e) => onDragStart(e, 'agent')}
            onClick={() => onAddNode('agent')}
            title="Click or drag to add"
          >
            <Bot size={20} />
            <div className="palette-node-info">
              <span className="palette-node-title">Agent Step</span>
              <span className="palette-node-desc">LLM execution task</span>
            </div>
          </div>

          <div
            className="palette-node palette-node-condition"
            draggable
            onDragStart={(e) => onDragStart(e, 'condition')}
            onClick={() => onAddNode('condition')}
            title="Click or drag to add"
          >
            <GitFork size={20} />
            <div className="palette-node-info">
              <span className="palette-node-title">Condition</span>
              <span className="palette-node-desc">If/Else branching logic</span>
            </div>
          </div>

          <div
            className="palette-node palette-node-tool"
            draggable
            onDragStart={(e) => onDragStart(e, 'tool')}
            onClick={() => onAddNode('tool')}
            title="Click or drag to add"
          >
            <Wrench size={20} />
            <div className="palette-node-info">
              <span className="palette-node-title">Tool Activity</span>
              <span className="palette-node-desc">External API or script</span>
            </div>
          </div>

          <div
            className="palette-node palette-node-output"
            draggable
            onDragStart={(e) => onDragStart(e, 'output')}
            onClick={() => onAddNode('output')}
            title="Click or drag to add"
          >
            <LogOut size={20} />
            <div className="palette-node-info">
              <span className="palette-node-title">Output</span>
              <span className="palette-node-desc">Workflow terminal point</span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 'auto' }}>
        <h3 className="sidebar-section-title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Sparkles size={14} style={{ color: 'var(--accent)' }} /> Pre-built Templates
        </h3>
        <div className="template-list">
          <button
            className="template-card"
            onClick={() => onLoadTemplate('customer_support')}
          >
            <div className="template-card-title">Customer Support Triage</div>
            <div className="template-card-desc">Triage agent, conditional branching, agent lookup, output</div>
          </button>

          <button
            className="template-card"
            onClick={() => onLoadTemplate('content_generation')}
          >
            <div className="template-card-title">Topic Researcher & Writer</div>
            <div className="template-card-desc">Topic input, researcher tool, agent writer, output sink</div>
          </button>
        </div>
      </div>
    </aside>
  );
};

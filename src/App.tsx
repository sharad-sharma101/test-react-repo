import React, { useState, useCallback, useRef, useEffect } from 'react';
import ReactFlow, {
  ReactFlowProvider,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
} from 'reactflow';
import type { Node, Edge, Connection } from 'reactflow';
import 'reactflow/dist/style.css';

import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { Inspector } from './components/Inspector';
import { Simulator } from './components/Simulator';
import type { LogEntry } from './components/Simulator';
import { nodeTypes } from './components/CustomNodes';
import type { NodeType, RFNodeData, RFEdgeData } from './types';
import { saveWorkflow, loadWorkflow, clearWorkflow } from './utils/workflowStorage';
import { applyEdgeStyle } from './utils/edgeStyle';
import { mergeEdgeDefaults, mergeNodeDefaults } from './utils/defaults';

const FlowBuilder: React.FC = () => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChangeInternal] = useNodesState<RFNodeData>([]);
  const [edges, setEdges, onEdgesChangeInternal] = useEdgesState<RFEdgeData>([]);
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);

  // Undo/Redo history stacks
  const [undoStack, setUndoStack] = useState<Array<{ nodes: Node<RFNodeData>[]; edges: Edge<RFEdgeData>[] }>>([]);
  const [redoStack, setRedoStack] = useState<Array<{ nodes: Node<RFNodeData>[]; edges: Edge<RFEdgeData>[] }>>([]);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  useEffect(() => {
    const draft = loadWorkflow();
    if (draft) {
      setNodes(draft.nodes);
      setEdges(draft.edges);
      setLastSavedAt(draft.savedAt);
    }
  }, [setNodes, setEdges]);

  // Helper to push current state onto undo stack and clear redo
  const pushToUndo = () => {
    setUndoStack((prev) => [...prev, { nodes, edges }]);
    setRedoStack([]);
  };

  // Helper to generate unique IDs
  const getId = (type: NodeType) => `${type}-${Math.random().toString(36).substr(2, 9)}`;

  // Pre-built Template Workflows
  const TEMPLATES: Record<string, { nodes: Node<RFNodeData>[]; edges: Edge<RFEdgeData>[] }> = {
    customer_support: {
      nodes: [
        {
          id: 'n-input',
          type: 'input',
          position: { x: 100, y: 50 },
          data: {
            sourceType: 'http',
            inputSchema: 'UserRequestSchema',
            label: 'User Request',
          },
        },
        {
          id: 'n-triage',
          type: 'agent',
          position: { x: 100, y: 180 },
          data: {
            agentName: 'TriageAgent',
            agentId: 'agent-001',
            label: 'Triage',
          },
        },
        {
          id: 'n-cond',
          type: 'condition',
          position: { x: 100, y: 310 },
          data: {
            conditionExpr: "result.intent === 'billing'",
            label: 'Billing?',
          },
        },
        {
          id: 'n-billing',
          type: 'agent',
          position: { x: -80, y: 440 },
          data: {
            agentName: 'BillingAgent',
            agentId: 'agent-002',
            label: 'Billing Agent',
          },
        },
        {
          id: 'n-support',
          type: 'agent',
          position: { x: 280, y: 440 },
          data: {
            agentName: 'SupportAgent',
            agentId: 'agent-003',
            label: 'Support Agent',
          },
        },
        {
          id: 'n-lookup',
          type: 'tool',
          position: { x: -80, y: 570 },
          data: {
            toolName: 'AccountLookup',
            apiEndpoint: '/api/accounts/{id}',
            method: 'GET',
            label: 'Account Lookup',
          },
        },
        {
          id: 'n-output',
          type: 'output',
          position: { x: 100, y: 700 },
          data: {
            sinkType: 'webhook',
            outputSchema: 'ResponseSchema',
            label: 'Send Response',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'n-input', target: 'n-triage', animated: true },
        { id: 'e2', source: 'n-triage', target: 'n-cond', animated: true },
        { id: 'e3', source: 'n-cond', target: 'n-billing', label: 'branch1', data: { branch: 'branch1', label: 'branch1' }, animated: true },
        { id: 'e4', source: 'n-cond', target: 'n-support', label: 'branch2', data: { branch: 'branch2', label: 'branch2' }, animated: true },
        { id: 'e5', source: 'n-billing', target: 'n-lookup', animated: true },
        { id: 'e6', source: 'n-support', target: 'n-output', animated: true },
        { id: 'e7', source: 'n-lookup', target: 'n-output', animated: true },
      ],
    },
    content_generation: {
      nodes: [
        {
          id: 'n-input',
          type: 'input',
          position: { x: 100, y: 50 },
          data: {
            sourceType: 'manual',
            inputSchema: 'TopicSchema',
            label: 'Article Topic',
          },
        },
        {
          id: 'n-researcher',
          type: 'agent',
          position: { x: 100, y: 180 },
          data: {
            agentName: 'ResearcherAgent',
            agentId: 'agent-004',
            label: 'Researcher Agent',
          },
        },
        {
          id: 'n-websearch',
          type: 'tool',
          position: { x: 100, y: 310 },
          data: {
            toolName: 'WebSearchAPI',
            apiEndpoint: 'https://api.search.com/v1',
            method: 'POST',
            label: 'Web Search API',
          },
        },
        {
          id: 'n-writer',
          type: 'agent',
          position: { x: 100, y: 440 },
          data: {
            agentName: 'WriterAgent',
            agentId: 'agent-005',
            label: 'Writer Agent',
          },
        },
        {
          id: 'n-output',
          type: 'output',
          position: { x: 100, y: 570 },
          data: {
            sinkType: 'database',
            outputSchema: 'ArticleSchema',
            label: 'Save Draft',
          },
        },
      ],
      edges: [
        { id: 'e1', source: 'n-input', target: 'n-researcher', animated: true },
        { id: 'e2', source: 'n-researcher', target: 'n-websearch', animated: true },
        { id: 'e3', source: 'n-websearch', target: 'n-writer', animated: true },
        { id: 'e4', source: 'n-writer', target: 'n-output', animated: true },
      ],
    },
  };

  // Inspector States
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);

  // Simulator States
  const [simStatus, setSimStatus] = useState<'idle' | 'running' | 'completed' | 'failed'>('idle');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [simulatingNodeId, setSimulatingNodeId] = useState<string | null>(null);
  const [completedNodeIds, setCompletedNodeIds] = useState<string[]>([]);

  const simulationTimeoutRef = useRef<number | null>(null);

  // Sync selection with Inspector
  const onSelectionChange = useCallback(({ nodes, edges }: any) => {
    if (nodes.length > 0) {
      setSelectedNodeId(nodes[0].id);
      setSelectedEdgeId(null);
    } else if (edges.length > 0) {
      setSelectedEdgeId(edges[0].id);
      setSelectedNodeId(null);
    } else {
      setSelectedNodeId(null);
      setSelectedEdgeId(null);
    }
  }, []);

  const onNodesChange = (changes: any) => {
    pushToUndo();
    onNodesChangeInternal(changes);
  };

  const onEdgesChange = (changes: any) => {
    pushToUndo();
    onEdgesChangeInternal(changes);
  };

  // Update selected Node fields
  const onUpdateNode = useCallback((nodeId: string, updatedData: Partial<RFNodeData>) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return {
            ...node,
            data: {
              ...node.data,
              ...updatedData,
            },
          };
        }
        return node;
      })
    );
  }, [setNodes]);

  // Update selected Edge fields
  const onUpdateEdge = useCallback((edgeId: string, updatedData: Partial<RFEdgeData>) => {
    setEdges((eds) =>
      eds.map((edge) => {
        if (edge.id === edgeId) {
          // Sync edge label with branch or standard labels
          let label = updatedData.label || edge.label || '';
          if (updatedData.branch) {
            label = updatedData.branch;
          }
          return {
            ...edge,
            label,
            data: {
              ...edge.data,
              ...updatedData,
            },
          };
        }
        return edge;
      })
    );
  }, [setEdges]);

  // Connect Nodes
  const onConnect = useCallback((connection: Connection) => {
    pushToUndo();
    const sourceNode = nodes.find((n) => n.id === connection.source);
    let edgeData: RFEdgeData = {};
    let label = '';

    // Smart logic for condition nodes
    if (sourceNode?.type === 'condition') {
      if (connection.sourceHandle === 'branch1') {
        edgeData = { branch: 'branch1', label: 'branch1' };
        label = 'branch1';
      } else if (connection.sourceHandle === 'branch2') {
        edgeData = { branch: 'branch2', label: 'branch2' };
        label = 'branch2';
      }
    }

    const fullEdgeData = mergeEdgeDefaults({ ...edgeData, label: edgeData.label || label });

    setEdges((eds) =>
      addEdge(
        {
          ...connection,
          label: fullEdgeData.label || label,
          data: fullEdgeData,
          animated: fullEdgeData.animated,
        },
        eds
      )
    );
  }, [nodes, setEdges]);

  // Drag and drop mechanics
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      pushToUndo();
      event.preventDefault();

      if (!reactFlowWrapper.current || !reactFlowInstance) return;

      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      const type = event.dataTransfer.getData('application/reactflow') as NodeType;

      if (!type) return;

      const position = reactFlowInstance.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });

      const newNode: Node<RFNodeData> = {
        id: getId(type),
        type,
        position,
        data: mergeNodeDefaults({ label: `${type.toUpperCase()} Node` }),
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes]
  );

  // Click palette to add node directly to viewport center
  const onAddNodeDirectly = useCallback((type: NodeType) => {
    pushToUndo();
    if (!reactFlowInstance) return;

    // Position at center of screen viewport
    const position = reactFlowInstance.project({
      x: window.innerWidth / 2 - 200,
      y: window.innerHeight / 2 - 200,
    });

    const newNode: Node<RFNodeData> = {
      id: getId(type),
      type,
      position,
      data: mergeNodeDefaults({ label: `${type.toUpperCase()} Node` }),
    };

    setNodes((nds) => nds.concat(newNode));
  }, [reactFlowInstance, setNodes]);

  // Reset flow builder
  const handleReset = useCallback(() => {
    pushToUndo();
    clearWorkflow();
    setLastSavedAt(null);
    setNodes([]);
    setEdges([]);
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setSimStatus('idle');
    setLogs([]);
    setSimulatingNodeId(null);
    setCompletedNodeIds([]);
    if (simulationTimeoutRef.current) {
      clearTimeout(simulationTimeoutRef.current);
    }
  }, [setNodes, setEdges]);

  const handleSave = useCallback(() => {
    if (nodes.length === 0) {
      alert('Canvas is empty! Add nodes before saving.');
      return;
    }
    try {
      const savedAt = saveWorkflow(nodes, edges);
      setLastSavedAt(savedAt);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Could not save workflow.');
    }
  }, [nodes, edges]);

  // Load a preset template
  const handleLoadTemplate = useCallback((templateName: string) => {
    pushToUndo();
    handleReset();
    const template = TEMPLATES[templateName];
    if (template) {
      setNodes(JSON.parse(JSON.stringify(template.nodes)));
      setEdges(JSON.parse(JSON.stringify(template.edges)));
    }
  }, [setNodes, setEdges, handleReset]);

  // Undo operation
  const undo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack((prev) => [...prev, { nodes, edges }]);
    setNodes(previous.nodes);
    setEdges(previous.edges);
    setUndoStack((prev) => prev.slice(0, -1));
  };

  // Redo operation
  const redo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((prev) => [...prev, { nodes, edges }]);
    setNodes(next.nodes);
    setEdges(next.edges);
    setRedoStack((prev) => prev.slice(0, -1));
  };

  // Simulator Logging Helper
  const addLog = (message: string, type: LogEntry['type'] = 'text') => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, { timestamp, type, message }]);
  };

  // Run Simulation Engine
  const startSimulation = () => {
    if (nodes.length === 0) {
      alert("Canvas is empty! Drag some nodes or Load Demo first.");
      return;
    }

    if (simulationTimeoutRef.current) {
      clearTimeout(simulationTimeoutRef.current);
    }

    setSimStatus('running');
    setLogs([]);
    setCompletedNodeIds([]);
    setSimulatingNodeId(null);

    // Find entry points
    const sourceIds = new Set(edges.map((e) => e.target));
    const entryNodes = nodes.filter((n) => n.type === 'input' || !sourceIds.has(n.id));

    if (entryNodes.length === 0) {
      addLog("Error: Could not find any entry points. Connect nodes and try again.", 'error');
      setSimStatus('failed');
      return;
    }

    addLog("Starting Lyzr Workflow Simulation Runner...", 'info');

    // Start simulation queue with entry nodes
    const queue = entryNodes.map(n => n.id);
    runNextSimulationStep(queue, []);
  };

  // Recursive step executor
  const runNextSimulationStep = (queue: string[], completed: string[]) => {
    if (queue.length === 0) {
      addLog("Lyzr Workflow execution completed successfully.", 'success');
      setSimStatus('completed');
      setSimulatingNodeId(null);
      return;
    }

    const currentNodeId = queue[0];
    const remainingQueue = queue.slice(1);
    const node = nodes.find((n) => n.id === currentNodeId);

    if (!node) {
      runNextSimulationStep(remainingQueue, completed);
      return;
    }

    setSimulatingNodeId(currentNodeId);

    // Print step initiation logs
    const label = node.data.label || node.data.agentName || node.data.toolName || node.id;

    if (node.type === 'input') {
      addLog(`[Input: ${label}] Reading initial parameters (sourceType="${node.data.sourceType || 'manual'}")...`, 'info');
    } else if (node.type === 'agent') {
      addLog(`[Agent: ${label}] Triggering LLM task execution (Agent ID: ${node.data.agentId || 'default'})...`, 'info');
    } else if (node.type === 'condition') {
      addLog(`[Condition: ${label}] Evaluating routing conditional branch...`, 'info');
    } else if (node.type === 'tool') {
      addLog(`[Tool Activity: ${label}] Executing HTTP ${node.data.method || 'GET'} endpoint: "${node.data.apiEndpoint || '/api'}"...`, 'info');
    } else if (node.type === 'output') {
      addLog(`[Output: ${label}] Flushing payload parameters to sinkType="${node.data.sinkType || 'default'}"...`, 'info');
    }

    // Set timeout to mock asynchronous execution delay
    simulationTimeoutRef.current = window.setTimeout(() => {
      // Print execution completion logs
      if (node.type === 'input') {
        addLog(`[Input: ${label}] Payload captured successfully. Schema: "${node.data.inputSchema || 'None'}"`, 'success');
      } else if (node.type === 'agent') {
        addLog(`[Agent: ${label}] Agent thinking done. Text completion success.`, 'success');
      } else if (node.type === 'condition') {
        addLog(`[Condition: ${label}] Expression evaluated: "${node.data.conditionExpr || 'true'}"`, 'success');
      } else if (node.type === 'tool') {
        addLog(`[Tool Activity: ${label}] Service responded with HTTP 200 OK.`, 'success');
      } else if (node.type === 'output') {
        addLog(`[Output: ${label}] Document stored. Response flushed: "${node.data.outputSchema || 'DefaultSchema'}"`, 'success');
      }

      const nextCompleted = [...completed, currentNodeId];
      setCompletedNodeIds(nextCompleted);

      // Find next targets
      const nextQueue = [...remainingQueue];
      const outgoingEdges = edges.filter((e) => e.source === currentNodeId);

      if (node.type === 'condition') {
        // Evaluate condition node branches
        const b1 = outgoingEdges.find((e) => e.data?.branch === 'branch1');
        const b2 = outgoingEdges.find((e) => e.data?.branch === 'branch2');

        // Mock evaluation choice
        const decision = Math.random() > 0.4 ? 'branch1' : 'branch2';
        const chosenEdge = decision === 'branch1' ? b1 : b2;

        if (chosenEdge) {
          addLog(`[Condition: ${label}] Directed execution path via branch: ${decision} (Target ID: ${chosenEdge.target})`, 'info');
          if (!nextQueue.includes(chosenEdge.target) && !nextCompleted.includes(chosenEdge.target)) {
            nextQueue.push(chosenEdge.target);
          }
        } else {
          // Fallback to any branch if preferred is missing
          const fallback = b1 || b2;
          if (fallback) {
            addLog(`[Condition: ${label}] Chosen branch was empty. Routing via fallback edge.`, 'warning');
            if (!nextQueue.includes(fallback.target) && !nextCompleted.includes(fallback.target)) {
              nextQueue.push(fallback.target);
            }
          } else {
            addLog(`[Condition: ${label}] Failed to find valid branch targets. Execution stopped.`, 'error');
            setSimStatus('failed');
            return;
          }
        }
      } else {
        // Plain connections
        outgoingEdges.forEach((edge) => {
          if (edge.data?.condition) {
            addLog(`[Routing: ${label}] Found edge condition: "${edge.data.condition}"`, 'text');
          }
          if (!nextQueue.includes(edge.target) && !nextCompleted.includes(edge.target)) {
            nextQueue.push(edge.target);
          }
        });
      }

      runNextSimulationStep(nextQueue, nextCompleted);
    }, node.data.timeoutMs && node.data.timeoutMs > 0 ? node.data.timeoutMs : 1500);
  };

  const stopSimulation = () => {
    if (simulationTimeoutRef.current) {
      clearTimeout(simulationTimeoutRef.current);
    }
    setSimStatus('idle');
    setSimulatingNodeId(null);
    addLog("Simulation terminated manually by user.", 'warning');
  };

  const clearLogs = () => {
    setLogs([]);
  };

  // Find selected elements
  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || null;
  const selectedEdge = edges.find((e) => e.id === selectedEdgeId) || null;

  const styledEdges = edges.map((edge) => applyEdgeStyle(edge));

  // Add styles for simulating states inside the nodes list dynamically
  const styledNodes = nodes.map((node) => {
    let className = '';
    if (node.id === simulatingNodeId) {
      className = 'node-simulating';
    } else if (completedNodeIds.includes(node.id)) {
      className = 'node-completed';
    }
    return {
      ...node,
      className: `${node.className || ''} ${className}`.trim(),
    };
  });

  return (
    <div className="app-container">
      <Header
        nodes={nodes}
        edges={edges}
        onReset={handleReset}
        onLoadTemplate={handleLoadTemplate}
        onSave={handleSave}
        lastSavedAt={lastSavedAt}
        onUndo={undo}
        onRedo={redo}
        canUndo={undoStack.length > 0}
        canRedo={redoStack.length > 0}
      />
      <div className="main-content">
        <Sidebar
          onLoadTemplate={handleLoadTemplate}
          onAddNode={onAddNodeDirectly}
        />

        <div className="canvas-container" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={styledNodes}
            edges={styledEdges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setReactFlowInstance}
            onDrop={onDrop}
            onDragOver={onDragOver}
            nodeTypes={nodeTypes}
            onSelectionChange={onSelectionChange}
            fitView
          >
            <Background color="#334155" gap={16} size={1} />
            <Controls />
            <MiniMap
              nodeColor={(node) => {
                switch (node.type) {
                  case 'input': return 'var(--color-input)';
                  case 'agent': return 'var(--color-agent)';
                  case 'condition': return 'var(--color-condition)';
                  case 'tool': return 'var(--color-tool)';
                  case 'output': return 'var(--color-output)';
                  default: return '#64748b';
                }
              }}
              maskColor="rgba(8, 12, 20, 0.7)"
            />
          </ReactFlow>
        </div>

        <Inspector
          selectedNode={selectedNode}
          selectedEdge={selectedEdge}
          onUpdateNode={onUpdateNode}
          onUpdateEdge={onUpdateEdge}
        />

        <Simulator
          logs={logs}
          status={simStatus}
          onStartSimulation={startSimulation}
          onStopSimulation={stopSimulation}
          onClearLogs={clearLogs}
        />
      </div>
    </div>
  );
};

export default function App() {
  return (
    <ReactFlowProvider>
      <FlowBuilder />
    </ReactFlowProvider>
  );
}

import type { Node, Edge } from 'reactflow';
import type { RFNodeData, RFEdgeData } from '../types';

const STORAGE_KEY = 'lyzr-workflow-draft';

export interface WorkflowDraft {
  nodes: Node<RFNodeData>[];
  edges: Edge<RFEdgeData>[];
  savedAt: string;
}

function isValidDraft(data: unknown): data is WorkflowDraft {
  if (!data || typeof data !== 'object') return false;
  const draft = data as WorkflowDraft;
  return Array.isArray(draft.nodes) && Array.isArray(draft.edges);
}

export function saveWorkflow(
  nodes: Node<RFNodeData>[],
  edges: Edge<RFEdgeData>[]
): string {
  const draft: WorkflowDraft = {
    nodes,
    edges,
    savedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    throw new Error('Could not save workflow. Browser storage may be full or unavailable.');
  }
  return draft.savedAt;
}

export function loadWorkflow(): WorkflowDraft | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isValidDraft(parsed)) {
      clearWorkflow();
      return null;
    }
    return parsed;
  } catch {
    clearWorkflow();
    return null;
  }
}

export function clearWorkflow(): void {
  localStorage.removeItem(STORAGE_KEY);
}

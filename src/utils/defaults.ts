import type { RFNodeData, RFEdgeData } from '../types';

export const DEFAULT_NODE_DATA: Partial<RFNodeData> = {
  shape: 'rounded',
  retryCount: 0,
  timeoutMs: 1500,
  portConfig: {
    showTarget: true,
    showSource: true,
  },
};

export const DEFAULT_EDGE_DATA: RFEdgeData = {
  pathType: 'bezier',
  arrowStyle: 'arrowclosed',
  arrowDirection: 'forward',
  edgeKind: 'default',
  animated: true,
};

export function mergeNodeDefaults(data: Partial<RFNodeData>): RFNodeData {
  return {
    ...DEFAULT_NODE_DATA,
    ...data,
    portConfig: {
      ...DEFAULT_NODE_DATA.portConfig,
      ...data.portConfig,
    },
  } as RFNodeData;
}

export function mergeEdgeDefaults(data: Partial<RFEdgeData> = {}): RFEdgeData {
  return { ...DEFAULT_EDGE_DATA, ...data };
}

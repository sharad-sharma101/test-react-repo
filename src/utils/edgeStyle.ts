import { MarkerType } from 'reactflow';
import type { Edge } from 'reactflow';
import type { RFEdgeData, EdgeKind } from '../types';
import { DEFAULT_EDGE_DATA } from './defaults';

export const EDGE_KIND_COLORS: Record<EdgeKind, string> = {
  default: '#64748b',
  success: '#10b981',
  error: '#ef4444',
  warning: '#f59e0b',
  data: '#3b82f6',
  control: '#8b5cf6',
};

export function getEdgeStrokeColor(data?: RFEdgeData): string {
  if (!data?.edgeKind) return EDGE_KIND_COLORS.default;
  return EDGE_KIND_COLORS[data.edgeKind] ?? EDGE_KIND_COLORS.default;
}

export function applyEdgeStyle(edge: Edge<RFEdgeData>): Edge<RFEdgeData> {
  const data = { ...DEFAULT_EDGE_DATA, ...edge.data };
  const stroke = getEdgeStrokeColor(data);

  let type = edge.type;
  if (data.pathType === 'straight') type = 'straight';
  else if (data.pathType === 'step') type = 'step';
  else if (data.pathType === 'smoothstep') type = 'smoothstep';
  else if (data.pathType === 'bezier') type = 'default';

  const markerConfig =
    data.arrowStyle !== 'none'
      ? {
          type: data.arrowStyle === 'arrowclosed' ? MarkerType.ArrowClosed : MarkerType.Arrow,
          color: stroke,
          width: 20,
          height: 20,
        }
      : null;

  const markerEnd =
    markerConfig && data.arrowDirection !== 'backward'
      ? markerConfig
      : undefined;
  const markerStart =
    markerConfig && (data.arrowDirection === 'backward' || data.arrowDirection === 'both')
      ? markerConfig
      : undefined;

  const label = data.label ?? data.branch ?? edge.label;

  return {
    ...edge,
    type,
    label,
    animated: data.animated ?? edge.animated ?? true,
    style: {
      ...edge.style,
      stroke,
      strokeWidth: 2,
    },
    markerEnd,
    markerStart,
  };
}

import {
  Play,
  Bot,
  GitFork,
  Wrench,
  LogOut,
  Zap,
  Database,
  Globe,
  Mail,
  Settings,
  Cpu,
  Shield,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { NodeIcon } from '../types';

export const NODE_ICON_MAP: Record<NodeIcon, LucideIcon> = {
  play: Play,
  bot: Bot,
  gitfork: GitFork,
  wrench: Wrench,
  logout: LogOut,
  zap: Zap,
  database: Database,
  globe: Globe,
  mail: Mail,
  settings: Settings,
  cpu: Cpu,
  shield: Shield,
};

export const NODE_ICON_OPTIONS: { value: NodeIcon; label: string }[] = [
  { value: 'play', label: 'Play' },
  { value: 'bot', label: 'Bot' },
  { value: 'gitfork', label: 'Branch' },
  { value: 'wrench', label: 'Wrench' },
  { value: 'logout', label: 'Output' },
  { value: 'zap', label: 'Zap' },
  { value: 'database', label: 'Database' },
  { value: 'globe', label: 'Globe' },
  { value: 'mail', label: 'Mail' },
  { value: 'settings', label: 'Settings' },
  { value: 'cpu', label: 'CPU' },
  { value: 'shield', label: 'Shield' },
];

export function getNodeIcon(icon?: NodeIcon): LucideIcon | null {
  if (!icon) return null;
  return NODE_ICON_MAP[icon] ?? null;
}

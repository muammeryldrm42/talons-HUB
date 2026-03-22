export type Tier = 'free' | 'connect' | 'pro';

export type AgentCategory =
  | 'writing'
  | 'code'
  | 'analysis'
  | 'crypto'
  | 'education'
  | 'productivity'
  | 'creative'
  | 'design'
  | 'social'
  | 'lifestyle'
  | 'image'
  | 'audio';

export interface Agent {
  id: string;
  name: string;
  description: string;
  category: AgentCategory;
  tier: Tier;
  icon: string;
  systemPrompt: string;
  model?: string;
  provider?: string;
  tags: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  agentId?: string;
}

export interface Conversation {
  id: string;
  agentId: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export interface ProviderConfig {
  id: string;
  name: string;
  tier: Tier;
  baseUrl?: string;
  models: string[];
  requiresKey: boolean;
}

export interface UserKeys {
  [providerId: string]: string;
}

export const CATEGORY_INFO: Record<AgentCategory, { label: string; icon: string; color: string }> = {
  writing: { label: 'Writing', icon: '✍️', color: '#F59E0B' },
  code: { label: 'Code', icon: '💻', color: '#3B82F6' },
  analysis: { label: 'Analysis', icon: '📊', color: '#8B5CF6' },
  crypto: { label: 'Crypto', icon: '₿', color: '#F97316' },
  education: { label: 'Education', icon: '🎓', color: '#10B981' },
  productivity: { label: 'Productivity', icon: '⚡', color: '#EC4899' },
  creative: { label: 'Creative', icon: '🎭', color: '#6366F1' },
  design: { label: 'Design', icon: '🎨', color: '#14B8A6' },
  social: { label: 'Social Media', icon: '📱', color: '#EF4444' },
  lifestyle: { label: 'Lifestyle', icon: '🌿', color: '#84CC16' },
  image: { label: 'Image Gen', icon: '🖼️', color: '#D946EF' },
  audio: { label: 'Audio', icon: '🔊', color: '#0EA5E9' },
};

export const TIER_INFO: Record<Tier, { label: string; icon: string; color: string; description: string }> = {
  free: {
    label: 'Talons Free',
    icon: '🟢',
    color: '#22C55E',
    description: 'No login, no key — instant AI',
  },
  connect: {
    label: 'Talons Connect',
    icon: '🔵',
    color: '#3B82F6',
    description: '500+ models via Puter',
  },
  pro: {
    label: 'Talons Pro',
    icon: '🟡',
    color: '#EAB308',
    description: 'Bring your own API key',
  },
};

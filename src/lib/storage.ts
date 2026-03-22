'use client';

const PREFIX = 'talons_hub_';

export function getItem<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const val = localStorage.getItem(PREFIX + key);
    return val ? JSON.parse(val) : fallback;
  } catch {
    return fallback;
  }
}

export function setItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {}
}

export function removeItem(key: string): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(PREFIX + key);
}

// User API keys
export function getUserKeys(): Record<string, string> {
  return getItem('user_keys', {});
}

export function setUserKey(providerId: string, key: string): void {
  const keys = getUserKeys();
  keys[providerId] = key;
  setItem('user_keys', keys);
}

export function removeUserKey(providerId: string): void {
  const keys = getUserKeys();
  delete keys[providerId];
  setItem('user_keys', keys);
}

// Selected tier
export function getSelectedTier(): string {
  return getItem('selected_tier', 'free');
}

export function setSelectedTier(tier: string): void {
  setItem('selected_tier', tier);
}

// Favorite agents
export function getFavorites(): string[] {
  return getItem('favorites', []);
}

export function toggleFavorite(agentId: string): string[] {
  const favs = getFavorites();
  const idx = favs.indexOf(agentId);
  if (idx >= 0) favs.splice(idx, 1);
  else favs.push(agentId);
  setItem('favorites', favs);
  return favs;
}

// Agent usage counter
export function incrementUsage(agentId: string): number {
  const usage = getItem<Record<string, number>>('usage', {});
  usage[agentId] = (usage[agentId] || 0) + 1;
  setItem('usage', usage);
  return usage[agentId];
}

export function getUsage(): Record<string, number> {
  return getItem('usage', {});
}

// Chat history
export function getChatHistory(agentId: string): { role: string; content: string }[] {
  return getItem(`chat_${agentId}`, []);
}

export function saveChatHistory(agentId: string, messages: { role: string; content: string }[]): void {
  setItem(`chat_${agentId}`, messages.slice(-100)); // keep last 100 messages
}

export function clearChatHistory(agentId: string): void {
  removeItem(`chat_${agentId}`);
}

// Theme
export function getTheme(): 'dark' | 'light' {
  return getItem('theme', 'dark') as 'dark' | 'light';
}

export function setTheme(theme: 'dark' | 'light'): void {
  setItem('theme', theme);
}

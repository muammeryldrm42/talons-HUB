'use client';

import { useState, useMemo } from 'react';
import { agents } from '@/data/agents';
import { Agent, Tier, TIER_INFO, CATEGORY_INFO, AgentCategory } from '@/lib/types';

interface SidebarProps {
  selectedTier: Tier;
  setSelectedTier: (t: Tier) => void;
  selectedAgent: Agent | null;
  setSelectedAgent: (a: Agent) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({
  selectedTier, setSelectedTier,
  selectedAgent, setSelectedAgent,
  favorites, onToggleFavorite,
  isOpen, onClose,
}: SidebarProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<AgentCategory | 'all' | 'favorites'>('all');

  const filteredAgents = useMemo(() => {
    let list = agents;

    // Filter by tier
    if (selectedTier !== 'pro') {
      list = list.filter(a => a.tier === selectedTier || a.tier === 'free');
    }

    // Filter by category
    if (selectedCategory === 'favorites') {
      list = list.filter(a => favorites.includes(a.id));
    } else if (selectedCategory !== 'all') {
      list = list.filter(a => a.category === selectedCategory);
    }

    // Search
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(a =>
        a.name.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.tags.some(t => t.includes(q))
      );
    }

    return list;
  }, [selectedTier, selectedCategory, search, favorites]);

  const categories = Object.entries(CATEGORY_INFO);

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={onClose} />
      )}

      <aside
        className={`
          fixed lg:relative z-50 lg:z-auto
          w-[300px] h-full flex flex-col
          border-r transition-transform duration-300
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}
      >
        {/* Logo */}
        <div className="p-4 border-b" style={{ borderColor: 'var(--border-color)' }}>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg font-bold"
              style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)', color: '#000' }}>
              T
            </div>
            <div>
              <h1 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>Talons Hub</h1>
              <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{agents.length} agents • 500+ models</p>
            </div>
          </div>
        </div>

        {/* Tier Selector */}
        <div className="p-3 border-b" style={{ borderColor: 'var(--border-color)' }}>
          <p className="text-[10px] uppercase tracking-wider mb-2 font-semibold" style={{ color: 'var(--text-muted)' }}>Tier</p>
          <div className="flex gap-1.5">
            {(Object.entries(TIER_INFO) as [Tier, typeof TIER_INFO.free][]).map(([key, info]) => (
              <button
                key={key}
                onClick={() => setSelectedTier(key)}
                className="flex-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-all"
                style={{
                  background: selectedTier === key ? info.color + '20' : 'transparent',
                  color: selectedTier === key ? info.color : 'var(--text-muted)',
                  border: `1px solid ${selectedTier === key ? info.color + '40' : 'var(--border-color)'}`,
                }}
              >
                {info.icon} {info.label.replace('Talons ', '')}
              </button>
            ))}
          </div>
          <p className="text-[10px] mt-1.5" style={{ color: 'var(--text-muted)' }}>
            {TIER_INFO[selectedTier].description}
          </p>
        </div>

        {/* Search */}
        <div className="px-3 pt-3">
          <input
            type="text"
            placeholder="Search agents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3 py-2 rounded-lg text-sm outline-none transition-all"
            style={{
              background: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-color)',
            }}
          />
        </div>

        {/* Categories */}
        <div className="px-3 pt-2 pb-1 flex gap-1 flex-wrap">
          <button
            onClick={() => setSelectedCategory('all')}
            className="px-2 py-0.5 rounded-md text-[10px] font-medium transition-all"
            style={{
              background: selectedCategory === 'all' ? 'var(--accent)' : 'var(--bg-tertiary)',
              color: selectedCategory === 'all' ? '#000' : 'var(--text-secondary)',
            }}
          >
            All
          </button>
          <button
            onClick={() => setSelectedCategory('favorites')}
            className="px-2 py-0.5 rounded-md text-[10px] font-medium transition-all"
            style={{
              background: selectedCategory === 'favorites' ? 'var(--accent-yellow)' : 'var(--bg-tertiary)',
              color: selectedCategory === 'favorites' ? '#000' : 'var(--text-secondary)',
            }}
          >
            ⭐ Favs
          </button>
          {categories.map(([key, info]) => (
            <button
              key={key}
              onClick={() => setSelectedCategory(key as AgentCategory)}
              className="px-2 py-0.5 rounded-md text-[10px] font-medium transition-all"
              style={{
                background: selectedCategory === key ? info.color + '30' : 'var(--bg-tertiary)',
                color: selectedCategory === key ? info.color : 'var(--text-secondary)',
              }}
            >
              {info.icon} {info.label}
            </button>
          ))}
        </div>

        {/* Agent List */}
        <div className="flex-1 overflow-y-auto px-2 py-1">
          {filteredAgents.length === 0 && (
            <p className="text-center py-8 text-sm" style={{ color: 'var(--text-muted)' }}>
              No agents found
            </p>
          )}
          {filteredAgents.map((agent) => (
            <button
              key={agent.id}
              onClick={() => { setSelectedAgent(agent); onClose(); }}
              className="w-full flex items-start gap-2.5 p-2.5 rounded-lg mb-0.5 text-left transition-all group"
              style={{
                background: selectedAgent?.id === agent.id ? 'var(--bg-hover)' : 'transparent',
              }}
            >
              <span className="text-lg flex-shrink-0 mt-0.5">{agent.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[13px] font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                    {agent.name}
                  </span>
                  <span className="text-[9px] px-1 rounded font-medium flex-shrink-0"
                    style={{
                      background: TIER_INFO[agent.tier].color + '20',
                      color: TIER_INFO[agent.tier].color,
                    }}>
                    {TIER_INFO[agent.tier].icon}
                  </span>
                </div>
                <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                  {agent.description}
                </p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); onToggleFavorite(agent.id); }}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-sm flex-shrink-0"
              >
                {favorites.includes(agent.id) ? '⭐' : '☆'}
              </button>
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3 border-t text-center" style={{ borderColor: 'var(--border-color)' }}>
          <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
            Talons Protocol • v2.0
          </p>
        </div>
      </aside>
    </>
  );
}

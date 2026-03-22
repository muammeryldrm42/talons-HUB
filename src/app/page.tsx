'use client';

import { useState, useEffect } from 'react';
import Script from 'next/script';
import Sidebar from '@/components/Sidebar';
import ChatArea from '@/components/ChatArea';
import SettingsModal from '@/components/SettingsModal';
import { Agent, Tier } from '@/lib/types';
import { getSelectedTier, setSelectedTier as saveTier, getFavorites, toggleFavorite as toggleFav, getTheme, setTheme } from '@/lib/storage';

export default function Home() {
  const [selectedTier, setSelectedTier] = useState<Tier>('free');
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [theme, setThemeState] = useState<'dark' | 'light'>('dark');

  // Load from localStorage
  useEffect(() => {
    setSelectedTier(getSelectedTier() as Tier);
    setFavorites(getFavorites());
    const t = getTheme();
    setThemeState(t);
    document.documentElement.className = t;
  }, []);

  const handleTierChange = (tier: Tier) => {
    setSelectedTier(tier);
    saveTier(tier);
  };

  const handleToggleFavorite = (id: string) => {
    const newFavs = toggleFav(id);
    setFavorites(newFavs);
  };

  const handleThemeToggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setThemeState(next);
    setTheme(next);
    document.documentElement.className = next;
  };

  return (
    <>
      {/* Puter.js for Connect tier */}
      <Script src="https://js.puter.com/v2/" strategy="lazyOnload" />

      <div className="h-screen flex" style={{ background: 'var(--bg-primary)' }}>
        {/* Sidebar */}
        <Sidebar
          selectedTier={selectedTier}
          setSelectedTier={handleTierChange}
          selectedAgent={selectedAgent}
          setSelectedAgent={setSelectedAgent}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main Area */}
        <main className="flex-1 flex flex-col h-full relative">
          {/* Top bar with theme toggle */}
          <div className="absolute top-3 right-3 z-10 flex gap-2">
            <button
              onClick={handleThemeToggle}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
              style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: 'var(--text-muted)' }}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
              style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: 'var(--text-muted)' }}
            >
              ⚙️
            </button>
          </div>

          <ChatArea
            agent={selectedAgent}
            tier={selectedTier}
            onMenuClick={() => setSidebarOpen(true)}
            onSettingsClick={() => setSettingsOpen(true)}
          />
        </main>
      </div>

      {/* Settings Modal */}
      <SettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}

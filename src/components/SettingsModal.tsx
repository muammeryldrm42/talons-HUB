'use client';

import { useState, useEffect } from 'react';
import { PROVIDERS } from '@/lib/providers';
import { getUserKeys, setUserKey, removeUserKey } from '@/lib/storage';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [showKey, setShowKey] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) setKeys(getUserKeys());
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = (providerId: string, value: string) => {
    if (value.trim()) {
      setUserKey(providerId, value.trim());
      setKeys(prev => ({ ...prev, [providerId]: value.trim() }));
    } else {
      removeUserKey(providerId);
      setKeys(prev => { const n = { ...prev }; delete n[providerId]; return n; });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div
        className="relative w-full max-w-lg max-h-[80vh] rounded-2xl overflow-hidden flex flex-col animate-fadeIn"
        style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: 'var(--border-color)' }}>
          <div>
            <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>🟡 Talons Pro — API Keys</h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Add your API keys for direct provider access. Keys are stored locally.
            </p>
          </div>
          <button onClick={onClose} className="text-xl px-2" style={{ color: 'var(--text-muted)' }}>×</button>
        </div>

        {/* Provider List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {PROVIDERS.map((provider) => (
            <div key={provider.id} className="rounded-xl p-4" style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)' }}>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{provider.name}</span>
                  <span className="text-[10px] ml-2 px-1.5 py-0.5 rounded" style={{
                    background: keys[provider.id] ? '#22c55e20' : 'var(--bg-hover)',
                    color: keys[provider.id] ? '#22c55e' : 'var(--text-muted)',
                  }}>
                    {keys[provider.id] ? '● Connected' : '○ Not set'}
                  </span>
                </div>
                <a
                  href={provider.keyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] underline"
                  style={{ color: 'var(--accent-blue)' }}
                >
                  Get key →
                </a>
              </div>
              <div className="flex gap-2">
                <input
                  type={showKey === provider.id ? 'text' : 'password'}
                  placeholder={`Enter ${provider.name} API key...`}
                  value={keys[provider.id] || ''}
                  onChange={(e) => setKeys(prev => ({ ...prev, [provider.id]: e.target.value }))}
                  onBlur={(e) => handleSave(provider.id, e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg text-xs outline-none"
                  style={{
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-color)',
                  }}
                />
                <button
                  onClick={() => setShowKey(showKey === provider.id ? null : provider.id)}
                  className="px-2 text-xs rounded-lg"
                  style={{ background: 'var(--bg-hover)', color: 'var(--text-muted)' }}
                >
                  {showKey === provider.id ? '🙈' : '👁️'}
                </button>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {provider.models.map(m => (
                  <span key={m.id} className="text-[9px] px-1.5 py-0.5 rounded"
                    style={{ background: 'var(--bg-hover)', color: 'var(--text-muted)' }}>
                    {m.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 border-t text-center" style={{ borderColor: 'var(--border-color)' }}>
          <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
            🔒 Keys stored in localStorage only. Never sent to our servers.
          </p>
        </div>
      </div>
    </div>
  );
}

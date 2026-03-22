'use client';

import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Agent, Tier, TIER_INFO, CATEGORY_INFO } from '@/lib/types';
import { sendChat } from '@/lib/chat-service';
import { getUserKeys, saveChatHistory, getChatHistory, clearChatHistory, incrementUsage } from '@/lib/storage';
import { POLLINATIONS_MODELS } from '@/lib/pollinations';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  imageUrl?: string;
  audioUrl?: string;
}

interface ChatAreaProps {
  agent: Agent | null;
  tier: Tier;
  onMenuClick: () => void;
  onSettingsClick: () => void;
}

export default function ChatArea({ agent, tier, onMenuClick, onSettingsClick }: ChatAreaProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState('openai');
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Load chat history when agent changes
  useEffect(() => {
    if (agent) {
      const history = getChatHistory(agent.id) as Message[];
      setMessages(history);
    } else {
      setMessages([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agent?.id]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 160) + 'px';
    }
  }, [input]);

  const handleSend = async () => {
    if (!input.trim() || !agent || loading) return;

    const userMsg: Message = { role: 'user', content: input.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    incrementUsage(agent.id);

    try {
      // Handle Puter (connect tier) client-side
      if (tier === 'connect') {
        const puter = (window as any).puter;
        if (!puter) {
          setMessages([...newMessages, { role: 'assistant', content: '❌ Puter.js not loaded. Please refresh the page.' }]);
          setLoading(false);
          return;
        }

        try {
          const response = await puter.ai.chat(input.trim(), { model: selectedModel });
          const text = typeof response === 'string' ? response : response?.message?.content || JSON.stringify(response);
          const assistantMsg: Message = { role: 'assistant', content: text };
          const final = [...newMessages, assistantMsg];
          setMessages(final);
          saveChatHistory(agent.id, final);
        } catch (err: any) {
          setMessages([...newMessages, { role: 'assistant', content: `❌ Puter error: ${err.message || 'Unknown error'}` }]);
        }
        setLoading(false);
        return;
      }

      // Free and Pro tiers
      const chatMessages = newMessages.map(m => ({ role: m.role, content: m.content }));
      const result = await sendChat({
        agent,
        messages: chatMessages,
        tier,
        userKeys: getUserKeys(),
        selectedModel: tier === 'pro' ? agent.model : selectedModel,
        selectedProvider: agent.provider,
      });

      if (result.error && result.error !== 'PUTER_CLIENT_SIDE') {
        setMessages([...newMessages, { role: 'assistant', content: `❌ ${result.error}` }]);
      } else {
        const assistantMsg: Message = {
          role: 'assistant',
          content: result.text,
          imageUrl: result.imageUrl,
          audioUrl: result.audioUrl,
        };
        const final = [...newMessages, assistantMsg];
        setMessages(final);
        saveChatHistory(agent.id, final);
      }
    } catch (err: any) {
      setMessages([...newMessages, { role: 'assistant', content: `❌ Error: ${err.message}` }]);
    }

    setLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClear = () => {
    if (agent) {
      clearChatHistory(agent.id);
      setMessages([]);
    }
  };

  // Empty state
  if (!agent) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">🦅</div>
          <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
            Talons Hub
          </h2>
          <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
            150+ AI agents, 500+ models, 3 tiers.
            <br />Select an agent from the sidebar to start.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            {Object.entries(TIER_INFO).map(([key, info]) => (
              <div key={key} className="px-4 py-2.5 rounded-xl text-xs" style={{ background: info.color + '15', border: `1px solid ${info.color}30` }}>
                <span className="font-semibold" style={{ color: info.color }}>{info.icon} {info.label}</span>
                <p className="mt-0.5" style={{ color: 'var(--text-muted)' }}>{info.description}</p>
              </div>
            ))}
          </div>
          <button
            onClick={onMenuClick}
            className="mt-6 px-4 py-2 rounded-lg text-sm font-medium lg:hidden"
            style={{ background: 'var(--accent)', color: '#000' }}
          >
            Browse Agents →
          </button>
        </div>
      </div>
    );
  }

  const tierColor = TIER_INFO[agent.tier].color;
  const catInfo = CATEGORY_INFO[agent.category];

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-secondary)' }}>
        <div className="flex items-center gap-3">
          <button onClick={onMenuClick} className="lg:hidden text-xl" style={{ color: 'var(--text-muted)' }}>☰</button>
          <span className="text-xl">{agent.icon}</span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{agent.name}</h2>
              <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold" style={{ background: tierColor + '20', color: tierColor }}>
                {TIER_INFO[agent.tier].label}
              </span>
              <span className="text-[9px] px-1.5 py-0.5 rounded" style={{ background: catInfo.color + '20', color: catInfo.color }}>
                {catInfo.icon} {catInfo.label}
              </span>
            </div>
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{agent.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Model Selector for Free tier */}
          {tier === 'free' && !agent.provider?.startsWith('pollinations-') && (
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="text-[11px] px-2 py-1 rounded-lg outline-none cursor-pointer"
              style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' }}
            >
              {POLLINATIONS_MODELS.map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          )}
          {tier === 'pro' && (
            <button onClick={onSettingsClick} className="text-xs px-3 py-1.5 rounded-lg font-medium"
              style={{ background: 'var(--accent-yellow)' + '20', color: 'var(--accent-yellow)', border: `1px solid var(--accent-yellow)30` }}>
              🔑 Keys
            </button>
          )}
          <button onClick={handleClear} className="text-xs px-2 py-1.5 rounded-lg" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-muted)' }}>
            🗑️
          </button>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-16">
            <span className="text-4xl block mb-3">{agent.icon}</span>
            <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
              Start a conversation with {agent.name}
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              {agent.description}
            </p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
            <div
              className={`max-w-[85%] lg:max-w-[75%] rounded-2xl px-4 py-3 ${msg.role === 'user' ? 'rounded-br-md' : 'rounded-bl-md'}`}
              style={{
                background: msg.role === 'user' ? 'var(--user-bubble)' : 'var(--bg-tertiary)',
                border: msg.role === 'user' ? 'none' : '1px solid var(--border-color)',
              }}
            >
              {msg.role === 'assistant' ? (
                <div className="markdown-body text-sm" style={{ color: 'var(--text-primary)' }}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                  {msg.imageUrl && (
                    <img src={msg.imageUrl} alt="Generated" className="mt-3 rounded-xl max-w-full" style={{ maxHeight: 400 }} />
                  )}
                  {msg.audioUrl && (
                    <audio controls className="mt-3 w-full">
                      <source src={msg.audioUrl} type="audio/mpeg" />
                    </audio>
                  )}
                </div>
              ) : (
                <p className="text-sm whitespace-pre-wrap" style={{ color: 'var(--text-primary)' }}>
                  {msg.content}
                </p>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start animate-fadeIn">
            <div className="rounded-2xl rounded-bl-md px-4 py-3"
              style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)' }}>
              <div className="flex gap-1.5 py-1">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-t" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-secondary)' }}>
        <div className="flex gap-2 items-end max-w-4xl mx-auto">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Message ${agent.name}...`}
            rows={1}
            className="flex-1 px-4 py-3 rounded-xl text-sm outline-none resize-none"
            style={{
              background: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-color)',
              maxHeight: '160px',
            }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="px-4 py-3 rounded-xl text-sm font-semibold transition-all disabled:opacity-40"
            style={{ background: 'var(--accent)', color: '#000' }}
          >
            {loading ? '...' : '↑'}
          </button>
        </div>
        <p className="text-center text-[10px] mt-2" style={{ color: 'var(--text-muted)' }}>
          Shift+Enter for new line • {TIER_INFO[tier].icon} {TIER_INFO[tier].label}
        </p>
      </div>
    </div>
  );
}

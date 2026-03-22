import { pollinationsChat, pollinationsImageUrl, pollinationsTTS } from './pollinations';
import { byokChat } from './providers';
import { Agent, Tier } from './types';

export interface ChatRequest {
  agent: Agent;
  messages: { role: string; content: string }[];
  tier: Tier;
  userKeys?: Record<string, string>;
  selectedModel?: string;
  selectedProvider?: string;
}

export interface ChatResponse {
  text: string;
  imageUrl?: string;
  audioUrl?: string;
  error?: string;
}

export async function sendChat(req: ChatRequest): Promise<ChatResponse> {
  const { agent, messages, tier, userKeys, selectedModel, selectedProvider } = req;

  // Prepend system prompt
  const fullMessages = [
    { role: 'system', content: agent.systemPrompt },
    ...messages,
  ];

  try {
    // IMAGE GENERATION
    if (agent.provider === 'pollinations-image') {
      const lastMsg = messages[messages.length - 1]?.content || '';
      const imageUrl = pollinationsImageUrl(lastMsg);
      return { text: `Here's your generated image based on: "${lastMsg}"`, imageUrl };
    }

    // AUDIO/TTS
    if (agent.provider === 'pollinations-audio') {
      const lastMsg = messages[messages.length - 1]?.content || '';
      const audioUrl = await pollinationsTTS(lastMsg);
      return { text: `Audio generated for: "${lastMsg}"`, audioUrl };
    }

    // TIER: FREE — Pollinations
    if (tier === 'free') {
      const model = selectedModel || 'openai';
      const text = await pollinationsChat(fullMessages, model);
      return { text };
    }

    // TIER: CONNECT — Puter.js (handled client-side)
    if (tier === 'connect') {
      return { text: '', error: 'PUTER_CLIENT_SIDE' };
    }

    // TIER: PRO — BYOK
    if (tier === 'pro') {
      const providerId = selectedProvider || agent.provider || 'openai';
      const key = userKeys?.[providerId];
      if (!key) {
        return { text: '', error: `No API key set for ${providerId}. Go to settings to add your key.` };
      }
      const model = selectedModel || agent.model || '';
      const text = await byokChat(providerId, key, model, fullMessages);
      return { text };
    }

    return { text: '', error: 'Unknown tier' };
  } catch (error) {
    const msg = (error as Error).message;
    // Fallback: if Pollinations fails, try another model
    if (tier === 'free' && !msg.includes('fallback')) {
      try {
        const fallbackModel = selectedModel === 'openai' ? 'mistral' : 'openai';
        const text = await pollinationsChat(fullMessages, fallbackModel);
        return { text };
      } catch {
        return { text: '', error: `All providers failed: ${msg}` };
      }
    }
    return { text: '', error: msg };
  }
}

const POLLINATIONS_TEXT_URL = 'https://text.pollinations.ai';
const POLLINATIONS_IMAGE_URL = 'https://image.pollinations.ai/prompt';

export async function pollinationsChat(
  messages: { role: string; content: string }[],
  model: string = 'openai',
  onChunk?: (text: string) => void
): Promise<string> {
  const body = {
    messages,
    model,
    stream: false,
    jsonMode: false,
  };

  try {
    const res = await fetch(POLLINATIONS_TEXT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) throw new Error(`Pollinations error: ${res.status}`);

    const text = await res.text();
    if (onChunk) onChunk(text);
    return text;
  } catch (error) {
    throw new Error(`Pollinations failed: ${(error as Error).message}`);
  }
}

export function pollinationsImageUrl(prompt: string, width = 1024, height = 1024, model = 'flux'): string {
  const encoded = encodeURIComponent(prompt);
  return `${POLLINATIONS_IMAGE_URL}/${encoded}?width=${width}&height=${height}&model=${model}&nologo=true`;
}

export async function pollinationsTTS(text: string, voice = 'nova'): Promise<string> {
  const encoded = encodeURIComponent(text);
  return `https://gen.pollinations.ai/audio/${encoded}?voice=${voice}`;
}

export const POLLINATIONS_MODELS = [
  { id: 'openai', name: 'GPT-4o (via Pollinations)', provider: 'pollinations' },
  { id: 'openai-large', name: 'GPT-4 Large', provider: 'pollinations' },
  { id: 'claude', name: 'Claude (via Pollinations)', provider: 'pollinations' },
  { id: 'gemini', name: 'Gemini (via Pollinations)', provider: 'pollinations' },
  { id: 'deepseek', name: 'DeepSeek V3 (via Pollinations)', provider: 'pollinations' },
  { id: 'deepseek-r1', name: 'DeepSeek R1', provider: 'pollinations' },
  { id: 'qwen-coder', name: 'Qwen3-Coder', provider: 'pollinations' },
  { id: 'llama', name: 'Llama (via Pollinations)', provider: 'pollinations' },
  { id: 'mistral', name: 'Mistral (via Pollinations)', provider: 'pollinations' },
  { id: 'unity', name: 'Unity', provider: 'pollinations' },
  { id: 'midijourney', name: 'Midijourney', provider: 'pollinations' },
  { id: 'rtist', name: 'Rtist', provider: 'pollinations' },
  { id: 'searchgpt', name: 'SearchGPT', provider: 'pollinations' },
  { id: 'evil', name: 'Evil Mode', provider: 'pollinations' },
  { id: 'p1', name: 'Pollinations 1', provider: 'pollinations' },
];

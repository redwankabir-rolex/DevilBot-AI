import { AIProvider, Message } from '../types';
import { getBuiltInResponse, KALI_TOOLS } from '../data/knowledge';

export const AI_PROVIDERS: AIProvider[] = [
  { id: 'builtin', name: 'ROLEX Built-in', description: 'Offline knowledge base — no API key needed', requiresKey: false, freeModels: ['rolex-v1'], defaultModel: 'rolex-v1' },
  { id: 'openrouter', name: 'OpenRouter', description: 'Free models (Gemma, Llama, Mistral)', requiresKey: true, freeModels: ['google/gemma-2-9b-it:free', 'meta-llama/llama-3.1-8b-instruct:free', 'mistralai/mistral-7b-instruct:free'], defaultModel: 'google/gemma-2-9b-it:free' },
  { id: 'groq', name: 'Groq', description: 'Ultra-fast free inference', requiresKey: true, freeModels: ['llama-3.1-8b-instant', 'llama-3.2-3b-preview', 'gemma2-9b-it'], defaultModel: 'llama-3.1-8b-instant' },
  { id: 'together', name: 'Together AI', description: 'Free open-source models', requiresKey: true, freeModels: ['meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo', 'mistralai/Mixtral-8x7B-Instruct-v0.1'], defaultModel: 'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo' },
];

const SYS = `You are the AI assistant for Lab of ROLEX, an elite coding assistant specialized in cybersecurity, Kali Linux, and programming. You have deep expertise in Kali tools, pentesting, Python, Bash, C, JS, reverse engineering, exploit development, and secure coding. Be sharp, knowledgeable, and slightly wicked. Format with markdown and code blocks.`;

interface AIResp { choices?: { message: { content: string } }[]; error?: { message: string }; }

async function callAPI(url: string, messages: object[], model: string, key: string, extra: Record<string,string> = {}): Promise<string> {
  const r = await fetch(url, { method: 'POST', headers: { 'Authorization': `Bearer ${key}`, 'Content-Type': 'application/json', ...extra }, body: JSON.stringify({ model, messages, max_tokens: 4096, temperature: 0.7 }) });
  if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(e.error?.message || `HTTP ${r.status}`); }
  const d: AIResp = await r.json();
  return d.choices?.[0]?.message?.content || 'No response';
}

export async function queryAI(messages: Message[], providerId: string, model: string, apiKey: string): Promise<string> {
  const last = messages.filter(m => m.role === 'user').pop();
  if (last) {
    const bi = getBuiltInResponse(last.content);
    if (bi) return bi;
  }
  if (providerId === 'builtin') return defaultResponse(last?.content || '');
  if (!apiKey) return '⚠️ **API Key Required**\n\nConfigure in Settings (⚙️). Built-in Kali knowledge still available offline.';
  const apiMsgs = [{ role: 'system', content: SYS }, ...messages.map(m => ({ role: m.role, content: m.content }))];
  try {
    switch (providerId) {
      case 'openrouter': return await callAPI('https://openrouter.ai/api/v1/chat/completions', apiMsgs, model, apiKey, { 'HTTP-Referer': 'https://rolex-lab.app' });
      case 'groq': return await callAPI('https://api.groq.com/openai/v1/chat/completions', apiMsgs, model, apiKey);
      case 'together': return await callAPI('https://api.together.xyz/v1/chat/completions', apiMsgs, model, apiKey);
      default: return defaultResponse(last?.content || '');
    }
  } catch (e) { return `❌ **API Error:** ${e instanceof Error ? e.message : 'Unknown'}\n\nTry a different provider or use built-in knowledge.`; }
}

function defaultResponse(query: string): string {
  const q = query.toLowerCase();
  if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
    return `## 😈 Welcome to Lab of ROLEX\n\nI'm your dark-side coding companion. I specialize in:\n\n- 🐉 **Kali Linux** tools & pentesting\n- 💻 **Multi-language coding**\n- 🐛 **Debugging** & error fixing\n- 🔒 **Security auditing**\n\nAsk me anything! Try:\n- "How do I use nmap?"\n- "Debug my code"\n- "Show privilege escalation methods"\n\n🔗 Connect an AI provider in Settings for unlimited help!`;
  }
  const cats = [...new Set(KALI_TOOLS.map(t => t.category))].length;
  return `## 😈 Lab of ROLEX\n\nI've analyzed your query. Here's what I can help with:\n\n### Built-in Knowledge\n- 🐉 **${KALI_TOOLS.length} Kali tools** across ${cats} categories\n- 🐛 **Error patterns** for Python, Bash, C\n- 📖 **Linux commands** reference\n- 🔥 **Security topics** (privesc, reverse shells)\n\n### For Advanced Help\nConnect a free AI provider in **Settings** (⚙️)\n\n### Try These\n- "How do I use nmap?"\n- "Fix IndentationError"\n- "List all Kali tools"\n- "Show reverse shells"`;
}

export function checkOnlineStatus(): Promise<boolean> {
  return new Promise(resolve => {
    const c = new AbortController();
    const t = setTimeout(() => { c.abort(); resolve(false); }, 5000);
    fetch('https://api.github.com/zen', { signal: c.signal }).then(() => { clearTimeout(t); resolve(true); }).catch(() => { clearTimeout(t); resolve(false); });
  });
}

import { useState, useRef, useEffect, useCallback } from 'react';
import { X, Send, Settings, Trash2, BookOpen, Terminal, Sparkles, ChevronDown, Maximize2, Minimize2, Monitor } from 'lucide-react';
import { MessageBubble } from './MessageBubble';
import { Settings as SettingsPanel } from './Settings';
import { ScreenMonitor } from './ScreenMonitor';
import { Message } from '../types';
import { queryAI } from '../services/ai';
import { QUICK_ACTIONS, KALI_TOOLS, CODE_TEMPLATES } from '../data/knowledge';
import type { ScreenAnalysis } from './ScreenMonitor';

interface Props {
  isOpen: boolean; onClose: () => void; messages: Message[]; onMessagesChange: (m: Message[]) => void;
  providerId: string; model: string; apiKey: string; isOnline: boolean;
  onProviderChange: (id: string) => void; onModelChange: (m: string) => void; onApiKeyChange: (k: string) => void;
  onToast: (m: string, t: 'info'|'success'|'error') => void;
}

const LANGS = ['Python','Bash','C','C++','JavaScript','TypeScript','Java','Go','Rust','Ruby','PHP','SQL','PowerShell'];

export function ChatPanel({ isOpen, onClose, messages, onMessagesChange, providerId, model, apiKey, isOnline, onProviderChange, onModelChange, onApiKeyChange, onToast }: Props) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showKali, setShowKali] = useState(false);
  const [showMonitor, setShowMonitor] = useState(false);
  const [lang, setLang] = useState('Python');
  const [expanded, setExpanded] = useState(false);
  const [kaliFilter, setKaliFilter] = useState('All');
  const [screenAnalysis, setScreenAnalysis] = useState<ScreenAnalysis | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
  useEffect(() => { if (isOpen && !loading) setTimeout(() => inputRef.current?.focus(), 100); }, [isOpen, loading]);

  const send = useCallback(async (content: string) => {
    if (!content.trim() || loading) return;
    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', content: content.trim(), timestamp: Date.now() };
    const newMsgs = [...messages, userMsg];
    onMessagesChange(newMsgs); setInput(''); setLoading(true);
    try {
      const resp = await queryAI(newMsgs, providerId, model, apiKey);
      onMessagesChange([...newMsgs, { id: crypto.randomUUID(), role: 'assistant', content: resp, timestamp: Date.now() }]);
    } catch {
      onMessagesChange([...newMsgs, { id: crypto.randomUUID(), role: 'assistant', content: '❌ Error getting response. Check connection/API key.', timestamp: Date.now() }]);
    } finally { setLoading(false); }
  }, [messages, loading, providerId, model, apiKey, onMessagesChange]);

  const handleKey = useCallback((e: React.KeyboardEvent) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); } }, [input, send]);

  if (!isOpen) return null;
  const w = expanded ? 'w-[95vw]' : 'w-[420px]';
  const h = expanded ? 'h-[90vh]' : 'h-[600px]';
  const cats = ['All', ...new Set(KALI_TOOLS.map(t => t.category))];
  const filtered = kaliFilter === 'All' ? KALI_TOOLS : KALI_TOOLS.filter(t => t.category === kaliFilter);

  return (
    <>
      <div className={`fixed bottom-5 right-5 z-40 ${w} ${h} flex flex-col bg-abyss-900/95 backdrop-blur-xl rounded-2xl border border-abyss-600/40 shadow-2xl shadow-black/60 animate-slide-up overflow-hidden`}>
        {/* Header */}
        <div className="flex items-center gap-1.5 px-3 py-2.5 bg-abyss-800/60 border-b border-abyss-700/40">
          <span className="text-base">😈</span>
          <div className="flex-1 min-w-0">
            <h1 className="text-xs font-bold text-abyss-100 truncate">Lab of ROLEX</h1>
            <p className="text-[9px] text-abyss-400">AI Coding Assistant</p>
          </div>
          <div className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] ${isOnline ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}><div className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-green-400' : 'bg-red-400'}`} />{isOnline ? 'Online' : 'Offline'}</div>
          {screenAnalysis && <div className="px-1.5 py-0.5 rounded-full text-[9px] bg-devil-500/10 text-devil-300"><Monitor size={9} className="inline" /> {screenAnalysis.summary.slice(0, 15)}</div>}
          <button onClick={() => setShowMonitor(!showMonitor)} className={`p-1 rounded transition-colors ${showMonitor ? 'bg-devil-600/30 text-devil-300' : 'hover:bg-abyss-700 text-abyss-400'}`}><Monitor size={13} /></button>
          <button onClick={() => setExpanded(!expanded)} className="p-1 rounded hover:bg-abyss-700 text-abyss-400">{expanded ? <Minimize2 size={13} /> : <Maximize2 size={13} />}</button>
          <button onClick={() => setShowKali(!showKali)} className={`p-1 rounded transition-colors ${showKali ? 'bg-devil-600/30 text-devil-300' : 'hover:bg-abyss-700 text-abyss-400'}`}><BookOpen size={13} /></button>
          <button onClick={() => onMessagesChange([])} className="p-1 rounded hover:bg-abyss-700 text-abyss-400"><Trash2 size={13} /></button>
          <button onClick={() => setShowSettings(true)} className="p-1 rounded hover:bg-abyss-700 text-abyss-400"><Settings size={13} /></button>
          <button onClick={onClose} className="p-1 rounded hover:bg-abyss-700 text-abyss-400"><X size={13} /></button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar */}
          {(showKali || showMonitor) && (
            <div className="w-64 flex-shrink-0 border-r border-abyss-700/40 overflow-y-auto bg-abyss-900/50 p-2.5 space-y-2 animate-fade-in">
              {showKali && (
                <>
                  <h3 className="text-[10px] font-bold text-devil-300 uppercase tracking-wider">🐉 Kali Tools</h3>
                  <select value={kaliFilter} onChange={e => setKaliFilter(e.target.value)} className="w-full px-2 py-1 rounded bg-abyss-800 border border-abyss-700/30 text-[10px] text-abyss-200 focus:outline-none">{cats.map(c => <option key={c} value={c}>{c}</option>)}</select>
                  {filtered.map(t => (
                    <button key={t.name} onClick={() => { send(`How do I use ${t.name}?`); setShowKali(false); }} className="w-full text-left p-1.5 rounded bg-abyss-800/50 hover:bg-abyss-700/50 border border-abyss-700/20 transition-all group">
                      <div className="text-[10px] font-mono font-bold text-devil-300 group-hover:text-devil-200">{t.name}</div>
                      <div className="text-[9px] text-abyss-400 line-clamp-1">{t.description}</div>
                    </button>
                  ))}
                </>
              )}
              {showMonitor && !showKali && (
                <>
                  <h3 className="text-[10px] font-bold text-devil-300 uppercase tracking-wider">👁️ Monitor</h3>
                  <ScreenMonitor onAnalysis={setScreenAnalysis} onToast={onToast} />
                  {screenAnalysis && (
                    <div className="space-y-1 mt-2">
                      {screenAnalysis.hasErrorLikeContent && <button onClick={() => send('I have an error on my screen. Help debug it.')} className="w-full text-left px-2 py-1.5 rounded bg-red-500/10 hover:bg-red-500/15 border border-red-500/20 text-[10px] text-red-300">🔴 Debug Screen Error</button>}
                      {screenAnalysis.hasCodeLikeContent && <button onClick={() => send('I\'m coding. Review my approach.')} className="w-full text-left px-2 py-1.5 rounded bg-blue-500/10 hover:bg-blue-500/15 border border-blue-500/20 text-[10px] text-blue-300">💻 Review Code</button>}
                      {screenAnalysis.hasTerminalContent && <button onClick={() => send('I\'m in a terminal. Help with commands.')} className="w-full text-left px-2 py-1.5 rounded bg-green-500/10 hover:bg-green-500/15 border border-green-500/20 text-[10px] text-green-300">⌨️ Terminal Help</button>}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Chat */}
          <div className="flex-1 flex flex-col min-w-0">
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4 animate-fade-in">
                  <div className="text-4xl">😈</div>
                  <div>
                    <h2 className="text-base font-bold text-abyss-100">Lab of ROLEX</h2>
                    <p className="text-xs text-abyss-400 mt-1">Your dark-side coding companion</p>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 w-full max-w-xs">
                    {QUICK_ACTIONS.slice(0, 6).map(a => (
                      <button key={a.id} onClick={() => { if (input.trim()) send(a.prompt + input); else { setInput(a.prompt); setTimeout(() => inputRef.current?.focus(), 50); } setShowActions(false); }} className="px-2 py-1.5 rounded-lg bg-abyss-800/60 hover:bg-abyss-700/60 border border-abyss-700/30 hover:border-devil-600/30 text-[10px] text-abyss-200 transition-all text-left">{a.label}</button>
                    ))}
                  </div>
                  <button onClick={() => setShowTemplates(!showTemplates)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-abyss-800/40 hover:bg-abyss-700/40 border border-abyss-700/20 text-[10px] text-abyss-300"><Terminal size={10} /> Templates <ChevronDown size={10} className={`transition-transform ${showTemplates ? 'rotate-180' : ''}`} /></button>
                  {showTemplates && (
                    <div className="w-full max-w-xs space-y-1 animate-slide-up">
                      {CODE_TEMPLATES.map((t, i) => (
                        <button key={i} onClick={() => { send(`Show me the ${t.name} template. ${t.description}`); setShowTemplates(false); }} className="w-full text-left px-2 py-1.5 rounded bg-abyss-800/30 hover:bg-abyss-700/30 border border-abyss-700/15 text-[10px]"><span className="text-devil-300 font-mono">{t.language}</span> <span className="text-abyss-300">— {t.name}</span></button>
                      ))}
                    </div>
                  )}
                  <button onClick={() => setShowMonitor(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-abyss-800/40 hover:bg-devil-600/15 border border-abyss-700/20 hover:border-devil-500/20 text-[10px] text-abyss-300 hover:text-devil-300"><Monitor size={12} /> Enable Screen Monitoring</button>
                  <p className="text-[9px] text-abyss-500">Privacy-first • Built-in Kali knowledge • Screen monitor • Works offline</p>
                </div>
              )}
              {messages.map(m => <MessageBubble key={m.id} message={m} />)}
              {loading && (
                <div className="flex gap-3 animate-fade-in">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center bg-gradient-to-br from-devil-600 to-devil-700 border border-devil-500/50"><span className="text-xs">😈</span></div>
                  <div className="bg-abyss-800/80 border border-abyss-700/50 rounded-2xl rounded-tl-sm px-3 py-2.5"><div className="flex gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-devil-400 typing-dot-1" /><div className="w-1.5 h-1.5 rounded-full bg-devil-400 typing-dot-2" /><div className="w-1.5 h-1.5 rounded-full bg-devil-400 typing-dot-3" /></div></div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Input */}
            <div className="p-2.5 border-t border-abyss-700/40 bg-abyss-800/40">
              <div className="flex gap-1.5 mb-1.5 overflow-x-auto pb-0.5">
                <button onClick={() => setShowActions(!showActions)} className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] transition-all flex-shrink-0 ${showActions ? 'bg-devil-600/30 text-devil-300 border border-devil-500/30' : 'bg-abyss-700/40 text-abyss-300 hover:bg-abyss-700/60 border border-abyss-700/20'}`}><Sparkles size={10} /> Actions</button>
                <select value={lang} onChange={e => setLang(e.target.value)} className="px-2 py-0.5 rounded bg-abyss-700/40 border border-abyss-700/20 text-[10px] text-abyss-300 focus:outline-none flex-shrink-0">{LANGS.map(l => <option key={l} value={l}>{l}</option>)}</select>
              </div>
              {showActions && (
                <div className="mb-1.5 grid grid-cols-4 gap-1 animate-slide-up">
                  {QUICK_ACTIONS.map(a => <button key={a.id} onClick={() => { if (input.trim()) send(a.prompt + input); else { setInput(a.prompt); setTimeout(() => inputRef.current?.focus(), 50); } setShowActions(false); }} className="px-1.5 py-1 rounded bg-abyss-700/40 hover:bg-devil-600/20 border border-abyss-700/20 hover:border-devil-600/30 text-[9px] text-abyss-300 hover:text-devil-300 transition-all text-center">{a.label}</button>)}
                </div>
              )}
              <div className="flex gap-1.5 items-end">
                <div className="flex-1 relative">
                  <textarea ref={inputRef} value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKey} placeholder={`Ask anything... (${lang})`} rows={1} className="w-full px-3 py-2 pr-12 rounded-xl bg-abyss-900/50 border border-abyss-700/30 text-sm text-abyss-100 placeholder-abyss-500 focus:outline-none focus:ring-1 focus:ring-devil-500/50 resize-none max-h-28 overflow-y-auto" style={{ minHeight: '38px' }} onInput={e => { const t = e.target as HTMLTextAreaElement; t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 112) + 'px'; }} />
                  <span className="absolute right-2.5 bottom-2.5 text-[9px] text-abyss-500">{lang}</span>
                </div>
                <button onClick={() => send(input)} disabled={!input.trim() || loading} className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all ${input.trim() && !loading ? 'bg-devil-600 hover:bg-devil-500 text-white shadow-md shadow-devil-500/20' : 'bg-abyss-700/40 text-abyss-500 cursor-not-allowed'}`}><Send size={15} /></button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <SettingsPanel isOpen={showSettings} onClose={() => setShowSettings(false)} providerId={providerId} model={model} apiKey={apiKey} isOnline={isOnline} onProviderChange={onProviderChange} onModelChange={onModelChange} onApiKeyChange={onApiKeyChange} />
    </>
  );
}

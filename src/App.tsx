import { useState, useCallback, useEffect, useRef } from 'react';
import { DevilIcon } from './components/DevilIcon';
import { ChatPanel } from './components/ChatPanel';
import { SplashScreen } from './components/SplashScreen';
import { NotificationToast, useToasts } from './components/NotificationToast';
import { Message } from './types';
import { checkOnlineStatus } from './services/ai';

const SK = { MSG: 'rolex_messages', PROV: 'rolex_provider', MODEL: 'rolex_model', KEY: 'rolex_apikey' };

function load<T>(k: string, fb: T): T { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : fb; } catch { return fb; } }
function save(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } }

export default function App() {
  const [splash, setSplash] = useState(true);
  const [isOnline, setIsOnline] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [newMsg, setNewMsg] = useState(false);
  const { toasts, addToast, dismissToast } = useToasts();
  const prevLen = useRef(0);

  const [messages, setMessages] = useState<Message[]>(() => load(SK.MSG, []));
  const [providerId, setProviderId] = useState(() => load(SK.PROV, 'builtin'));
  const [model, setModel] = useState(() => load(SK.MODEL, 'rolex-v1'));
  const [apiKey, setApiKey] = useState(() => load(SK.KEY, ''));

  useEffect(() => { save(SK.MSG, messages); }, [messages]);
  useEffect(() => { save(SK.PROV, providerId); }, [providerId]);
  useEffect(() => { save(SK.MODEL, model); }, [model]);
  useEffect(() => { save(SK.KEY, apiKey); }, [apiKey]);

  useEffect(() => {
    if (messages.length > prevLen.current && !chatOpen) {
      const last = messages[messages.length - 1];
      if (last.role === 'assistant') { addToast(last.content.replace(/[#*`_~]/g, '').replace(/\n/g, ' ').slice(0, 120), 'info'); setNewMsg(true); }
    }
    prevLen.current = messages.length;
  }, [messages, chatOpen, addToast]);

  useEffect(() => {
    if (splash) return;
    const check = async () => {
      try {
        const online = await checkOnlineStatus();
        setIsOnline(online);
      } catch { /* */ }
    };
    check();
    const iv = setInterval(check, 30000);
    return () => clearInterval(iv);
  }, [splash]);

  const onSplash = useCallback((online: boolean) => { setIsOnline(online); setSplash(false); }, []);
  const openChat = useCallback(() => { setChatOpen(true); setNewMsg(false); }, []);
  const closeChat = useCallback(() => { setChatOpen(false); }, []);

  if (splash) {
    return (
      <div className="w-full h-full">
        <SplashScreen onComplete={onSplash} />
        <DevilIcon onClick={openChat} isChatOpen={chatOpen} hasNewMessage={false} />
        <NotificationToast toasts={toasts} onDismiss={dismissToast} />
      </div>
    );
  }

  return (
    <div className="w-full h-full relative overflow-hidden">
      <div className="absolute inset-0 bg-abyss-950">
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(rgba(220,38,38,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(220,38,38,.3) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-devil-600/5 rounded-full blur-3xl" />
        <div className="absolute top-0 left-0 w-64 h-64 bg-devil-700/3 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center p-8">
        {!chatOpen && (
          <div className="max-w-md text-center space-y-5 animate-fade-in">
            <div className="relative inline-block">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-devil-600 via-devil-500 to-devil-700 flex items-center justify-center shadow-2xl shadow-devil-500/20 animate-pulse-glow">
                <svg viewBox="0 0 100 100" className="w-16 h-16" fill="none">
                  <path d="M25 40 Q20 15 15 5 Q22 18 28 35" fill="#dc2626" stroke="#991b1b" strokeWidth="1"/><path d="M75 40 Q80 15 85 5 Q78 18 72 35" fill="#dc2626" stroke="#991b1b" strokeWidth="1"/>
                  <ellipse cx="50" cy="55" rx="32" ry="30" fill="#1a0505"/><path d="M28 38 Q50 25 72 38" fill="#dc2626" stroke="#991b1b" strokeWidth="0.5"/>
                  <ellipse cx="38" cy="50" rx="5" ry="4" fill="#fca5a5"/><ellipse cx="38" cy="50" rx="2.5" ry="3" fill="#1a0505"/><ellipse cx="62" cy="50" rx="5" ry="4" fill="#fca5a5"/><ellipse cx="62" cy="50" rx="2.5" ry="3" fill="#1a0505"/>
                  <path d="M28 43 Q38 38 48 43" stroke="#991b1b" strokeWidth="2.5" strokeLinecap="round" fill="none"/><path d="M52 43 Q62 38 72 43" stroke="#991b1b" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
                  <path d="M33 66 Q38 63 43 66 Q47 69 50 66 Q53 69 57 66 Q62 63 67 66" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
                  <path d="M37 66 L39 72 L41 66" fill="#fca5a5"/><path d="M59 66 L61 72 L63 66" fill="#fca5a5"/>
                </svg>
              </div>
            </div>
            <div>
              <h1 className="text-3xl font-black text-abyss-100 tracking-tight">Lab of <span className="text-gold-400">ROLEX</span></h1>
              <p className="text-abyss-300 mt-1.5">AI Coding Assistant for Kali Linux & Beyond</p>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-left">
              {[
                { i: '🐉', t: 'Kali Linux', d: '40+ tools & commands' },
                { i: '🐛', t: 'Debug Code', d: 'All languages' },
                { i: '👁️', t: 'Screen Monitor', d: 'Real-time context' },
                { i: '🤖', t: 'AI Models', d: 'Free providers' },
              ].map((f, i) => (
                <div key={i} className="p-2.5 rounded-xl bg-abyss-800/30 border border-abyss-700/20">
                  <div className="text-base mb-0.5">{f.i}</div>
                  <div className="text-[11px] font-bold text-abyss-200">{f.t}</div>
                  <div className="text-[9px] text-abyss-400">{f.d}</div>
                </div>
              ))}
            </div>
            <button onClick={openChat} className="w-full px-5 py-2.5 rounded-xl bg-devil-600 hover:bg-devil-500 text-white font-medium transition-all shadow-lg shadow-devil-500/20 hover:shadow-devil-500/30 hover:scale-105 active:scale-95">😈 Start Chatting</button>
            <div className="flex flex-wrap justify-center gap-1.5">
              {['"How do I use nmap?"', '"Debug my code"', '"Show reverse shells"', '"Privilege escalation"'].map((q, i) => <span key={i} className="px-2 py-0.5 rounded-full bg-abyss-800/40 border border-abyss-700/15 text-[9px] text-abyss-400">{q}</span>)}
            </div>
            <div className="flex items-center justify-center gap-2 text-[10px] text-abyss-500">
              <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-400' : 'bg-yellow-400'}`} />
              {isOnline ? 'Online • AI providers available' : 'Offline • Built-in knowledge active'}
            </div>
          </div>
        )}
        {chatOpen && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-3 px-3 py-1.5 rounded-xl bg-abyss-800/60 border border-abyss-700/20 text-[9px] text-abyss-500">
            <div className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-green-400' : 'bg-yellow-400'}`} />
            {isOnline ? 'Online' : 'Offline'} • {messages.length} msgs • 🔒 Lab of ROLEX
          </div>
        )}
      </div>

      <DevilIcon onClick={openChat} isChatOpen={chatOpen} hasNewMessage={newMsg} />
      <ChatPanel isOpen={chatOpen} onClose={closeChat} messages={messages} onMessagesChange={setMessages} providerId={providerId} model={model} apiKey={apiKey} isOnline={isOnline} onProviderChange={setProviderId} onModelChange={setModel} onApiKeyChange={setApiKey} onToast={addToast} />
      <NotificationToast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

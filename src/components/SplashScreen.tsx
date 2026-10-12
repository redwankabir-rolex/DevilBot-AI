import { useState, useEffect } from 'react';

interface Props { onComplete: (online: boolean) => void; }

export function SplashScreen({ onComplete }: Props) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<'loading'|'online'|'offline'>('loading');

  useEffect(() => {
    const check = async () => {
      try { const r = await fetch('https://api.github.com/zen', { signal: AbortSignal.timeout(4000) }); setStatus(r.ok ? 'online' : 'offline'); } catch { setStatus('offline'); }
    };
    const t1 = setTimeout(() => check(), 600);
    const iv = setInterval(() => setProgress(p => Math.min(100, p + 4)), 50);
    const t2 = setTimeout(() => { clearInterval(iv); setProgress(100); setTimeout(() => onComplete(status === 'online'), 400); }, 1800);
    return () => { clearTimeout(t1); clearTimeout(t2); clearInterval(iv); };
  }, [status, onComplete]);

  return (
    <div className="fixed inset-0 z-[100] bg-abyss-950 flex items-center justify-center animate-fade-in">
      <div className="text-center space-y-5">
        <div className="relative inline-block">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-devil-600 via-devil-500 to-devil-700 flex items-center justify-center shadow-2xl shadow-devil-500/30 animate-pulse-glow">
            <svg viewBox="0 0 100 100" className="w-16 h-16" fill="none">
              <path d="M25 40 Q20 15 15 5 Q22 18 28 35" fill="#dc2626" stroke="#991b1b" strokeWidth="1"/>
              <path d="M75 40 Q80 15 85 5 Q78 18 72 35" fill="#dc2626" stroke="#991b1b" strokeWidth="1"/>
              <ellipse cx="50" cy="55" rx="32" ry="30" fill="#1a0505"/>
              <path d="M28 38 Q50 25 72 38" fill="#dc2626" stroke="#991b1b" strokeWidth="0.5"/>
              <ellipse cx="38" cy="50" rx="5" ry="4" fill="#fca5a5"/><ellipse cx="38" cy="50" rx="2.5" ry="3" fill="#1a0505"/>
              <ellipse cx="62" cy="50" rx="5" ry="4" fill="#fca5a5"/><ellipse cx="62" cy="50" rx="2.5" ry="3" fill="#1a0505"/>
              <path d="M33 66 Q38 63 43 66 Q47 69 50 66 Q53 69 57 66 Q62 63 67 66" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
              <path d="M37 66 L39 72 L41 66" fill="#fca5a5"/><path d="M59 66 L61 72 L63 66" fill="#fca5a5"/>
            </svg>
          </div>
          <div className="absolute -inset-2 rounded-full border-2 border-devil-400/10 animate-ping"/>
        </div>
        <div>
          <h1 className="text-2xl font-black text-abyss-100 tracking-tight">Lab of <span className="text-gold-400">ROLEX</span></h1>
          <p className="text-sm text-abyss-400 mt-1">AI Coding Assistant • Kali Linux</p>
        </div>
        <div className="w-56 mx-auto space-y-1.5">
          <div className="h-1.5 bg-abyss-800 rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-devil-600 via-devil-400 to-devil-500 rounded-full transition-all duration-75" style={{ width: `${progress}%` }}/></div>
          <div className="flex items-center justify-center gap-1.5 text-[10px] text-abyss-400">
            {status === 'loading' ? <><div className="w-2.5 h-2.5 border-2 border-devil-400/30 border-t-devil-400 rounded-full animate-spin"/> Initializing...</> : status === 'online' ? <><div className="w-1.5 h-1.5 bg-green-400 rounded-full"/> Connected</> : <><div className="w-1.5 h-1.5 bg-yellow-400 rounded-full"/> Offline Mode</>}
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-2 text-[9px] text-abyss-500 max-w-xs mx-auto">
          <span className="px-1.5 py-0.5 rounded-full bg-abyss-800/50 border border-abyss-700/20">🐉 Kali Linux</span>
          <span className="px-1.5 py-0.5 rounded-full bg-abyss-800/50 border border-abyss-700/20">🐛 Debug</span>
          <span className="px-1.5 py-0.5 rounded-full bg-abyss-800/50 border border-abyss-700/20">💻 Multi-Lang</span>
          <span className="px-1.5 py-0.5 rounded-full bg-abyss-800/50 border border-abyss-700/20">🔒 Privacy</span>
          <span className="px-1.5 py-0.5 rounded-full bg-abyss-800/50 border border-abyss-700/20">👁️ Monitor</span>
          <span className="px-1.5 py-0.5 rounded-full bg-abyss-800/50 border border-abyss-700/20">🤖 AI Models</span>
        </div>
      </div>
    </div>
  );
}

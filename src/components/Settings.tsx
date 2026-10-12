import { useState } from 'react';
import { X, Key, Globe, Server, Shield, Wifi, WifiOff, Eye, EyeOff, Trash2, RotateCcw, Save } from 'lucide-react';
import { AI_PROVIDERS } from '../services/ai';

interface Props { isOpen: boolean; onClose: () => void; providerId: string; model: string; apiKey: string; isOnline: boolean; onProviderChange: (id: string) => void; onModelChange: (m: string) => void; onApiKeyChange: (k: string) => void; }

export function Settings({ isOpen, onClose, providerId, model, apiKey, isOnline, onProviderChange, onModelChange, onApiKeyChange }: Props) {
  const [tempKey, setTempKey] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);
  const [changed, setChanged] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;
  const cur = AI_PROVIDERS.find(p => p.id === providerId) || AI_PROVIDERS[0];

  const save = () => { onApiKeyChange(tempKey); setChanged(false); setSaved(true); setTimeout(() => setSaved(false), 3000); };
  const reset = () => { setTempKey(apiKey); setChanged(false); };
  const clearAll = () => { if (confirm('Clear all data?')) { localStorage.clear(); window.location.reload(); } };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div className="w-full max-w-lg mx-4 max-h-[85vh] bg-gradient-to-b from-abyss-800 to-abyss-900 rounded-2xl border border-abyss-600/50 shadow-2xl flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-abyss-700/50">
          <div className="flex items-center gap-2"><Shield size={18} className="text-devil-400" /><h2 className="text-base font-bold text-abyss-100">Settings</h2></div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-abyss-700 text-abyss-400"><X size={18} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-abyss-900/50 border border-abyss-700/30">
            {isOnline ? <Wifi size={14} className="text-green-400" /> : <WifiOff size={14} className="text-red-400" />}
            <span className="text-xs text-abyss-200">{isOnline ? '🟢 Online' : '🔴 Offline'}</span>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2"><Server size={14} className="text-devil-400" /><span className="text-xs font-bold text-abyss-100">AI Provider</span></div>
            {AI_PROVIDERS.map(p => (
              <button key={p.id} onClick={() => { onProviderChange(p.id); onModelChange(p.defaultModel); setChanged(true); }} className={`w-full text-left p-2.5 rounded-lg border transition-all ${providerId === p.id ? 'bg-devil-600/20 border-devil-500/50 ring-1 ring-devil-500/30' : 'bg-abyss-800/40 border-abyss-700/30 hover:border-abyss-600'}`}>
                <div className="text-sm font-medium text-abyss-100">{p.name}</div>
                <div className="text-[10px] text-abyss-400">{p.description}</div>
              </button>
            ))}
          </div>
          {cur.freeModels.length > 1 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2"><Globe size={14} className="text-devil-400" /><span className="text-xs font-bold text-abyss-100">Model</span></div>
              <select value={model} onChange={e => { onModelChange(e.target.value); setChanged(true); }} className="w-full px-3 py-2 rounded-lg bg-abyss-800/60 border border-abyss-700/40 text-sm text-abyss-100 focus:outline-none focus:ring-1 focus:ring-devil-500/50">{cur.freeModels.map(m => <option key={m} value={m}>{m}</option>)}</select>
            </div>
          )}
          {cur.requiresKey && (
            <div className="space-y-2">
              <div className="flex items-center gap-2"><Key size={14} className="text-devil-400" /><span className="text-xs font-bold text-abyss-100">API Key</span></div>
              <div className="relative">
                <input type={showKey ? 'text' : 'password'} value={tempKey} onChange={e => { setTempKey(e.target.value); setChanged(true); }} placeholder={`Paste ${cur.name} API key...`} className="w-full px-3 py-2 pr-16 rounded-lg bg-abyss-800/60 border border-abyss-700/40 text-sm text-abyss-100 placeholder-abyss-500 focus:outline-none focus:ring-1 focus:ring-devil-500/50 font-mono" />
                <button onClick={() => setShowKey(!showKey)} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-abyss-400 hover:text-abyss-200">{showKey ? <EyeOff size={14} /> : <Eye size={14} />}</button>
              </div>
            </div>
          )}
          <div className="p-2.5 rounded-lg bg-devil-600/10 border border-devil-600/20 text-[10px] text-abyss-300 space-y-1">
            <div className="font-bold text-devil-300">🔒 Privacy</div>
            <div>✓ All data stored locally</div><div>✓ API keys never leave your device</div><div>✓ No tracking or telemetry</div>
          </div>
          <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/20">
            <button onClick={clearAll} className="w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-xs text-red-300 font-medium"><Trash2 size={12} /> Clear All Data</button>
          </div>
          {saved && <div className="p-2 rounded-lg bg-green-500/20 border border-green-500/30 text-xs text-green-300">✓ Saved!</div>}
        </div>
        <div className="flex items-center justify-end gap-2 p-3 border-t border-abyss-700/50">
          <button onClick={reset} className="px-3 py-1.5 rounded-lg text-xs text-abyss-300 hover:bg-abyss-800"><RotateCcw size={12} className="inline mr-1" />Reset</button>
          <button onClick={onClose} className="px-3 py-1.5 rounded-lg text-xs text-abyss-300 hover:bg-abyss-800">Cancel</button>
          <button onClick={save} disabled={!changed} className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 ${changed ? 'bg-devil-600 hover:bg-devil-500 text-white' : 'bg-abyss-700/40 text-abyss-400'}`}><Save size={12} /> Save</button>
        </div>
      </div>
    </div>
  );
}

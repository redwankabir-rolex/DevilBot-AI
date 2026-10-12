import { useState, useEffect } from 'react';

interface Toast { id: string; message: string; type: 'info'|'success'|'error'; }

export function NotificationToast({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: string) => void; }) {
  return <div className="fixed top-4 right-4 z-[55] space-y-2">{toasts.map(t => <ToastItem key={t.id} toast={t} onDismiss={onDismiss}/>)}</div>;
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: (id: string) => void; }) {
  const [exit, setExit] = useState(false);
  useEffect(() => { const t = setTimeout(() => { setExit(true); setTimeout(() => onDismiss(toast.id), 300); }, 5000); return () => clearTimeout(t); }, [toast.id, onDismiss]);
  const ic = toast.type==='success'?'✅':toast.type==='error'?'❌':'😈';
  return (
    <div className={`flex items-start gap-3 max-w-sm px-4 py-3 rounded-xl bg-abyss-800/95 backdrop-blur-lg border border-abyss-600/40 shadow-xl cursor-pointer transition-all duration-300 ${exit?'opacity-0 translate-x-4':'opacity-100 animate-slide-up'}`} onClick={() => { setExit(true); setTimeout(() => onDismiss(toast.id), 300); }}>
      <span className="text-lg flex-shrink-0">{ic}</span>
      <p className="flex-1 text-xs text-abyss-200 leading-relaxed line-clamp-3">{toast.message}</p>
      <span className="text-abyss-500 text-xs flex-shrink-0">✕</span>
    </div>
  );
}

export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const addToast = (message: string, type: Toast['type'] = 'info') => { const id = crypto.randomUUID(); setToasts(p => [...p.slice(-4), { id, message, type }]); return id; };
  const dismissToast = (id: string) => setToasts(p => p.filter(t => t.id !== id));
  return { toasts, addToast, dismissToast };
}

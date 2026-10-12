import { useState, useEffect, useCallback } from 'react';

interface Props { onClick: () => void; isChatOpen: boolean; hasNewMessage: boolean; }

export function DevilIcon({ onClick, isChatOpen, hasNewMessage }: Props) {
  const [pos, setPos] = useState({ x: 20, y: 20 });
  const [dragging, setDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [tooltip, setTooltip] = useState(false);

  const onDown = useCallback((cx: number, cy: number) => {
    setDragging(true);
    setOffset({ x: cx - pos.x, y: cy - pos.y });
  }, [pos]);

  useEffect(() => {
    if (!dragging) return;
    const move = (cx: number, cy: number) => {
      setPos({ x: Math.max(0, Math.min(window.innerWidth - 60, cx - offset.x)), y: Math.max(0, Math.min(window.innerHeight - 60, cy - offset.y)) });
    };
    const mm = (e: MouseEvent) => move(e.clientX, e.clientY);
    const tm = (e: TouchEvent) => move(e.touches[0].clientX, e.touches[0].clientY);
    const up = () => setDragging(false);
    window.addEventListener('mousemove', mm);
    window.addEventListener('mouseup', up);
    window.addEventListener('touchmove', tm);
    window.addEventListener('touchend', up);
    return () => { window.removeEventListener('mousemove', mm); window.removeEventListener('mouseup', up); window.removeEventListener('touchmove', tm); window.removeEventListener('touchend', up); };
  }, [dragging, offset]);

  return (
    <div className="fixed z-50" style={{ left: pos.x, top: pos.y }}>
      {tooltip && !isChatOpen && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-abyss-700 text-abyss-100 text-xs rounded-lg whitespace-nowrap shadow-lg border border-devil-600/30">
          Lab of ROLEX — Click to chat
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-abyss-700" />
        </div>
      )}
      {hasNewMessage && !isChatOpen && <div className="absolute -top-1 -right-1 w-4 h-4 bg-devil-400 rounded-full animate-pulse border-2 border-abyss-900" />}
      <button
        onMouseDown={e => { e.preventDefault(); onDown(e.clientX, e.clientY); }}
        onTouchStart={e => onDown(e.touches[0].clientX, e.touches[0].clientY)}
        onClick={() => { if (!dragging) onClick(); }}
        onMouseEnter={() => setTooltip(true)}
        onMouseLeave={() => setTooltip(false)}
        className={`relative w-14 h-14 rounded-full flex items-center justify-center bg-gradient-to-br from-devil-600 via-devil-500 to-devil-700 border-2 border-devil-400/50 shadow-lg shadow-devil-500/30 cursor-grab active:cursor-grabbing transition-all duration-200 hover:scale-110 hover:shadow-xl hover:shadow-devil-400/40 ${isChatOpen ? 'ring-2 ring-gold-400/50 scale-110' : ''} ${!dragging && !isChatOpen ? 'animate-float' : ''} ${!isChatOpen ? 'animate-pulse-glow' : ''}`}
        aria-label="Lab of ROLEX Assistant"
      >
        <svg viewBox="0 0 100 100" className="w-9 h-9 drop-shadow-md" fill="none">
          <path d="M25 40 Q20 15 15 5 Q22 18 28 35" fill="#dc2626" stroke="#991b1b" strokeWidth="1"/>
          <path d="M75 40 Q80 15 85 5 Q78 18 72 35" fill="#dc2626" stroke="#991b1b" strokeWidth="1"/>
          <ellipse cx="50" cy="55" rx="32" ry="30" fill="#1a0505"/>
          <path d="M28 38 Q50 25 72 38" fill="#dc2626" stroke="#991b1b" strokeWidth="0.5"/>
          <ellipse cx="38" cy="50" rx="5" ry="4" fill="#fca5a5"/>
          <ellipse cx="38" cy="50" rx="2.5" ry="3" fill="#1a0505"/>
          <ellipse cx="62" cy="50" rx="5" ry="4" fill="#fca5a5"/>
          <ellipse cx="62" cy="50" rx="2.5" ry="3" fill="#1a0505"/>
          <path d="M28 43 Q38 38 48 43" stroke="#991b1b" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
          <path d="M52 43 Q62 38 72 43" stroke="#991b1b" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
          <path d="M47 55 Q50 60 53 55" stroke="#991b1b" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
          <path d="M33 66 Q38 63 43 66 Q47 69 50 66 Q53 69 57 66 Q62 63 67 66" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
          <path d="M37 66 L39 72 L41 66" fill="#fca5a5"/>
          <path d="M59 66 L61 72 L63 66" fill="#fca5a5"/>
          <path d="M50 72 Q50 80 48 85 Q50 82 52 85 Q50 80 50 72" fill="#991b1b"/>
        </svg>
        {!isChatOpen && <div className="absolute inset-0 rounded-full border-2 border-devil-400/20 animate-ping"/>}
      </button>
    </div>
  );
}

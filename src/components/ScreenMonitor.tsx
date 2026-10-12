import { useState, useRef, useEffect, useCallback } from 'react';
import { Monitor, MonitorOff, Camera, Eye, EyeOff, X } from 'lucide-react';
import type { ScreenAnalysis } from '../types';

export type { ScreenAnalysis };

interface Props { onAnalysis: (a: ScreenAnalysis) => void; onToast: (m: string, t: 'info' | 'success' | 'error') => void; }

export function ScreenMonitor({ onAnalysis, onToast }: Props) {
  const [capturing, setCapturing] = useState(false);
  const [monitoring, setMonitoring] = useState(false);
  const [preview, setPreview] = useState(false);
  const [analysis, setAnalysis] = useState<ScreenAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [count, setCount] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const prevRef = useRef<ImageData | null>(null);

  const stopCapture = useCallback(() => {
    if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null; }
    if (videoRef.current) videoRef.current.srcObject = null;
    setCapturing(false);
    setMonitoring(false);
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
  }, []);

  const analyze = useCallback((): ScreenAnalysis | null => {
    if (!videoRef.current || !canvasRef.current) return null;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return null;
    canvasRef.current.width = 320;
    canvasRef.current.height = 180;
    ctx.drawImage(videoRef.current, 0, 0, 320, 180);
    const data = ctx.getImageData(0, 0, 320, 180).data;
    let tR = 0, tG = 0, tB = 0, dark = 0, red = 0, grn = 0, n = 0;
    const step = 16;
    for (let i = 0; i < data.length; i += 4 * step) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      tR += r; tG += g; tB += b; n++;
      if ((r * 0.299 + g * 0.587 + b * 0.114) < 80) dark++;
      if (r > 150 && r > g * 1.5 && r > b * 1.5) red++;
      if (g > 150 && g > r * 1.3 && g > b * 1.3) grn++;
    }
    if (n === 0) return null;
    const avgR = Math.round(tR / n), avgG = Math.round(tG / n), avgB = Math.round(tB / n);
    const isDark = (dark / n) > 0.5;
    const hasCode = isDark && (red + grn) / n > 0.05;
    const hasErr = (red / n) > 0.08;
    const hasTerm = isDark && avgG < 60 && avgB < 60 && (grn / n) > 0.02;
    let changeP = 0;
    const prev = prevRef.current;
    if (prev) {
      let cp = 0;
      for (let i = 0; i < data.length; i += 4 * step) {
        const d = Math.abs(data[i] - prev.data[i]) + Math.abs(data[i+1] - prev.data[i+1]) + Math.abs(data[i+2] - prev.data[i+2]);
        if (d > 30) cp++;
      }
      changeP = Math.min(100, (cp / n) * 200);
    }
    const act = Math.min(100, changeP * 1.5);
    const dt: string[] = [];
    if (hasCode) dt.push('Code editor');
    if (hasErr) dt.push('Error');
    if (hasTerm) dt.push('Terminal');
    let summary = hasCode ? 'Coding' : hasTerm ? 'Terminal active' : hasErr ? 'Error on screen' : act > 60 ? 'High activity' : 'Screen idle';
    const result: ScreenAnalysis = { dominantColor: `rgb(${avgR},${avgG},${avgB})`, isDarkMode: isDark, activityLevel: Math.round(act), hasCodeLikeContent: hasCode, hasErrorLikeContent: hasErr, hasTerminalContent: hasTerm, changePercent: Math.round(changeP), detectedText: dt, summary };
    prevRef.current = ctx.getImageData(0, 0, 320, 180);
    return result;
  }, []);

  const startCapture = useCallback(async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: { width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 5, max: 10 } }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
      setCapturing(true);
      onToast('👁️ Screen capture active', 'success');
      stream.getVideoTracks()[0].addEventListener('ended', () => { stopCapture(); onToast('Screen sharing ended', 'info'); });
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unknown';
      if (msg.includes('denied') || msg.includes('NotAllowed')) { setError('Permission denied.'); onToast('⚠️ Screen access denied', 'error'); }
      else { setError(msg); }
    }
  }, [onToast, stopCapture]);

  const toggleMonitoring = useCallback(() => {
    if (monitoring) {
      if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
      setMonitoring(false); onToast('⏸️ Paused', 'info'); return;
    }
    if (!capturing) return;
    setMonitoring(true); setCount(0); onToast('👁️ Monitoring started', 'success');
    let lastToast = 0;
    intervalRef.current = setInterval(() => {
      const a = analyze();
      if (!a) return;
      setAnalysis(a); setCount(p => p + 1); onAnalysis(a);
      const now = Date.now();
      if (a.hasErrorLikeContent && now - lastToast > 15000) { lastToast = now; onToast('🔴 Error on screen!', 'error'); }
      else if (a.hasCodeLikeContent && now - lastToast > 30000) { lastToast = now; onToast('💻 Code editor detected', 'info'); }
      else if (a.hasTerminalContent && now - lastToast > 30000) { lastToast = now; onToast('🖥️ Terminal detected', 'info'); }
    }, 3000);
  }, [monitoring, capturing, analyze, onAnalysis, onToast]);

  useEffect(() => { return () => { stopCapture(); }; }, [stopCapture]);

  return (
    <div className="space-y-3">
      <canvas ref={canvasRef} className="hidden" />
      <div className="rounded-xl bg-abyss-800/60 border border-abyss-700/30 overflow-hidden">
        <div className="flex items-center justify-between px-3 py-2 bg-abyss-900/40 border-b border-abyss-700/20">
          <div className="flex items-center gap-2">
            {capturing ? <Monitor size={14} className="text-green-400" /> : <MonitorOff size={14} className="text-abyss-500" />}
            <span className="text-xs font-bold text-abyss-200">Screen Monitor</span>
            {monitoring && <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-devil-500/20 text-[9px] text-devil-300"><Eye size={8} /> LIVE</span>}
          </div>
          {capturing && <button onClick={() => setPreview(!preview)} className="p-1 rounded hover:bg-abyss-700 text-abyss-400">{preview ? <EyeOff size={12} /> : <Eye size={12} />}</button>}
        </div>
        <div className="p-3 space-y-2">
          {!capturing ? (
            <button onClick={startCapture} className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-devil-600/20 hover:bg-devil-600/30 border border-devil-500/30 text-xs text-devil-200 transition-all"><Monitor size={14} /> Share Screen</button>
          ) : (
            <div className="flex gap-2">
              <button onClick={toggleMonitoring} className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${monitoring ? 'bg-green-500/20 border border-green-500/30 text-green-300' : 'bg-devil-600/20 border border-devil-500/30 text-devil-200'}`}>{monitoring ? <><EyeOff size={12} /> Pause</> : <><Eye size={12} /> Monitor</>}</button>
              <button onClick={() => { const a = analyze(); if (a) { setAnalysis(a); onAnalysis(a); onToast(`📸 ${a.summary}`, 'info'); } }} className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-abyss-700/40 border border-abyss-600/30 text-xs text-abyss-200"><Camera size={12} /> Snap</button>
              <button onClick={stopCapture} className="flex items-center justify-center px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-300"><X size={12} /></button>
            </div>
          )}
          {error && <div className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-[10px] text-red-300">{error}</div>}
          <div className="relative rounded-lg overflow-hidden border border-abyss-600/30 bg-black">
            <video ref={videoRef} className={`w-full opacity-90 ${preview && capturing ? '' : 'w-1 h-1 absolute -left-[9999px]'}`} playsInline muted style={preview && capturing ? { maxHeight: '160px', objectFit: 'contain' } : {}} />
            {monitoring && preview && capturing && <div className="absolute top-1.5 right-1.5 flex items-center gap-1 px-1.5 py-0.5 rounded bg-red-500/80 text-[8px] text-white font-bold"><div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> REC</div>}
          </div>
          {analysis && (
            <div className="space-y-1.5 p-2.5 rounded-lg bg-abyss-900/50 border border-abyss-700/15">
              <div className="flex items-center gap-2 text-[10px]">
                <div className="w-3 h-3 rounded-sm border border-abyss-600/30" style={{ backgroundColor: analysis.dominantColor }} />
                <span className="text-abyss-300">{analysis.isDarkMode ? '🌙 Dark' : '☀️ Light'}</span>
                <span className="text-abyss-500">|</span>
                <span className="text-abyss-300">Activity: {analysis.activityLevel}%</span>
                {analysis.changePercent > 0 && <><span className="text-abyss-500">|</span><span className="text-abyss-300">{analysis.changePercent}% changed</span></>}
              </div>
              <div className="flex flex-wrap gap-1">
                {analysis.hasCodeLikeContent && <span className="px-1.5 py-0.5 rounded-full bg-blue-500/10 text-[9px] text-blue-300 border border-blue-500/20">Code</span>}
                {analysis.hasTerminalContent && <span className="px-1.5 py-0.5 rounded-full bg-green-500/10 text-[9px] text-green-300 border border-green-500/20">Terminal</span>}
                {analysis.hasErrorLikeContent && <span className="px-1.5 py-0.5 rounded-full bg-red-500/10 text-[9px] text-red-300 border border-red-500/20">Error</span>}
              </div>
              <p className="text-[10px] text-abyss-400 italic">{analysis.summary}</p>
              {count > 0 && <p className="text-[9px] text-abyss-500">Analyses: {count}</p>}
            </div>
          )}
          {!capturing && <p className="text-[9px] text-abyss-500">🔒 Local processing only. Nothing uploaded.</p>}
        </div>
      </div>
    </div>
  );
}

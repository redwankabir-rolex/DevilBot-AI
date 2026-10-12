import { useMemo } from 'react';
import { CodeBlock } from './CodeBlock';
import { User } from 'lucide-react';
import type { Message } from '../types';

interface Props { message: Message; }

interface Seg { type: 'text'|'code'|'heading'|'list'|'hr'; content: string; language?: string; level?: number; }

function parse(text: string): Seg[] {
  const segs: Seg[] = []; const lines = text.split('\n'); let inCode = false; let codeContent = ''; let codeLang = ''; let textBuf = '';
  const flush = () => { if (textBuf.trim()) segs.push({ type: 'text', content: textBuf.trimEnd() }); textBuf = ''; };
  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      if (inCode) { flush(); segs.push({ type: 'code', content: codeContent.trimEnd(), language: codeLang || 'text' }); codeContent = ''; codeLang = ''; inCode = false; }
      else { flush(); codeLang = line.trim().replace('```','').trim(); inCode = true; }
      continue;
    }
    if (inCode) { codeContent += line + '\n'; continue; }
    const hm = line.match(/^(#{1,4})\s+(.+)/);
    if (hm) { flush(); segs.push({ type: 'heading', content: hm[2], level: hm[1].length }); continue; }
    if (line.match(/^(-{3,}|\*{3,})$/)) { flush(); segs.push({ type: 'hr', content: '' }); continue; }
    const lm = line.match(/^(\s*)[-*]\s+(.+)/);
    if (lm) { flush(); segs.push({ type: 'list', content: lm[2], level: Math.floor(lm[1].length/2) }); continue; }
    const nm = line.match(/^(\s*)\d+\.\s+(.+)/);
    if (nm) { flush(); segs.push({ type: 'list', content: nm[2], level: Math.floor(nm[1].length/2) }); continue; }
    textBuf += line + '\n';
  }
  if (inCode) { flush(); segs.push({ type: 'code', content: codeContent.trimEnd(), language: codeLang || 'text' }); }
  flush(); return segs;
}

function inline(text: string): string {
  let r = text.replace(/\*\*(.+?)\*\*/g, '<strong class="text-devil-200 font-semibold">$1</strong>');
  r = r.replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 bg-abyss-700 rounded text-devil-200 text-xs font-mono">$1</code>');
  r = r.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" rel="noopener" class="text-devil-300 hover:text-devil-200 underline">$1</a>');
  return r;
}

export function MessageBubble({ message }: Props) {
  const segs = useMemo(() => parse(message.content), [message.content]);
  const isUser = message.role === 'user';
  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''} animate-slide-up`}>
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isUser ? 'bg-abyss-600 border border-abyss-500' : 'bg-gradient-to-br from-devil-600 to-devil-700 border border-devil-500/50 shadow-md shadow-devil-500/20'}`}>
        {isUser ? <User size={16} className="text-abyss-200"/> : <span className="text-sm">😈</span>}
      </div>
      <div className={`flex-1 max-w-[85%] ${isUser ? 'text-right' : ''}`}>
        <div className={`inline-block text-left rounded-2xl px-4 py-3 ${isUser ? 'bg-abyss-700 border border-abyss-600/50 rounded-tr-sm' : 'bg-abyss-800/80 border border-abyss-700/50 rounded-tl-sm'}`}>
          {segs.map((s, i) => {
            if (s.type === 'heading') { const c = s.level===1?'text-lg font-bold text-devil-200 mt-3 mb-1.5':s.level===2?'text-base font-bold text-devil-300 mt-2.5 mb-1':'text-sm font-bold text-abyss-200 mt-2 mb-0.5'; return <div key={i} className={c} dangerouslySetInnerHTML={{__html:inline(s.content)}}/>; }
            if (s.type === 'code') return <CodeBlock key={i} code={s.content} language={s.language}/>;
            if (s.type === 'list') return <div key={i} className="flex gap-2 my-0.5" style={{paddingLeft:`${(s.level||0)*16}px`}}><span className="text-devil-400 mt-0.5">•</span><span className="text-abyss-200 text-sm" dangerouslySetInnerHTML={{__html:inline(s.content)}}/></div>;
            if (s.type === 'hr') return <hr key={i} className="border-abyss-600/30 my-2"/>;
            return <div key={i} className="text-abyss-200 text-sm leading-relaxed whitespace-pre-wrap" dangerouslySetInnerHTML={{__html:inline(s.content)}}/>;
          })}
        </div>
        <div className={`text-[10px] text-abyss-400/50 mt-1 ${isUser?'text-right':'text-left'}`}>{new Date(message.timestamp).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</div>
      </div>
    </div>
  );
}

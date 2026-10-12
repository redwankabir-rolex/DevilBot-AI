import { useState, useCallback } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';

interface Props { code: string; language?: string; }

const KW: Record<string, string[]> = {
  python: ['def','class','import','from','return','if','elif','else','for','while','try','except','with','as','yield','lambda','pass','break','continue','raise','True','False','None','self','async','await'],
  bash: ['if','then','else','fi','for','do','done','while','case','esac','function','return','echo','export','sudo','apt','chmod','grep','find','cat','nmap','python3'],
  c: ['int','char','float','void','struct','if','else','for','while','return','include','define','NULL','sizeof','static','const'],
  javascript: ['function','const','let','var','if','else','for','while','return','class','import','export','from','new','this','try','catch','async','await','true','false','null'],
  typescript: ['function','const','let','if','else','for','while','return','class','import','export','interface','type','enum','as','readonly','private','public','true','false','null'],
  sql: ['SELECT','FROM','WHERE','INSERT','UPDATE','DELETE','CREATE','DROP','ALTER','TABLE','JOIN','ON','AND','OR','NOT','IN','LIKE','ORDER','BY','GROUP','HAVING','LIMIT'],
};

function esc(t: string) { return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

function hl(line: string, lang: string): string {
  const kw = KW[lang] || [];
  if (!kw.length) return esc(line);
  let r = esc(line);
  if ((lang==='python'||lang==='bash') && r.trimStart().startsWith('#')) return `<span class="code-comment">${r}</span>`;
  if (['c','javascript','typescript'].includes(lang) && r.trimStart().startsWith('//')) return `<span class="code-comment">${r}</span>`;
  r = r.replace(/(&quot;|&#x27;)(.*?)(\1)/g, '<span class="code-string">$&</span>');
  r = r.replace(/\b(\d+\.?\d*)\b/g, '<span class="code-number">$1</span>');
  const p = new RegExp(`\\b(${kw.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')})\\b`,'g');
  r = r.replace(p, '<span class="code-keyword">$1</span>');
  r = r.replace(/\b([a-zA-Z_]\w*)\s*\(/g, '<span class="code-function">$1</span>(');
  return r;
}

export function CodeBlock({ code, language }: Props) {
  const [copied, setCopied] = useState(false);
  const lang = language || 'text';
  const lines = code.split('\n');
  const copy = useCallback(() => { navigator.clipboard.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }); }, [code]);

  return (
    <div className="relative group rounded-lg overflow-hidden border border-abyss-600/50 my-2">
      <div className="flex items-center justify-between px-3 py-1.5 bg-abyss-800/80 border-b border-abyss-600/30">
        <div className="flex items-center gap-2 text-xs text-abyss-300"><Terminal size={12}/><span className="font-mono">{lang}</span></div>
        <button onClick={copy} className="flex items-center gap-1 px-2 py-0.5 text-xs rounded bg-abyss-700 hover:bg-abyss-600 text-abyss-200 transition-colors">
          {copied ? <><Check size={12} className="text-green-400"/><span className="text-green-400">Copied!</span></> : <><Copy size={12}/><span>Copy</span></>}
        </button>
      </div>
      <div className="overflow-x-auto bg-[#0d0d14] p-3">
        <pre className="text-sm font-mono leading-relaxed">
          {lines.map((line, i) => (
            <div key={i} className="flex">
              <span className="inline-block w-8 text-right pr-3 text-abyss-400/40 select-none text-xs">{i+1}</span>
              <code dangerouslySetInnerHTML={{ __html: hl(line, lang) }} className="text-abyss-100"/>
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Check, Copy, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';

interface CopyBoxProps {
  title: string;
  subtitle?: string;
  content: string;
  badge?: string;
  defaultCollapsed?: boolean;
  accentColor?: 'amber' | 'sky' | 'emerald' | 'violet';
}

export const CopyBox: React.FC<CopyBoxProps> = ({
  title,
  subtitle,
  content,
  badge,
  defaultCollapsed = false,
  accentColor = 'amber',
}) => {
  const [copied, setCopied] = useState(false);
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = content;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const accentClasses = {
    amber: 'border-amber-500/30 bg-amber-500/5',
    sky: 'border-sky-500/30 bg-sky-500/5',
    emerald: 'border-emerald-500/30 bg-emerald-500/5',
    violet: 'border-violet-500/30 bg-violet-500/5',
  }[accentColor];

  return (
    <div className={`rounded-xl border ${accentClasses} overflow-hidden transition-all`}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-slate-900/70 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5 min-w-0">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-sm font-semibold text-slate-100">{title}</h4>
              {badge && (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  {badge}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer"
          >
            {collapsed ? (
              <>
                <ChevronDown className="w-3.5 h-3.5" /> Lihat
              </>
            ) : (
              <>
                <ChevronUp className="w-3.5 h-3.5" /> Ringkas
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              copied
                ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" /> Disalin!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Salin Prompt
              </>
            )}
          </button>
        </div>
      </div>

      {!collapsed && (
        <pre className="p-4 text-xs leading-relaxed text-slate-200 font-mono whitespace-pre-wrap break-words max-h-80 overflow-y-auto bg-slate-950/60">
          {content}
        </pre>
      )}
    </div>
  );
};

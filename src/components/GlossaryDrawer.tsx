import React, { useState } from 'react';
import { BookOpen, Search, X } from 'lucide-react';
import { STUDIO_GLOSSARY } from '../data/catalog';
import type { GlossaryItem } from '../types/studio';

interface GlossaryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES: ('Semua' | GlossaryItem['category'])[] = [
  'Semua',
  'Kamera & Framing',
  'Gerakan Kamera',
  'Pencahayaan',
  'AI Prompting',
];

export const GlossaryDrawer: React.FC<GlossaryDrawerProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'Semua' | GlossaryItem['category']>('Semua');

  if (!isOpen) return null;

  const filtered = STUDIO_GLOSSARY.filter((item) => {
    const matchesCat = category === 'Semua' || item.category === category;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.term.toLowerCase().includes(q) ||
      item.simpleMeaning.toLowerCase().includes(q) ||
      item.whenToUse.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm no-print">
      <div className="w-full max-w-lg bg-slate-900 border-l border-slate-800 h-full flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-amber-500/15 text-amber-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Kamus Sinematografi & AI</h2>
              <p className="text-xs text-slate-400">Panduan istilah studio untuk pemula</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-slate-800 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari istilah (misal: Dutch Angle, Rim Light, Wardrobe Lock)..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filtered.map((item) => (
            <div
              key={item.term}
              className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-bold text-amber-300">{item.term}</h3>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300 shrink-0">
                  {item.category}
                </span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">{item.simpleMeaning}</p>
              <p className="text-xs text-slate-400">
                <span className="text-emerald-400 font-semibold">Kapan dipakai:</span>{' '}
                {item.whenToUse}
              </p>
              <div className="pt-1">
                <code className="block text-[11px] font-mono text-sky-300 bg-slate-900 px-2.5 py-1.5 rounded border border-slate-800">
                  {item.exampleEn}
                </code>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

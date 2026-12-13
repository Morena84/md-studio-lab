import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clapperboard,
  Film,
  Lightbulb,
  Monitor,
  Palette,
  RefreshCw,
  Smartphone,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  DURATION_PRESETS,
  TOPIC_INSPIRATIONS,
  VIDEO_TYPES,
  VISUAL_STYLES,
} from '../data/catalog';
import type {
  CharacterCountPreference,
  Stage1Data,
  StudioProject,
  VideoType,
} from '../types/studio';
import {
  buildProductionBriefHandoff,
  buildPrompt1,
  buildPrompt1Regenerate,
  getStyleById,
} from '../utils/promptBuilder';
import {
  generate10StoryIdeas,
  type GeneratedStoryIdea,
} from '../utils/storyEngine';
import { CopyBox } from './CopyBox';

interface Stage1Props {
  project: StudioProject;
  onChange: (updated: Stage1Data) => void;
  onApplySuggestedCharacters?: (
    cast: { name: string; role: string; personality: string }[]
  ) => void;
  onNextStage: () => void;
}

export const Stage1CreativeDirector: React.FC<Stage1Props> = ({
  project,
  onChange,
  onApplySuggestedCharacters,
  onNextStage,
}) => {
  const { stage1 } = project;
  const [copiedRegen, setCopiedRegen] = useState(false);
  const [ideas, setIdeas] = useState<GeneratedStoryIdea[]>([]);
  const [batchNumber, setBatchNumber] = useState(0);
  const [selectedIdeaId, setSelectedIdeaId] = useState<string | null>(null);

  const selectedStyle = getStyleById(stage1.styleId);

  const updateField = <K extends keyof Stage1Data>(key: K, value: Stage1Data[K]) => {
    onChange({ ...stage1, [key]: value });
  };

  const handleGenerateIdeas = (nextBatch = batchNumber) => {
    const generated = generate10StoryIdeas(stage1, nextBatch);
    setIdeas(generated);
    setBatchNumber(nextBatch + 1);
    setSelectedIdeaId(null);
  };

  const handleSelectIdea = (idea: GeneratedStoryIdea) => {
    setSelectedIdeaId(idea.id);
    onChange({
      ...stage1,
      selectedIdeaTitle: idea.title,
      selectedIdeaHook: idea.hook,
      selectedIdeaSynopsis: idea.synopsis,
      selectedIdeaCharactersNote: idea.charactersNote,
    });
    if (onApplySuggestedCharacters) {
      onApplySuggestedCharacters(idea.suggestedCharacters);
    }
  };

  const handleCopyRegenerate = async () => {
    await navigator.clipboard.writeText(buildPrompt1Regenerate());
    setCopiedRegen(true);
    setTimeout(() => setCopiedRegen(false), 2000);
  };

  const isBriefReady =
    stage1.topic.trim().length > 0 &&
    stage1.selectedIdeaTitle.trim().length > 0 &&
    stage1.selectedIdeaSynopsis.trim().length > 0;

  return (
    <div className="space-y-8">
      {/* Stage Intro Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/10 via-slate-900 to-slate-900 border border-amber-500/25">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold">
              <Clapperboard className="w-3.5 h-3.5" />
              Tahap 1 • Executive Creative Director & Head of Development
            </div>
            <h2 className="text-xl font-bold text-white">
              Tentukan Konsep, Gaya Visual & 10 Ide Cerita
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Isi parameter cerita di bawah, pilih salah satu dari <strong>15 Gaya Visual</strong>, lalu salin{' '}
              <strong>Prompt 1</strong> ke ChatGPT / Gemini gratis untuk mendapatkan 10 ide cerita ramah usia 5–18 tahun
              dengan maksimal 4 karakter utama.
            </p>
          </div>
          <div className="text-xs bg-slate-950/70 border border-slate-800 rounded-xl p-3 text-slate-300 max-w-xs">
            <p className="font-semibold text-amber-300 mb-1">💡 Tips Pemula:</p>
            Setiap ide cerita wajib mendukung maksimal <strong>4 karakter utama</strong> dengan kostum tetap agar tidak berubah-ubah saat dirender AI video.
          </div>
        </div>
      </div>

      {/* Section A: Basic Parameters */}
      <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-6">
        <div className="flex items-center gap-2.5">
          <Film className="w-5 h-5 text-amber-400" />
          <h3 className="text-base font-bold text-white">1. Parameter Dasar Produksi</h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Topic */}
          <div className="space-y-2 lg:col-span-2">
            <label className="block text-sm font-medium text-slate-200">
              Topik Cerita Utama <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={stage1.topic}
              onChange={(e) => updateField('topic', e.target.value)}
              placeholder="Contoh: Kenapa langit berwarna biru dan bagaimana pelangi terbentuk..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
            />
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-xs text-slate-400 mr-1">Inspirasi cepat:</span>
              {TOPIC_INSPIRATIONS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => updateField('topic', t)}
                  className="text-xs px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Video Type */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-200">Tipe Video</label>
            <select
              value={stage1.videoType}
              onChange={(e) => updateField('videoType', e.target.value as VideoType)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-500"
            >
              {VIDEO_TYPES.map((vt) => (
                <option key={vt.value} value={vt.value}>
                  {vt.value} — {vt.hint}
                </option>
              ))}
            </select>
          </div>

          {/* Duration */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-200">
              Durasi Video (5 detik – 10 menit)
            </label>
            <div className="flex flex-wrap gap-2">
              {DURATION_PRESETS.map((dur) => (
                <button
                  key={dur}
                  type="button"
                  onClick={() => updateField('durationLabel', dur)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    stage1.durationLabel === dur
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  {dur}
                </button>
              ))}
              <input
                type="text"
                value={stage1.durationLabel}
                onChange={(e) => updateField('durationLabel', e.target.value)}
                placeholder="Custom..."
                className="w-28 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Aspect Ratio */}
          <div className="space-y-2 lg:col-span-2">
            <label className="block text-sm font-medium text-slate-200">
              Platform & Rasio Aspek
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => updateField('aspectRatio', '16:9')}
                className={`flex items-center gap-4 p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  stage1.aspectRatio === '16:9'
                    ? 'bg-amber-500/10 border-amber-500 text-white'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="w-14 h-8 rounded border-2 border-current flex items-center justify-center shrink-0">
                  <Monitor className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-bold">YouTube Landscape (16:9)</div>
                  <div className="text-xs text-slate-400">
                    Komposisi lebar sinematik untuk YouTube reguler & film pendek.
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => updateField('aspectRatio', '9:16')}
                className={`flex items-center gap-4 p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  stage1.aspectRatio === '9:16'
                    ? 'bg-amber-500/10 border-amber-500 text-white'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="w-7 h-12 rounded border-2 border-current flex items-center justify-center shrink-0 mx-3">
                  <Smartphone className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="text-sm font-bold">TikTok / Shorts / Reels (9:16)</div>
                  <div className="text-xs text-slate-400">
                    Komposisi vertikal layar penuh untuk video pendek viral.
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Character Scalability (1-4 or Auto) */}
          <div className="space-y-2 lg:col-span-2">
            <label className="block text-sm font-medium text-slate-200">
              Jumlah Karakter Utama (1–4 Tokoh Aktif)
            </label>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { value: 'auto', label: 'Otomatis sesuai cerita' },
                  { value: 1, label: '1 Karakter (Solo)' },
                  { value: 2, label: '2 Karakter (Duo)' },
                  { value: 3, label: '3 Karakter (Trio)' },
                  { value: 4, label: '4 Karakter (Tim)' },
                ] as { value: CharacterCountPreference; label: string }[]
              ).map((opt) => {
                const active = (stage1.characterCount ?? 'auto') === opt.value;
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    onClick={() => updateField('characterCount', opt.value)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      active
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Section B: 15 Visual Styles Gallery */}
      <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Palette className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-base font-bold text-white">
                2. Pilih Gaya Visual & Animasi (1–15)
              </h3>
              <p className="text-xs text-slate-400">
                Terpilih: <span className="text-amber-300 font-semibold">Gaya No. {selectedStyle.id} — {selectedStyle.name}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {VISUAL_STYLES.map((style) => {
            const isSelected = stage1.styleId === style.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => updateField('styleId', style.id)}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                  isSelected
                    ? 'bg-amber-500/10 border-amber-500 ring-1 ring-amber-500/40'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${style.badgeColor}`}
                    >
                      #{style.id}
                    </span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />}
                  </div>
                  <h4 className="text-sm font-bold text-white leading-snug">{style.name}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{style.shortDesc}</p>
                </div>
                <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-800/80">
                  Vibe: <span className="text-slate-300">{style.vibe}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section C: Built-in Creative Director 10-Ideas Engine + Prompt 1 */}
      <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Wand2 className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-base font-bold text-white">
                3. Tim Creative Director: Generate 10 Ide Cerita Otomatis
              </h3>
              <p className="text-xs text-slate-400">
                Langsung buatkan 10 konsep cerita sesuai Topik, Tipe Video, Durasi, Rasio & Gaya #{selectedStyle.id} pilihan Anda.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {ideas.length > 0 && (
              <button
                type="button"
                onClick={() => handleGenerateIdeas(batchNumber)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/35 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                TIDAK SETUJU (Buat 10 Ide Baru)
              </button>
            )}
            <button
              type="button"
              onClick={() => handleGenerateIdeas(0)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              {ideas.length > 0 ? 'Reset & Generate 10 Ide' : 'Generate 10 Ide Cerita Sekarang'}
            </button>
          </div>
        </div>

        {ideas.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {ideas.map((idea) => {
              const isChosen = selectedIdeaId === idea.id;
              return (
                <div
                  key={idea.id}
                  className={`p-4 rounded-xl border transition-all flex flex-col justify-between gap-3 ${
                    isChosen
                      ? 'bg-emerald-500/10 border-emerald-500 ring-1 ring-emerald-500/40'
                      : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        Ide #{idea.index} • {idea.angleTag}
                      </span>
                      {isChosen && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300">
                          <Check className="w-3.5 h-3.5" /> Terpilih
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-white leading-snug">{idea.title}</h4>
                    <p className="text-xs text-amber-200/90 bg-amber-500/5 border border-amber-500/15 rounded-lg p-2">
                      <span className="font-semibold">Hook (3s):</span> {idea.hook}
                    </p>
                    <p className="text-xs text-slate-300 leading-relaxed">{idea.synopsis}</p>
                    <p className="text-[11px] text-slate-400">
                      <span className="font-semibold text-sky-300">4 Karakter:</span>{' '}
                      {idea.charactersNote}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectIdea(idea)}
                    className={`w-full py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      isChosen
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200'
                    }`}
                  >
                    {isChosen ? '✓ Sudah Dikunci ke Production Brief' : 'Pilih Ide Ini & Isi Otomatis'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <div className="pt-2 border-t border-slate-800/80 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-slate-400">
              Opsional: Ingin variasi dari ChatGPT / Gemini / Claude? Salin Prompt 1 di bawah ini:
            </span>
            <button
              type="button"
              onClick={handleCopyRegenerate}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-rose-300 border border-rose-500/30 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              {copiedRegen ? 'Disalin!' : 'Salin Perintah "TIDAK SETUJU"'}
            </button>
          </div>

          <CopyBox
            title="PROMPT 1 — Executive Creative Director (Salin ke AI Chat Eksternal)"
            subtitle="Tempelkan prompt ini ke Gemini atau ChatGPT jika ingin brainstorming tambahan."
            badge={`Gaya #${selectedStyle.id} • ${stage1.aspectRatio} • ${stage1.durationLabel}`}
            content={buildPrompt1(project)}
            defaultCollapsed={true}
          />
        </div>
      </div>

      {/* Section D: Lock Production Brief Handoff */}
      <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Lightbulb className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-base font-bold text-white">
                4. Kunci Production Brief (Hasil Pilihan dari 10 Ide)
              </h3>
              <p className="text-xs text-slate-400">
                Masukkan ide cerita terbaik yang Anda pilih (atau tulis sendiri) untuk dikirim otomatis ke Tahap 2.
              </p>
            </div>
          </div>
          {isBriefReady && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" /> Brief Siap Dikirim
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Judul Cerita Terpilih <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={stage1.selectedIdeaTitle}
              onChange={(e) => updateField('selectedIdeaTitle', e.target.value)}
              placeholder="Contoh: Detektif Prisma & Rahasia 7 Warna Langit"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Hook (3 Detik Pertama)
            </label>
            <input
              type="text"
              value={stage1.selectedIdeaHook}
              onChange={(e) => updateField('selectedIdeaHook', e.target.value)}
              placeholder="Contoh: Kiko kaget cahaya senternya pecah jadi pelangi!"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label className="text-xs font-semibold text-slate-300">
              Sinopsis Singkat <span className="text-rose-400">*</span>
            </label>
            <textarea
              rows={3}
              value={stage1.selectedIdeaSynopsis}
              onChange={(e) => updateField('selectedIdeaSynopsis', e.target.value)}
              placeholder="Ringkasan alur cerita dari awal hingga akhir..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label className="text-xs font-semibold text-slate-300">
              Konsep 4 Karakter Utama
            </label>
            <input
              type="text"
              value={stage1.selectedIdeaCharactersNote}
              onChange={(e) => updateField('selectedIdeaCharactersNote', e.target.value)}
              placeholder="Contoh: Kiko (penasaran), Maya (ilmuwan), Bimo (humoris), Pip (robot mini)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <CopyBox
          title="PRODUCTION BRIEF HANDOFF BLOCK (Otomatis Terhubung ke Tahap 2)"
          content={buildProductionBriefHandoff(project)}
          accentColor="emerald"
          defaultCollapsed={true}
        />

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onNextStage}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
          >
            Lanjut ke Tahap 2: Scriptwriter & QC Gate
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

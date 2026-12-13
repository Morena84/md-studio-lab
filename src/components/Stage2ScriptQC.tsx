import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Lock,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  Wand2,
} from 'lucide-react';
import type {
  CharacterProfile,
  QCStatus,
  ScriptScene,
  Stage2Data,
  StudioProject,
} from '../types/studio';
import {
  buildCharacterIdentityToken,
  buildPrompt2,
  buildWardrobeLockSummary,
  getActiveCharacters,
  getStyleById,
} from '../utils/promptBuilder';
import {
  generateDraftScriptAndQC,
  parseDurationToSeconds,
} from '../utils/storyEngine';
import { CopyBox } from './CopyBox';

interface Stage2Props {
  project: StudioProject;
  onChange: (updated: Stage2Data) => void;
  onPrevStage: () => void;
  onNextStage: () => void;
}

export const Stage2ScriptQC: React.FC<Stage2Props> = ({
  project,
  onChange,
  onPrevStage,
  onNextStage,
}) => {
  const { stage2 } = project;
  const activeCount = stage2.activeCharacterCount ?? 4;
  const activeCharacters = getActiveCharacters(project);

  const updateCharacter = (
    index: number,
    field: keyof CharacterProfile,
    value: string
  ) => {
    const nextChars = [...stage2.characters] as Stage2Data['characters'];
    nextChars[index] = { ...nextChars[index], [field]: value };
    onChange({ ...stage2, characters: nextChars });
  };

  const addScene = () => {
    const lastScene = stage2.scenes[stage2.scenes.length - 1];
    const nextNum = stage2.scenes.length + 1;
    const startSec = stage2.scenes.reduce((acc, s) => acc + (s.durationSec || 5), 0);
    const endSec = startSec + 10;
    const fmt = (sec: number) =>
      `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

    const newScene: ScriptScene = {
      id: `scene_${Date.now()}`,
      sceneNumber: nextNum,
      timestamp: `${fmt(startSec)}–${fmt(endSec)}`,
      durationSec: 10,
      characterIds: lastScene ? [...lastScene.characterIds] : ['char_1'],
      visualAction: '',
      dialogueOrVO: '',
    };
    onChange({ ...stage2, scenes: [...stage2.scenes, newScene] });
  };

  const updateScene = (
    sceneId: string,
    patch: Partial<ScriptScene>
  ) => {
    const nextScenes = stage2.scenes.map((s) =>
      s.id === sceneId ? { ...s, ...patch } : s
    );
    onChange({ ...stage2, scenes: nextScenes });
  };

  const toggleSceneChar = (sceneId: string, charId: string) => {
    const scene = stage2.scenes.find((s) => s.id === sceneId);
    if (!scene) return;
    const exists = scene.characterIds.includes(charId);
    const nextIds = exists
      ? scene.characterIds.filter((id) => id !== charId)
      : [...scene.characterIds, charId];
    updateScene(sceneId, { characterIds: nextIds });
  };

  const removeScene = (sceneId: string) => {
    if (stage2.scenes.length <= 1) return;
    const filtered = stage2.scenes
      .filter((s) => s.id !== sceneId)
      .map((s, idx) => ({ ...s, sceneNumber: idx + 1 }));
    onChange({ ...stage2, scenes: filtered });
  };

  const toggleQCCheck = (key: keyof Stage2Data['qc']['checks']) => {
    const nextChecks = {
      ...stage2.qc.checks,
      [key]: !stage2.qc.checks[key],
    };
    const allPassed = Object.values(nextChecks).every(Boolean);
    const nextStatus: QCStatus = allPassed
      ? 'LOLOS_QC'
      : stage2.qc.revisionCount > 0
      ? 'REVISI_DIPERLUKAN'
      : 'BELUM_AUDIT';

    onChange({
      ...stage2,
      qc: {
        ...stage2.qc,
        checks: nextChecks,
        status: nextStatus,
      },
    });
  };

  const incrementRevision = () => {
    const nextCount = Math.min(3, stage2.qc.revisionCount + 1);
    onChange({
      ...stage2,
      qc: {
        ...stage2.qc,
        revisionCount: nextCount,
        status:
          Object.values(stage2.qc.checks).every(Boolean)
            ? 'LOLOS_QC'
            : 'REVISI_DIPERLUKAN',
      },
    });
  };

  const allChecksPassed = Object.values(stage2.qc.checks).every(Boolean);

  return (
    <div className="space-y-8">
      {/* Stage Intro Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-sky-500/10 via-slate-900 to-slate-900 border border-sky-500/25">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-300 text-xs font-semibold">
              <FileText className="w-3.5 h-3.5" />
              Tahap 2 • Scriptwriter, Wardrobe Lock & Mandatory QC Director
            </div>
            <h2 className="text-xl font-bold text-white">
              Kunci 4 Kostum Karakter, Susun Naskah & Audit QC
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Kunci detail pakaian <strong>4 Karakter Utama</strong> (gunakan bahasa Inggris untuk detail pakaian agar siap pakai di Tahap 3), salin <strong>Prompt 2</strong> ke AI chat, lalu pastikan naskah lolos 4 kriteria QC ramah anak usia 5–18 tahun.
            </p>
          </div>
          <div className="text-xs bg-slate-950/70 border border-slate-800 rounded-xl p-3 text-slate-300 max-w-xs space-y-1.5">
            <p className="font-semibold text-sky-300">🔒 Gaya & Wardrobe Lock:</p>
            <p>
              Gaya Aktif: <strong className="text-white">#{project.stage1.styleId} {getStyleById(project.stage1.styleId).name}</strong>
            </p>
            <p>
              Kostum 4 karakter <strong>tidak boleh berubah</strong> dari detik pertama hingga akhir agar AI video konsisten.
            </p>
          </div>
        </div>
      </div>

      {/* Section 1: Active Character Wardrobe Lock (1-4 Characters) */}
      <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-sky-400" />
            <div>
              <h3 className="text-base font-bold text-white">
                1. Master Roster & Wardrobe Lock ({activeCount} Karakter Aktif)
              </h3>
              <p className="text-xs text-slate-400">
                Hanya karakter aktif yang diperlukan cerita yang dikunci kostumnya (tanpa karakter figuran tambahan).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl p-1">
            <span className="text-[11px] text-slate-400 px-2">Karakter Aktif:</span>
            {([1, 2, 3, 4] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => onChange({ ...stage2, activeCharacterCount: n })}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  activeCount === n
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {activeCharacters.map((char, idx) => {
            const isMissingOutfit =
              !char.topWear.trim() || !char.bottomWear.trim() || !char.primaryColors.trim();
            return (
              <div
                key={char.id}
                className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/40 text-xs font-bold flex items-center justify-center">
                      {char.slotNumber}
                    </span>
                    <input
                      type="text"
                      value={char.name}
                      onChange={(e) => updateCharacter(idx, 'name', e.target.value)}
                      className="bg-transparent text-sm font-bold text-white focus:outline-none border-b border-transparent focus:border-sky-500 px-1"
                    />
                  </div>
                  {isMissingOutfit ? (
                    <span className="inline-flex items-center gap-1 text-[11px] text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/30">
                      <AlertTriangle className="w-3 h-3" /> Lengkapi Kostum
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                      <Lock className="w-3 h-3" /> Wardrobe Locked
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Usia / Peran</label>
                    <input
                      type="text"
                      value={char.ageOrRole}
                      onChange={(e) => updateCharacter(idx, 'ageOrRole', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Kepribadian</label>
                    <input
                      type="text"
                      value={char.personality}
                      onChange={(e) => updateCharacter(idx, 'personality', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[11px] text-slate-400 mb-1">Rambut & Wajah (EN)</label>
                    <input
                      type="text"
                      value={char.hairAndFace}
                      onChange={(e) => updateCharacter(idx, 'hairAndFace', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Atasan / Top (EN)</label>
                    <input
                      type="text"
                      value={char.topWear}
                      onChange={(e) => updateCharacter(idx, 'topWear', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Bawahan / Bottom (EN)</label>
                    <input
                      type="text"
                      value={char.bottomWear}
                      onChange={(e) => updateCharacter(idx, 'bottomWear', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Alas Kaki (EN)</label>
                    <input
                      type="text"
                      value={char.footwear}
                      onChange={(e) => updateCharacter(idx, 'footwear', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Aksesori / Topi (EN)</label>
                    <input
                      type="text"
                      value={char.accessories}
                      onChange={(e) => updateCharacter(idx, 'accessories', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[11px] text-slate-400 mb-1">Warna Dominan (EN)</label>
                    <input
                      type="text"
                      value={char.primaryColors}
                      onChange={(e) => updateCharacter(idx, 'primaryColors', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/80 space-y-1">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-400">
                    Visual Identity Token (Otomatis Dipakai di Setiap Klip):
                  </div>
                  <p className="text-[11px] font-mono text-slate-300 bg-slate-900 px-2.5 py-1.5 rounded border border-slate-800">
                    {buildCharacterIdentityToken(char)}
                  </p>
                  <p className="text-[10px] text-slate-500">{buildWardrobeLockSummary(char)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 2: Prompt 2 Copy-Paste */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-sky-400" />
          <h3 className="text-base font-bold text-white">
            2. Salin Prompt 2 ke AI Chat untuk Menulis Naskah & Audit QC Otomatis
          </h3>
        </div>
        <CopyBox
          title="PROMPT 2 — Scriptwriter & QC Director (Naskah + Audit Keamanan Anak)"
          subtitle="Brief dari Tahap 1 dan 4 Karakter Wardrobe Lock sudah otomatis dimasukkan ke dalam prompt ini."
          badge={`Target: ${project.stage1.durationLabel}`}
          content={buildPrompt2(project)}
          accentColor="sky"
          defaultCollapsed={true}
        />
      </div>

      {/* Section 3: Timed Scene Editor */}
      <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white">
              3. Editor Naskah & Dialog Berbasis Timestamp ({stage2.scenes.reduce((a, s) => a + (s.durationSec || 0), 0)}s / Target {parseDurationToSeconds(project.stage1.durationLabel)}s)
            </h3>
            <p className="text-xs text-slate-400">
              Pecah naskah final menjadi adegan berurutan agar total durasi tepat sesuai target ({project.stage1.durationLabel}).
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                const draft = generateDraftScriptAndQC(project);
                onChange({
                  ...stage2,
                  scenes: draft.scenes,
                  qc: {
                    status: 'LOLOS_QC',
                    revisionCount: 0,
                    checks: {
                      factualAccuracy: true,
                      clarityAndFlow: true,
                      languageAndTone: true,
                      culturalSafety: true,
                    },
                    auditNotes: draft.auditNotes,
                  },
                });
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition-colors cursor-pointer"
            >
              <Wand2 className="w-4 h-4" /> Generate Naskah & QC Otomatis
            </button>
            <button
              type="button"
              onClick={addScene}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Tambah Adegan
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {stage2.scenes.map((scene) => (
            <div
              key={scene.id}
              className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-300 border border-sky-500/30">
                    Scene {scene.sceneNumber}
                  </span>
                  <input
                    type="text"
                    value={scene.timestamp}
                    onChange={(e) => updateScene(scene.id, { timestamp: e.target.value })}
                    placeholder="00:00–00:10"
                    className="w-32 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white"
                  />
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <span>Durasi:</span>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={scene.durationSec}
                      onChange={(e) =>
                        updateScene(scene.id, { durationSec: Number(e.target.value) || 5 })
                      }
                      className="w-16 px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                    <span>detik</span>
                  </div>
                </div>

                {stage2.scenes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeScene(scene.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                    title="Hapus adegan"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Characters Present */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-400 mr-1">Karakter Aktif Hadir:</span>
                {activeCharacters.map((char) => {
                  const active = scene.characterIds.includes(char.id);
                  return (
                    <button
                      key={char.id}
                      type="button"
                      onClick={() => toggleSceneChar(scene.id, char.id)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                        active
                          ? 'bg-sky-500/20 text-sky-200 border-sky-400'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {char.name}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                    Aksi Visual (Apa yang terlihat di layar)
                  </label>
                  <textarea
                    rows={2}
                    value={scene.visualAction}
                    onChange={(e) => updateScene(scene.id, { visualAction: e.target.value })}
                    placeholder="Jelaskan posisi & gerakan karakter..."
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                    Dialog / Voiceover (VO)
                  </label>
                  <textarea
                    rows={2}
                    value={scene.dialogueOrVO}
                    onChange={(e) => updateScene(scene.id, { dialogueOrVO: e.target.value })}
                    placeholder='Contoh: Kiko: "Wah, lihat pelangi itu!"'
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 4: Mandatory QC & Censorship Gate */}
      <div
        className={`p-6 rounded-2xl border space-y-5 ${
          allChecksPassed
            ? 'bg-emerald-500/5 border-emerald-500/35'
            : 'bg-slate-900/70 border-slate-800'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {allChecksPassed ? (
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
            ) : (
              <ShieldAlert className="w-6 h-6 text-amber-400" />
            )}
            <div>
              <h3 className="text-base font-bold text-white">
                4. Mandatory QC & Censorship Gate (Maksimal 3 Revisi)
              </h3>
              <p className="text-xs text-slate-400">
                Centang seluruh 4 kriteria audit di bawah ini sebelum masuk ke Tahap 3.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
              Revisi {stage2.qc.revisionCount}/3
            </span>
            <button
              type="button"
              onClick={incrementRevision}
              disabled={stage2.qc.revisionCount >= 3}
              className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 cursor-pointer"
            >
              + Catat Revisi
            </button>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border ${
                allChecksPassed
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
              }`}
            >
              {allChecksPassed ? 'STATUS: LOLOS QC (SIAP PRODUKSI)' : 'BELUM LOLOS QC'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            {
              key: 'factualAccuracy' as const,
              title: '1. Akurasi Fakta (Factual Accuracy)',
              desc: 'Tidak ada klaim palsu, statistik karangan, atau informasi menyesatkan.',
            },
            {
              key: 'clarityAndFlow' as const,
              title: '2. Kejelasan & Alur (Usia 5–18)',
              desc: 'Kalimat mudah diucapkan, tidak berbelit-belit, dan alur mudah dipahami.',
            },
            {
              key: 'languageAndTone' as const,
              title: '3. Bahasa & Nada (Language & Tone)',
              desc: 'Bebas kata kasar, umpatan, ejekan, atau bullying.',
            },
            {
              key: 'culturalSafety' as const,
              title: '4. Keamanan Sosial & Budaya (Zero SARA)',
              desc: 'Bebas rasisme, diskriminasi, dan elemen ofensif.',
            },
          ].map((item) => {
            const checked = stage2.qc.checks[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => toggleQCCheck(item.key)}
                className={`p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                  checked
                    ? 'bg-emerald-500/10 border-emerald-500/40'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div
                  className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center border shrink-0 ${
                    checked
                      ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                      : 'border-slate-600 bg-slate-900'
                  }`}
                >
                  {checked && <CheckCircle2 className="w-3.5 h-3.5" />}
                </div>
                <div>
                  <div className="text-xs font-bold text-white">{item.title}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{item.desc}</div>
                </div>
              </button>
            );
          })}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Catatan Log Audit QC
          </label>
          <input
            type="text"
            value={stage2.qc.auditNotes}
            onChange={(e) =>
              onChange({
                ...stage2,
                qc: { ...stage2.qc, auditNotes: e.target.value },
              })
            }
            placeholder="Contoh: Revisi 0/3 — LOLOS QC. Semua fakta sudah diverifikasi dan aman untuk usia 5–18."
            className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onPrevStage}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Tahap 1
          </button>

          <button
            type="button"
            onClick={onNextStage}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
          >
            Lanjut ke Tahap 3: DoP, Lighting & AI Prompts
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

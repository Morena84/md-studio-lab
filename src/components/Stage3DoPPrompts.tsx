import React from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  Film,
  Plus,
  Sparkles,
  Trash2,
  UserCheck,
  Video,
  Wand2,
} from 'lucide-react';
import {
  CAMERA_ANGLES,
  CAMERA_MOVEMENTS,
  LIGHTING_SETUPS,
  VIDEO_PLATFORMS,
} from '../data/catalog';
import type {
  ClipDuration,
  ClipShot,
  Stage3Data,
  StudioProject,
  VideoPlatform,
} from '../types/studio';
import {
  buildCharacterIdentityToken,
  buildCharacterSheetPrompt,
  buildKeyframeImagePrompt,
  buildPrompt3,
  buildVideoMotionPrompt,
  getActiveCharacters,
  getStyleById,
} from '../utils/promptBuilder';
import { parseDurationToSeconds } from '../utils/storyEngine';
import { CopyBox } from './CopyBox';

interface Stage3Props {
  project: StudioProject;
  onChange: (updated: Stage3Data) => void;
  onPrevStage: () => void;
}

export const Stage3DoPPrompts: React.FC<Stage3Props> = ({
  project,
  onChange,
  onPrevStage,
}) => {
  const { stage1, stage2, stage3 } = project;
  const style = getStyleById(stage1.styleId);
  const activeCharacters = getActiveCharacters(project);
  const isQCPassed = stage2.qc.status === 'LOLOS_QC';

  const autoGenerateClipsFromScript = () => {
    const segDur = stage3.clipDuration;
    const generated: ClipShot[] = [];
    let currentTime = 0;

    const fmt = (sec: number) =>
      `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

    const lockedLighting =
      stage3.masterLighting || LIGHTING_SETUPS[0].value;
    const lockedLocation =
      stage3.masterLocationEn?.trim() ||
      `unified storytelling environment for "${stage1.selectedIdeaTitle || stage1.topic || 'the story'}"`;

    // Calculate total clips upfront for proper opening -> middle -> finale camera pacing
    const totalClipsEstimate = stage2.scenes.reduce(
      (sum, sc) => sum + Math.max(1, Math.ceil((sc.durationSec || segDur) / segDur)),
      0
    );

    const middleAngles = [
      CAMERA_ANGLES[0].value, // Eye-Level Medium Shot
      CAMERA_ANGLES[5].value, // Over-the-Shoulder (OTS)
      CAMERA_ANGLES[2].value, // Low-Angle Hero Shot
      CAMERA_ANGLES[4].value, // Close-Up Reaction
    ];
    const middleMovements = [
      CAMERA_MOVEMENTS[1].value, // Static Tripod (best for continuity)
      CAMERA_MOVEMENTS[0].value, // Slow Push-In
      CAMERA_MOVEMENTS[2].value, // Gentle Pan
      CAMERA_MOVEMENTS[4].value, // Tracking Side Shot
    ];

    stage2.scenes.forEach((scene, sIdx) => {
      const chunks = Math.max(1, Math.ceil((scene.durationSec || segDur) / segDur));
      for (let i = 0; i < chunks; i++) {
        const clipNum = generated.length + 1;
        const start = currentTime;
        const end = currentTime + segDur;
        currentTime = end;

        const isFirst = clipNum === 1;
        const isLast = clipNum === totalClipsEstimate;

        const angle = isFirst
          ? CAMERA_ANGLES[1].value // Wide Establishing Shot
          : isLast
          ? CAMERA_ANGLES[1].value // Wide Establishing Finale
          : middleAngles[(clipNum - 2) % middleAngles.length];

        const movement = isFirst
          ? CAMERA_MOVEMENTS[0].value // Slow Push-In
          : isLast
          ? CAMERA_MOVEMENTS[5].value // Gentle Pull-Back Reveal
          : middleMovements[(clipNum - 2) % middleMovements.length];

        const prevScene = sIdx > 0 ? stage2.scenes[sIdx - 1] : null;
        const continuityBridge = isFirst
          ? `Opening shot establishing ${lockedLocation}`
          : i > 0
          ? `Direct continuation (Part ${i + 1}/${chunks}) of Scene ${scene.sceneNumber} in ${lockedLocation}`
          : `Seamless transition from Scene ${prevScene?.sceneNumber || sIdx} in the same ${lockedLocation}`;

        const actionText = scene.visualAction.trim() || `characters interacting in ${lockedLocation}`;
        const dialogueText = scene.dialogueOrVO.trim();

        const motionText =
          chunks > 1
            ? i === 0
              ? `Part 1 (Setup): characters begin the action (${actionText.slice(0, 100)}) while maintaining eye contact and natural posture`
              : `Part 2 (Reaction): characters react expressively${dialogueText ? ` while delivering "${dialogueText.slice(0, 80)}"` : ''} right after the previous beat`
            : `${actionText.slice(0, 110)}${dialogueText ? `; expressive reaction while delivering "${dialogueText.slice(0, 80)}"` : ''}`;

        generated.push({
          id: `clip_${Date.now()}_${clipNum}`,
          clipNumber: clipNum,
          timestampRange: `${fmt(start)}–${fmt(end)}`,
          durationSec: segDur,
          characterIds: [...scene.characterIds],
          cameraAngle: angle,
          cameraMovement: movement,
          lightingSetup: lockedLighting,
          sceneDescriptionEn: `${continuityBridge}. Visual beat: ${actionText}`,
          motionDescriptionEn: motionText,
        });
      }
    });

    onChange({
      ...stage3,
      masterLocationEn: lockedLocation,
      masterLighting: lockedLighting,
      clips: generated,
    });
  };

  const addClip = () => {
    const nextNum = stage3.clips.length + 1;
    const start = (nextNum - 1) * stage3.clipDuration;
    const end = nextNum * stage3.clipDuration;
    const fmt = (sec: number) =>
      `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

    const newClip: ClipShot = {
      id: `clip_${Date.now()}`,
      clipNumber: nextNum,
      timestampRange: `${fmt(start)}–${fmt(end)}`,
      durationSec: stage3.clipDuration,
      characterIds: ['char_1'],
      cameraAngle: CAMERA_ANGLES[0].value,
      cameraMovement: CAMERA_MOVEMENTS[0].value,
      lightingSetup: LIGHTING_SETUPS[0].value,
      sceneDescriptionEn: '',
      motionDescriptionEn: '',
    };
    onChange({ ...stage3, clips: [...stage3.clips, newClip] });
  };

  const updateClip = (clipId: string, patch: Partial<ClipShot>) => {
    const nextClips = stage3.clips.map((c) =>
      c.id === clipId ? { ...c, ...patch } : c
    );
    onChange({ ...stage3, clips: nextClips });
  };

  const toggleClipChar = (clipId: string, charId: string) => {
    const clip = stage3.clips.find((c) => c.id === clipId);
    if (!clip) return;
    const exists = clip.characterIds.includes(charId);
    const nextIds = exists
      ? clip.characterIds.filter((id) => id !== charId)
      : [...clip.characterIds, charId];
    updateClip(clipId, { characterIds: nextIds });
  };

  const removeClip = (clipId: string) => {
    const filtered = stage3.clips
      .filter((c) => c.id !== clipId)
      .map((c, idx) => ({ ...c, clipNumber: idx + 1 }));
    onChange({ ...stage3, clips: filtered });
  };

  return (
    <div className="space-y-8">
      {/* Stage Intro Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-violet-500/10 via-slate-900 to-slate-900 border border-violet-500/25">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-xs font-semibold">
              <Camera className="w-3.5 h-3.5" />
              Tahap 3 • Director of Photography (DoP) & Senior AI Prompt Engineer
            </div>
            <h2 className="text-xl font-bold text-white">
              Character Sheet, Shot List & Prompt Gambar/Video Anti-Drift
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Semua prompt di bawah otomatis berbahasa Inggris dengan standar produksi AI (Midjourney, Flux, Kling, Runway, Veo, Hailuo) dan mengulang detail baju lengkap di setiap klip agar kostum tidak pernah berubah.
            </p>
          </div>
          <div className="text-xs bg-slate-950/70 border border-slate-800 rounded-xl p-3 text-slate-300 max-w-xs space-y-1">
            <p className="font-semibold text-violet-300">🎬 Konfigurasi Aktif:</p>
            <p>• Gaya: #{style.id} {style.name}</p>
            <p>• Rasio: {stage1.aspectRatio} • Klip: {stage3.clipDuration} detik</p>
          </div>
        </div>
      </div>

      {/* QC Warning if not passed */}
      {!isQCPassed && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/35 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
            <div className="text-xs text-amber-200">
              <strong>Perhatian:</strong> Naskah di Tahap 2 belum berstatus{' '}
              <code className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-100">
                STATUS: LOLOS QC
              </code>
              . Disarankan menyelesaikan audit 4 kriteria QC terlebih dahulu.
            </div>
          </div>
          <button
            type="button"
            onClick={onPrevStage}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer"
          >
            Buka Audit QC Tahap 2
          </button>
        </div>
      )}

      {/* Render Settings + Prompt 3 */}
      <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              Durasi Segmentasi per Klip Video
            </label>
            <div className="flex gap-2">
              {([5, 10] as ClipDuration[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => onChange({ ...stage3, clipDuration: d })}
                  className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    stage3.clipDuration === d
                      ? 'bg-violet-500 text-white border-violet-400'
                      : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {d} Detik / Klip
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              Platform AI Video Target
            </label>
            <select
              value={stage3.targetPlatform}
              onChange={(e) =>
                onChange({ ...stage3, targetPlatform: e.target.value as VideoPlatform })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-violet-500"
            >
              {VIDEO_PLATFORMS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.value} — {p.note}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              Kunci Lokasi Utama (Agar Semua Klip Nyambung)
            </label>
            <input
              type="text"
              value={stage3.masterLocationEn ?? ''}
              onChange={(e) =>
                onChange({ ...stage3, masterLocationEn: e.target.value })
              }
              placeholder="Contoh: lush prehistoric dinosaur jungle clearing with giant ferns"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              Kunci Pencahayaan Utama (Konsisten Antar-Klip)
            </label>
            <select
              value={stage3.masterLighting || LIGHTING_SETUPS[0].value}
              onChange={(e) =>
                onChange({ ...stage3, masterLighting: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-violet-500"
            >
              {LIGHTING_SETUPS.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label} — {l.tip}
                </option>
              ))}
            </select>
          </div>
        </div>

        <CopyBox
          title="PROMPT 3 — DoP, Lighting & AI Prompt Engineer (Salin ke AI Chat jika ingin di-generate AI)"
          subtitle="Berisi Master Roster, Naskah QC, Gaya Visual, Rasio Aspek, dan aturan Anti-Drift lengkap."
          badge={`${stage3.targetPlatform} • ${stage3.clipDuration}s/klip • ${stage1.aspectRatio}`}
          content={buildPrompt3(project)}
          accentColor="violet"
          defaultCollapsed={true}
        />
      </div>

      {/* SECTION 1: Master Character Reference Sheet Prompts */}
      <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
        <div className="flex items-center gap-2.5">
          <UserCheck className="w-5 h-5 text-violet-400" />
          <div>
            <h3 className="text-base font-bold text-white">
              Section 1: Character Reference Sheet Prompts ({activeCharacters.length} Karakter Aktif)
            </h3>
            <p className="text-xs text-slate-400">
              Hanya karakter aktif dari Tahap 2 yang dibuatkan lembar referensi, sudah terkunci dengan gaya #{style.id} {style.name}.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {activeCharacters.map((char) => (
            <div key={char.id} className="space-y-2">
              <CopyBox
                title={`Karakter ${char.slotNumber}: ${char.name}`}
                subtitle={`Identity Token: ${buildCharacterIdentityToken(char)}`}
                content={buildCharacterSheetPrompt(char, stage1.styleId)}
                accentColor="violet"
              />
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2 & 3: Cinematography Shot List & Ready-to-Render Clips */}
      <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Film className="w-5 h-5 text-violet-400" />
            <div>
              <h3 className="text-base font-bold text-white">
                Section 2 & 3: Shot List Sinematografi & Prompt Siap Render ({stage3.clips.length} Klip • Total {stage3.clips.reduce((a, c) => a + c.durationSec, 0)}s / Target {parseDurationToSeconds(stage1.durationLabel)}s)
              </h3>
              <p className="text-xs text-slate-400">
                Klik tombol <strong>Auto-Generate dari Naskah</strong> untuk memecah naskah Tahap 2 menjadi klip {stage3.clipDuration} detik lengkap dengan angle, lighting, dan prompt anti-drift.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={autoGenerateClipsFromScript}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-500 hover:bg-violet-400 text-white font-bold text-xs shadow-lg shadow-violet-500/20 transition-all cursor-pointer"
            >
              <Wand2 className="w-4 h-4" /> Auto-Generate dari Naskah Tahap 2
            </button>
            <button
              type="button"
              onClick={addClip}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Tambah Klip Manual
            </button>
          </div>
        </div>

        {stage3.clips.length === 0 ? (
          <div className="p-8 rounded-xl bg-slate-950/60 border border-dashed border-slate-700 text-center space-y-3">
            <Video className="w-8 h-8 text-slate-500 mx-auto" />
            <p className="text-sm text-slate-300 font-medium">
              Belum ada klip di Shot List.
            </p>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Klik <strong>Auto-Generate dari Naskah Tahap 2</strong> di atas untuk langsung membuat Shot List, Keyframe Image Prompt, dan Video Motion Prompt secara otomatis!
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {stage3.clips.map((clip) => {
              const angleTip = CAMERA_ANGLES.find((a) => a.value === clip.cameraAngle)?.tip;
              const moveTip = CAMERA_MOVEMENTS.find((m) => m.value === clip.cameraMovement)?.tip;
              const lightTip = LIGHTING_SETUPS.find((l) => l.value === clip.lightingSetup)?.tip;

              return (
                <div
                  key={clip.id}
                  className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4"
                >
                  {/* Clip Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="px-3 py-1 rounded-lg bg-violet-500/20 text-violet-300 border border-violet-500/40 text-xs font-bold">
                        Clip {String(clip.clipNumber).padStart(2, '0')}
                      </span>
                      <input
                        type="text"
                        value={clip.timestampRange}
                        onChange={(e) =>
                          updateClip(clip.id, { timestampRange: e.target.value })
                        }
                        className="w-28 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white"
                      />
                      <span className="text-xs text-slate-400">{clip.durationSec} detik</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeClip(clip.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                      title="Hapus klip"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Characters in Clip */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-slate-400 mr-1">
                      Karakter di Klip Ini (otomatis mengulang kostum lengkap):
                    </span>
                    {activeCharacters.map((char) => {
                      const active = clip.characterIds.includes(char.id);
                      return (
                        <button
                          key={char.id}
                          type="button"
                          onClick={() => toggleClipChar(clip.id, char.id)}
                          className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                            active
                              ? 'bg-violet-500/25 text-violet-200 border-violet-400'
                              : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          {char.name}
                        </button>
                      );
                    })}
                  </div>

                  {/* DoP Controls with Beginner Tooltips */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="block text-[11px] font-semibold text-slate-300">
                        Camera Angle & Framing
                      </label>
                      <select
                        value={clip.cameraAngle}
                        onChange={(e) =>
                          updateClip(clip.id, { cameraAngle: e.target.value })
                        }
                        className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                      >
                        {CAMERA_ANGLES.map((a) => (
                          <option key={a.value} value={a.value}>
                            {a.label}
                          </option>
                        ))}
                      </select>
                      {angleTip && (
                        <p className="text-[11px] text-slate-400 leading-snug">{angleTip}</p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-semibold text-slate-300">
                        Camera Movement
                      </label>
                      <select
                        value={clip.cameraMovement}
                        onChange={(e) =>
                          updateClip(clip.id, { cameraMovement: e.target.value })
                        }
                        className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                      >
                        {CAMERA_MOVEMENTS.map((m) => (
                          <option key={m.value} value={m.value}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                      {moveTip && (
                        <p className="text-[11px] text-slate-400 leading-snug">{moveTip}</p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-semibold text-slate-300">
                        Lighting Setup
                      </label>
                      <select
                        value={clip.lightingSetup}
                        onChange={(e) =>
                          updateClip(clip.id, { lightingSetup: e.target.value })
                        }
                        className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                      >
                        {LIGHTING_SETUPS.map((l) => (
                          <option key={l.value} value={l.value}>
                            {l.label}
                          </option>
                        ))}
                      </select>
                      {lightTip && (
                        <p className="text-[11px] text-slate-400 leading-snug">{lightTip}</p>
                      )}
                    </div>
                  </div>

                  {/* Scene & Motion Description Inputs */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                        Setting Lokasi & Pose Awal (English disarankan)
                      </label>
                      <textarea
                        rows={2}
                        value={clip.sceneDescriptionEn}
                        onChange={(e) =>
                          updateClip(clip.id, { sceneDescriptionEn: e.target.value })
                        }
                        placeholder="e.g., cozy wooden porch after rain, rainbow in the sky..."
                        className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                        Gerakan Karakter & Ekspresi {clip.durationSec} Detik (English disarankan)
                      </label>
                      <textarea
                        rows={2}
                        value={clip.motionDescriptionEn}
                        onChange={(e) =>
                          updateClip(clip.id, { motionDescriptionEn: e.target.value })
                        }
                        placeholder="e.g., Kiko points excitedly toward the sky with amazed eyes..."
                        className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-violet-500"
                      />
                    </div>
                  </div>

                  {/* Synthesized Prompts */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1">
                    <CopyBox
                      title={`Keyframe Image Prompt (Clip ${String(clip.clipNumber).padStart(2, '0')})`}
                      subtitle="Langkah 1: Generate gambar awal di Midjourney / Flux / Gemini."
                      badge={`--ar ${stage1.aspectRatio}`}
                      content={buildKeyframeImagePrompt(clip, project)}
                      accentColor="sky"
                    />

                    <CopyBox
                      title={`Video Motion Prompt (${clip.durationSec}s — ${stage3.targetPlatform})`}
                      subtitle="Langkah 2: Animasikan gambar di atas dengan proteksi Anti-Drift."
                      badge="Wardrobe Lock Active"
                      content={buildVideoMotionPrompt(clip, project)}
                      accentColor="emerald"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onPrevStage}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Tahap 2
        </button>
        <div className="inline-flex items-center gap-2 text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-4 py-2 rounded-xl">
          <Sparkles className="w-4 h-4" />
          Siap Produksi! Gunakan tombol <strong>Export Bible</strong> di pojok kanan atas untuk menyimpan semua dokumen.
        </div>
      </div>
    </div>
  );
};

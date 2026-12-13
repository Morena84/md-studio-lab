import { VISUAL_STYLES } from '../data/catalog';
import type {
  CharacterProfile,
  ClipShot,
  StudioProject,
  VisualStyle,
} from '../types/studio';

export function getStyleById(styleId: number): VisualStyle {
  return VISUAL_STYLES.find((s) => s.id === styleId) || VISUAL_STYLES[0];
}

export function getActiveCharacters(project: StudioProject): CharacterProfile[] {
  const count = project.stage2.activeCharacterCount ?? 4;
  return project.stage2.characters.slice(0, count);
}

/**
 * Builds an explicit, pronoun-free Visual Identity Token for a character
 * so every image/video prompt repeats exact hair, face, and locked outfit.
 */
export function buildCharacterIdentityToken(char: CharacterProfile): string {
  if (char.customEnglishToken.trim()) {
    return `${char.name} (${char.customEnglishToken.trim()})`;
  }
  const parts = [
    char.hairAndFace.trim(),
    char.topWear.trim() ? `wearing ${char.topWear.trim()}` : '',
    char.bottomWear.trim() ? `paired with ${char.bottomWear.trim()}` : '',
    char.footwear.trim() && !char.footwear.toLowerCase().includes('none')
      ? `and ${char.footwear.trim()}`
      : '',
    char.accessories.trim() ? `with ${char.accessories.trim()}` : '',
  ].filter(Boolean);

  return `${char.name} (${parts.join(', ')})`;
}

export function buildWardrobeLockSummary(char: CharacterProfile): string {
  return `[WARDROBE LOCK] ${char.name}: Top: ${char.topWear || '-'} | Bottom: ${char.bottomWear || '-'} | Footwear: ${char.footwear || '-'} | Accessories: ${char.accessories || '-'} | Colors: ${char.primaryColors || '-'}`;
}

/**
 * Stage 1: Updated Prompt 1 (Executive Creative Director with 1-4 Character Scalability)
 */
export function buildPrompt1(project: StudioProject): string {
  const { stage1 } = project;
  const style = getStyleById(stage1.styleId);
  const platformLabel =
    stage1.aspectRatio === '16:9'
      ? 'YouTube (16:9)'
      : 'TikTok / Shorts / Reels (9:16)';
  const charCountLabel =
    stage1.characterCount === 'auto' || !stage1.characterCount
      ? 'Otomatis sesuai cerita (1–4 Karakter)'
      : `${stage1.characterCount} Karakter`;

  return `# ROLE
Act as an Executive Creative Director for a youth-focused animation and digital film studio (target audience: ages 5–18).

# CONTEXT
- Platforms & Ratios: YouTube (16:9) and TikTok / Shorts / Reels (9:16).
- Durations: 5 seconds to 10 minutes.
- Video Types: Edukasi, Fakta Unik, Dokumenter, Talking Head, Faceless, Motion Graphic, Dongeng/Mitos, UGC, Short Drama, Cinematic, Horror (kid-friendly mystery/spooky without gore).
- Character Scalability: Support 1 to 4 active main characters (based on user choice or story need), designed with fixed visual outfits for continuity.

# TASK (STEP-BY-STEP)
Step 1 — Confirm Parameters & Display 15 Visual Styles:
- Acknowledge the user's Topic, Video Type, Duration, Platform/Ratio, and Character Count (1–4 or Auto).
- Display the numbered catalog of 15 Popular Video & Animation Styles:
  1. Pixar/Disney 3D Stylized Animation
  2. Studio Ghibli Hand-Drawn Anime
  3. Modern Shonen/Action Anime
  4. 2D Flat Vector Motion Graphics (Kurzgesagt style)
  5. Claymation / Stop-Motion Tactile Style
  6. Paper Cutout & Storybook Collage
  7. Spider-Verse Stylized Comic Halftone 3D
  8. Roblox / Voxel Blocky 3D Style
  9. Semi-Realistic Unreal Engine 5 Cinematic
  10. Cozy Lo-Fi Watercolor Illustration
  11. Chibi / Kawaii Expressive 2D
  12. Retro 90s Saturday Morning Cartoon
  13. Papercraft Origami 3D
  14. Whiteboard / Sketchbook Explainer Animation
  15. Hyper-Realistic Live-Action / Photorealistic Film

Step 2 — Generate 10 Story Concepts:
- Brainstorm 10 distinct story ideas tailored to ages 5–18, the exact duration, and the specified character count (1–4 characters).
- For each idea, provide: Judul, Hook (3 Detik Awal), Sinopsis Singkat, and Daftar Karakter Aktif (1–4 tokoh).

Step 3 — Selection & Regeneration Gate:
- Prompt the user to pick ONE Story Idea (1–10) and ONE Visual Style (1–15).
- Regeneration Rule: If the user replies "TIDAK SETUJU", discard all previous ideas and generate 10 completely new story ideas from fresh angles.
- Once approved, output a clean [PRODUCTION BRIEF HANDOFF] box containing all locked parameters to copy into Prompt 2.

# FORMAT
- Use clean Markdown numbered lists for the 15 Visual Styles and 10 Story Ideas.
- Output the final approved selection inside a structured [PRODUCTION BRIEF HANDOFF] summary block.

# CONSTRAINTS
- Grounding Rule: Rely strictly on user-provided parameters and verifiable general knowledge. Do not invent fake statistics or false historical/scientific facts; mark unverified estimates with [PERLU VERIFIKASI].
- Keep all concepts safe for ages 5–18 (no profanity, graphic violence, or discriminatory themes).
- Do not write full scripts or image prompts in this stage.

# USER INPUT SLOT
- Topik Cerita: ${stage1.topic || '[MASUKKAN TOPIK UTAMA DI SINI]'}
- Tipe Video: ${stage1.videoType}
- Durasi Video: ${stage1.durationLabel}
- Platform & Rasio: ${platformLabel}
- Jumlah Karakter Utama: ${charCountLabel}
- Nomor Gaya Visual: Gaya No. ${style.id} — ${style.name}`;
}

export function buildPrompt1Regenerate(): string {
  return `TIDAK SETUJU. Abaikan ke-10 ide cerita sebelumnya, dan buatkan 10 ide cerita yang benar-benar baru dengan sudut pandang yang berbeda untuk topik dan parameter yang sama.`;
}

/**
 * Clean Handoff Block from Prompt 1 -> Prompt 2
 */
export function buildProductionBriefHandoff(project: StudioProject): string {
  const { stage1 } = project;
  const style = getStyleById(stage1.styleId);
  const charCountLabel =
    stage1.characterCount === 'auto' || !stage1.characterCount
      ? `Otomatis (${project.stage2.activeCharacterCount ?? 4} Karakter Aktif)`
      : `${stage1.characterCount} Karakter`;

  return `[PRODUCTION BRIEF HANDOFF]
- Topik: ${stage1.topic || '(Belum diisi)'}
- Judul Cerita: ${stage1.selectedIdeaTitle || '(Belum diisi)'}
- Hook (3 Detik Awal): ${stage1.selectedIdeaHook || '(Belum diisi)'}
- Sinopsis Singkat: ${stage1.selectedIdeaSynopsis || '(Belum diisi)'}
- Daftar Karakter Aktif: ${stage1.selectedIdeaCharactersNote || '(Belum diisi)'}
- Jumlah Karakter Utama: ${charCountLabel}
- Gaya Visual Terkunci: Gaya No. ${style.id} — ${style.name}
- Tipe Video: ${stage1.videoType}
- Durasi Target: ${stage1.durationLabel}
- Rasio Aspek: ${stage1.aspectRatio}`;
}

/**
 * Stage 2: Updated Prompt 2 (Two-Stage Script & Quality Control Unit, 1-4 Active Characters)
 */
export function buildPrompt2(project: StudioProject): string {
  const brief = buildProductionBriefHandoff(project);
  const activeChars = getActiveCharacters(project);
  const rosterNotes = activeChars
    .map(
      (c) =>
        `${c.slotNumber}. ${c.name} (${c.ageOrRole}) — ${c.topWear}, ${c.bottomWear}, ${c.footwear}, ${c.accessories}`
    )
    .join('\n');

  return `# ROLE
Act as a Two-Stage Script & Quality Control Unit:
1. Lead Scriptwriter: Crafts engaging, age-appropriate scripts (ages 5–18) with strict character wardrobe continuity.
2. QC & Child-Safety Director: Audits scripts for factual accuracy, clarity, tone, and cultural safety with a maximum of 3 revision cycles.

# CONTEXT
- Input: Approved [PRODUCTION BRIEF HANDOFF] from Prompt 1.
- Continuity Rule: Define [WARDROBE LOCK] profiles only for the active characters required by the story (1 to 4 characters). Active characters keep the exact same outfit across every scene.

# TASK (STEP-BY-STEP)
Step 1 — Active Character Roster & Wardrobe Lock:
- Create profiles only for the active characters (1 to 4) appearing in the story.
- Define each character's Name, Role, and [WARDROBE LOCK] (exact top, bottom, footwear, accessories, and specific colors). State that outfits remain unchanged throughout the video.

Step 2 — Timestamped Script & Dialogue:
- Structure scenes to match the exact target duration (${project.stage1.durationLabel}).
- Write clear visual actions (referencing characters by name and locked outfit) and natural dialogue/voiceover suited for ages 5–18.

Step 3 — Mandatory QC Gate (Max 3 Revision Loops):
- Audit the script against 4 checks:
  1. Akurasi Fakta: No misleading or false claims.
  2. Kejelasan Bahasa: No convoluted or confusing sentences for ages 5–18.
  3. Etika & Kesopanan: No harsh words, insults, or bullying.
  4. Keamanan Sosial (SARA): No racist, discriminatory, or offensive elements.
- Log the check in [QC AUDIT LOG]. If issues exist (STATUS: REVISI DIPERLUKAN), revise and re-audit up to a maximum of 3 cycles (Revisi 1/3 to Revisi 3/3). Once clean, stamp STATUS: LOLOS QC (SIAP PRODUKSI).

# FORMAT
Output 3 structured sections:
1. MASTER ROSTER & WARDROBE LOCK (Only active characters, 1–4).
2. QC AUDIT LOG (Audit check results, revision count 0–3, and final STATUS: LOLOS QC).
3. FINAL APPROVED SCRIPT (Scene # | Timestamp | Active Characters | Visual Action | Dialogue / VO).

# CONSTRAINTS
- Grounding Rule: Base the script strictly on the approved Production Brief. Do not fabricate statistics or fake quotes; flag any unverified educational data with [PERLU VERIFIKASI].
- Never generate extra filler characters beyond the active cast needed for the story.
- Never alter a character's locked outfit mid-script.

# USER INPUT SLOT
- [PRODUCTION BRIEF HANDOFF] dari Prompt 1:
${brief}

- Nama & Kostum Karakter Aktif (${activeChars.length} Karakter):
${rosterNotes}${project.stage2.extraNotes ? `\nCatatan Tambahan: ${project.stage2.extraNotes}` : ''}`;
}

export function buildApprovedScriptHandoff(project: StudioProject): string {
  const activeChars = getActiveCharacters(project);
  const roster = activeChars
    .map((c) => `- ${c.name} (${c.ageOrRole}): ${buildWardrobeLockSummary(c)}`)
    .join('\n');

  const scenes = project.stage2.scenes
    .map((s) => {
      const present = s.characterIds
        .map((id) => activeChars.find((c) => c.id === id)?.name)
        .filter(Boolean)
        .join(', ');
      return `Scene ${s.sceneNumber} [${s.timestamp}] | Active Characters: ${present || '-'} | Visual Action: ${s.visualAction} | Dialogue/VO: ${s.dialogueOrVO}`;
    })
    .join('\n');

  const qcLabel =
    project.stage2.qc.status === 'LOLOS_QC'
      ? `STATUS: LOLOS QC (SIAP PRODUKSI) — Revisi ${project.stage2.qc.revisionCount}/3`
      : `STATUS: ${project.stage2.qc.status} — Revisi ${project.stage2.qc.revisionCount}/3`;

  return `[MASTER ROSTER & WARDROBE LOCK (${activeChars.length} Karakter Aktif)]
${roster}

[QC AUDIT LOG]
${qcLabel}
${project.stage2.qc.auditNotes ? `Catatan QC: ${project.stage2.qc.auditNotes}` : ''}

[FINAL APPROVED SCRIPT]
${scenes}`;
}

/**
 * Stage 3: Updated Prompt 3 (Post-Script Technical Team)
 */
export function buildPrompt3(project: StudioProject): string {
  const style = getStyleById(project.stage1.styleId);
  const scriptBlock = buildApprovedScriptHandoff(project);

  return `# ROLE
Act as a Post-Script Technical Team:
1. Director of Photography (DoP) & Lighting Designer: Designs camera framing, movement, and lighting tailored to the chosen visual style and aspect ratio (${project.stage1.aspectRatio}).
2. Generative AI Prompt Engineer: Builds style-matched Character Reference Sheets and anti-drift Image/Video prompts for 5s–10s renders.

# CONTEXT
- Input: QC-Approved Script (STATUS: LOLOS QC), Locked Visual Style (1–15), and Aspect Ratio (16:9 or 9:16).
- Core Objective: Maintain visual style fidelity and prevent outfit changes across 5s–10s video clips by injecting explicit outfit descriptions into every shot prompt.

# TASK (STEP-BY-STEP)
Step 1 — Style-Matched Character Reference Sheets:
- Generate a Character Turnaround Sheet Prompt (front view, side view, 3/4 view, clean neutral background) only for each active character defined in Prompt 2 (1 to 4 characters).
- Explicitly embed the exact Chosen Visual Style (Gaya No. ${style.id} — ${style.name}) and full [WARDROBE LOCK] details into every character sheet prompt so the reference images match the final video aesthetic.

Step 2 — Cinematography & Lighting Plan:
- Map each scene with: Camera Angle/Shot, Camera Movement/Position, and Lighting Setup optimized for the chosen aspect ratio (${project.stage1.aspectRatio}) and mood.

Step 3 — Segmented 5s/10s Image & Video Prompts:
- Divide the script into sequential ${project.stage3.clipDuration}-second clips.
- For each clip, output two copy-ready English prompts:
  1. Start-Frame Image Prompt: Describes framing, lighting, background, Visual Style (1–15), and writes out the full locked outfit of every character visible in that clip.
  2. Video Motion Prompt (${project.stage3.clipDuration}s): Specifies smooth character action, expression, camera motion, and explicit temporal stability cues ("strictly maintaining identical clothing, fixed outfit colors, no wardrobe changes throughout the shot").

# FORMAT
Output 3 clean sections:
1. SECTION 1: CHARACTER REFERENCE SHEET PROMPTS (Active characters only, matched to chosen Visual Style).
2. SECTION 2: CAMERA & LIGHTING SHOT LIST (Markdown table: Clip # | Durasi | Camera Angle | Camera Movement | Lighting).
3. SECTION 3: IMAGE & VIDEO PROMPTS (PER KLIP 5–10 DETIK) (Code blocks for easy copy-paste per clip).

# CONSTRAINTS
- Grounding Rule: Follow the approved Prompt 2 script strictly. Do not add unscripted characters, extra props that alter the plot, or outfit changes. Mark minor visual interpolations with [ASUMSI VISUAL].
- No Cross-Prompt Pronouns: Never write "wearing the same clothes as before" inside image/video prompts; always write out the exact clothing items and colors explicitly in every clip where the character appears.
- Include the aspect ratio parameter (--ar 16:9 or --ar 9:16) at the end of every image prompt.

# USER INPUT SLOT
- Master Roster & Final Approved Script (STATUS: LOLOS QC) dari Prompt 2:
${scriptBlock}

- Konfirmasi Gaya Visual (1–15), Rasio (16:9 / 9:16) & Durasi per Klip (5 detik / 10 detik):
Gaya No. ${style.id} (${style.name}), Rasio ${project.stage1.aspectRatio}, Render per ${project.stage3.clipDuration} detik

- Platform AI Video Target:
${project.stage3.targetPlatform}`;
}

/**
 * Auto-synthesizes Section 1 of Stage 3: Style-Matched Character Reference Sheet Prompt (English)
 * Places Visual Style FIRST, enforces Anti-Realism Guard for styles 1-14, and ends with --ar 16:9.
 */
export function buildCharacterSheetPrompt(
  char: CharacterProfile,
  styleId: number
): string {
  const style = getStyleById(styleId);
  const token = buildCharacterIdentityToken(char);
  const isLiveAction = style.id === 15;

  const antiRealismGuard = isLiveAction
    ? 'photorealistic live-action casting reference, natural skin and fabric realism'
    : 'strictly stylized animated character design, NOT photorealistic, NOT a real human photograph, no live-action, no real skin pores';

  const bgAndLighting = isLiveAction
    ? 'clean neutral light gray studio backdrop, even photography lighting'
    : 'clean neutral light gray reference backdrop, flat even model-sheet illumination';

  return `${style.promptKeywords}. Character turnaround sheet of ${token}, showing front view, side profile view, and 3/4 view aligned side by side, full-body character model sheet, ${bgAndLighting}, consistent proportions, ${antiRealismGuard} --ar 16:9`;
}

/**
 * Auto-synthesizes Section 3A of Stage 3: Start-Frame Keyframe Image Prompt (English)
 * Ends strictly with --ar 16:9 or --ar 9:16 per Prompt 3 Constraint.
 */
export function buildKeyframeImagePrompt(
  clip: ClipShot,
  project: StudioProject
): string {
  if (clip.customKeyframePrompt?.trim()) {
    return clip.customKeyframePrompt.trim();
  }
  const style = getStyleById(project.stage1.styleId);
  const isLiveAction = style.id === 15;
  const activeChars = getActiveCharacters(project);
  const visibleChars = clip.characterIds
    .map((id) => activeChars.find((c) => c.id === id))
    .filter((c): c is CharacterProfile => Boolean(c));

  const charDescriptions =
    visibleChars.length > 0
      ? visibleChars.map((c) => buildCharacterIdentityToken(c)).join('; ')
      : 'no main characters visible in frame';

  const arFlag = `--ar ${project.stage1.aspectRatio}`;
  const compositionNote =
    project.stage1.aspectRatio === '9:16'
      ? 'vertical 9:16 mobile framing'
      : 'widescreen 16:9 cinematic composition';

  const antiRealismGuard = isLiveAction
    ? 'cinematic live-action realism'
    : 'strictly stylized illustration/animation, NOT photorealistic, NOT a real human photograph';

  const masterLoc = project.stage3.masterLocationEn?.trim();
  const continuityNote =
    clip.clipNumber > 1
      ? `Continuous scene in the exact same environment${masterLoc ? ` (${masterLoc})` : ''}, matching background and color palette from Clip ${String(clip.clipNumber - 1).padStart(2, '0')}`
      : masterLoc
      ? `Establishing environment: ${masterLoc}`
      : '';

  return `${style.promptKeywords}. ${clip.cameraAngle}, ${compositionNote}, featuring ${charDescriptions}. ${continuityNote ? `${continuityNote}. ` : ''}Scene action: ${clip.sceneDescriptionEn || 'clean storytelling environment matching the script'}. Lighting: ${clip.lightingSetup}. ${antiRealismGuard}, high detail, sharp focus, zero text or watermarks ${arFlag}`;
}

/**
 * Auto-synthesizes Section 3B of Stage 3: Video Motion Prompt (English) with Anti-Drift Lock
 */
export function buildVideoMotionPrompt(
  clip: ClipShot,
  project: StudioProject
): string {
  if (clip.customVideoPrompt?.trim()) {
    return clip.customVideoPrompt.trim();
  }
  const style = getStyleById(project.stage1.styleId);
  const activeChars = getActiveCharacters(project);
  const visibleChars = clip.characterIds
    .map((id) => activeChars.find((c) => c.id === id))
    .filter((c): c is CharacterProfile => Boolean(c));

  const wardrobeReinforcement =
    visibleChars.length > 0
      ? visibleChars
          .map(
            (c) =>
              `${c.name} strictly wears ${c.topWear}, ${c.bottomWear}${c.accessories ? `, and ${c.accessories}` : ''} (${c.primaryColors})`
          )
          .join('; ')
      : 'consistent background environment';

  return `[${project.stage3.targetPlatform} | ${clip.durationSec}s Shot] Camera movement: ${clip.cameraMovement}. Action: ${clip.motionDescriptionEn || 'natural subtle character animation and expressive facial reaction'}. Wardrobe Lock: ${wardrobeReinforcement}. Visual style: ${style.promptKeywords}. Lighting: ${clip.lightingSetup}. Continuity: seamless continuation within the same consistent location and lighting. Strictly maintaining identical clothing, fixed outfit colors, consistent character proportions, no wardrobe changes throughout the ${clip.durationSec}-second shot.`;
}

/**
 * Exports the entire Production Bible as a clean Markdown document
 */
export function buildProductionBibleMarkdown(project: StudioProject): string {
  const style = getStyleById(project.stage1.styleId);
  const activeChars = getActiveCharacters(project);

  const charSheets = activeChars
    .map(
      (c) => `### Karakter ${c.slotNumber}: ${c.name} (${c.ageOrRole})
- **Kepribadian:** ${c.personality}
- **Wardrobe Lock:** ${buildWardrobeLockSummary(c)}
- **Visual Identity Token (EN):** \`${buildCharacterIdentityToken(c)}\`
- **Character Sheet Prompt (EN):**
\`\`\`text
${buildCharacterSheetPrompt(c, project.stage1.styleId)}
\`\`\``
    )
    .join('\n\n');

  const scriptRows = project.stage2.scenes
    .map((s) => {
      const chars = s.characterIds
        .map((id) => activeChars.find((c) => c.id === id)?.name)
        .filter(Boolean)
        .join(', ');
      return `| Scene ${s.sceneNumber} | ${s.timestamp} | ${chars || '-'} | ${s.visualAction} | ${s.dialogueOrVO} |`;
    })
    .join('\n');

  const shotRows = project.stage3.clips
    .map(
      (c) =>
        `| Clip ${String(c.clipNumber).padStart(2, '0')} | ${c.timestampRange} (${c.durationSec}s) | ${c.cameraAngle} | ${c.cameraMovement} | ${c.lightingSetup} |`
    )
    .join('\n');

  const clipPrompts = project.stage3.clips
    .map(
      (c) => `### Clip ${String(c.clipNumber).padStart(2, '0')} [${c.timestampRange}]
**Start-Frame Image Prompt:**
\`\`\`text
${buildKeyframeImagePrompt(c, project)}
\`\`\`

**Video Motion Prompt (${c.durationSec}s — ${project.stage3.targetPlatform}):**
\`\`\`text
${buildVideoMotionPrompt(c, project)}
\`\`\``
    )
    .join('\n\n');

  return `# PRODUCTION BIBLE — ${project.name}
*Dibuat dengan MD Studio Lab • ${new Date(project.updatedAt).toLocaleString('id-ID')}*

---

## TAHAP 1: PRODUCTION BRIEF HANDOFF
- **Topik:** ${project.stage1.topic}
- **Judul Cerita:** ${project.stage1.selectedIdeaTitle}
- **Tipe Video:** ${project.stage1.videoType}
- **Durasi:** ${project.stage1.durationLabel}
- **Rasio Aspek:** ${project.stage1.aspectRatio}
- **Karakter Aktif:** ${activeChars.length} Karakter
- **Gaya Visual:** No. ${style.id} — ${style.name}
- **Hook (3 Detik Awal):** ${project.stage1.selectedIdeaHook}
- **Sinopsis:** ${project.stage1.selectedIdeaSynopsis}

---

## TAHAP 2: MASTER ROSTER (${activeChars.length} KARAKTER AKTIF), QC AUDIT & NASKAH
**QC Status:** ${project.stage2.qc.status} (Revisi ${project.stage2.qc.revisionCount}/3)  
**Catatan QC:** ${project.stage2.qc.auditNotes || '-'}

### Naskah & Dialog
| Scene | Timestamp | Active Characters | Visual Action | Dialogue / VO |
| :--- | :--- | :--- | :--- | :--- |
${scriptRows}

---

## TAHAP 3: CHARACTER SHEETS, SHOT LIST & AI PROMPTS

### Section 1: Character Reference Sheet Prompts (${activeChars.length} Karakter Aktif)
${charSheets}

### Section 2: Camera & Lighting Shot List
| Clip # | Durasi | Camera Angle | Camera Movement | Lighting |
| :--- | :--- | :--- | :--- | :--- |
${shotRows || '| (Belum ada klip) | - | - | - | - |'}

### Section 3: Image & Video Prompts (Per Klip)
${clipPrompts || '(Belum ada klip dibuat)'}
`;
}

export type AspectRatio = '16:9' | '9:16';

export type CharacterCountPreference = 'auto' | 1 | 2 | 3 | 4;

export type VideoType =
  | 'Edukasi'
  | 'Fakta Unik'
  | 'Dokumenter'
  | 'Talking Head'
  | 'Faceless'
  | 'Motion Graphic'
  | 'Dongeng/Mitos'
  | 'UGC'
  | 'Short Drama'
  | 'Cinematic'
  | 'Horror (Ramah Anak)';

export type ClipDuration = 5 | 10;

export type VideoPlatform = 'Kling' | 'Runway Gen-3' | 'Veo' | 'Hailuo' | 'Universal';

export type QCStatus = 'BELUM_AUDIT' | 'REVISI_DIPERLUKAN' | 'LOLOS_QC';

export interface VisualStyle {
  id: number;
  name: string;
  shortDesc: string;
  vibe: string;
  promptKeywords: string;
  badgeColor: string;
}

export interface CharacterProfile {
  id: string;
  slotNumber: 1 | 2 | 3 | 4;
  name: string;
  ageOrRole: string;
  personality: string;
  // Mandatory Locked Outfit breakdown (prevents outfit drift!)
  hairAndFace: string;
  topWear: string;
  bottomWear: string;
  footwear: string;
  accessories: string;
  primaryColors: string;
  // Optional English override if user wants custom phrasing
  customEnglishToken: string;
}

export interface ScriptScene {
  id: string;
  sceneNumber: number;
  timestamp: string;
  durationSec: number;
  characterIds: string[];
  visualAction: string;
  dialogueOrVO: string;
}

export interface QCAudit {
  status: QCStatus;
  revisionCount: number; // 0 to 3
  checks: {
    factualAccuracy: boolean;
    clarityAndFlow: boolean;
    languageAndTone: boolean;
    culturalSafety: boolean;
  };
  auditNotes: string;
}

export interface ClipShot {
  id: string;
  clipNumber: number;
  timestampRange: string;
  durationSec: ClipDuration;
  characterIds: string[];
  cameraAngle: string;
  cameraMovement: string;
  lightingSetup: string;
  sceneDescriptionEn: string;
  motionDescriptionEn: string;
  customKeyframePrompt?: string;
  customVideoPrompt?: string;
}

export interface Stage1Data {
  topic: string;
  videoType: VideoType;
  durationLabel: string;
  aspectRatio: AspectRatio;
  characterCount: CharacterCountPreference;
  styleId: number;
  selectedIdeaTitle: string;
  selectedIdeaHook: string;
  selectedIdeaSynopsis: string;
  selectedIdeaCharactersNote: string;
}

export interface Stage2Data {
  activeCharacterCount: 1 | 2 | 3 | 4;
  characters: [CharacterProfile, CharacterProfile, CharacterProfile, CharacterProfile];
  scenes: ScriptScene[];
  qc: QCAudit;
  extraNotes: string;
}

export interface Stage3Data {
  clipDuration: ClipDuration;
  targetPlatform: VideoPlatform;
  masterLocationEn?: string;
  masterLighting?: string;
  clips: ClipShot[];
}

export interface StudioProject {
  id: string;
  name: string;
  updatedAt: string;
  stage1: Stage1Data;
  stage2: Stage2Data;
  stage3: Stage3Data;
}

export interface GlossaryItem {
  term: string;
  category: 'Kamera & Framing' | 'Gerakan Kamera' | 'Pencahayaan' | 'AI Prompting';
  simpleMeaning: string;
  whenToUse: string;
  exampleEn: string;
}

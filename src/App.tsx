import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Camera,
  CheckCircle2,
  Clapperboard,
  Download,
  FileCode2,
  FileText,
  Film,
  FolderPlus,
  Printer,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { GlossaryDrawer } from './components/GlossaryDrawer';
import { Stage1CreativeDirector } from './components/Stage1CreativeDirector';
import { Stage2ScriptQC } from './components/Stage2ScriptQC';
import { Stage3DoPPrompts } from './components/Stage3DoPPrompts';
import { createEmptyProject, SAMPLE_PROJECT } from './data/sampleProject';
import type { StudioProject } from './types/studio';
import { buildProductionBibleMarkdown } from './utils/promptBuilder';

const STORAGE_KEY = 'md_studio_lab_projects_v1';

type StageTab = 1 | 2 | 3;

function loadInitialProjects(): StudioProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted storage
  }
  return [SAMPLE_PROJECT];
}

export function App() {
  const [projects, setProjects] = useState<StudioProject[]>(loadInitialProjects);
  const [activeId, setActiveId] = useState<string>(() => projects[0]?.id || SAMPLE_PROJECT.id);
  const [activeStage, setActiveStage] = useState<StageTab>(1);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [importNotice, setImportNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeProject =
    projects.find((p) => p.id === activeId) || projects[0] || SAMPLE_PROJECT;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // ignore quota error
    }
  }, [projects]);

  const updateActiveProject = (updater: (prev: StudioProject) => StudioProject) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProject.id
          ? { ...updater(p), updatedAt: new Date().toISOString() }
          : p
      )
    );
  };

  const handleNewProject = () => {
    const fresh = createEmptyProject(`Proyek Film #${projects.length + 1}`);
    setProjects((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setActiveStage(1);
  };

  const handleLoadSample = () => {
    const exists = projects.find((p) => p.id === SAMPLE_PROJECT.id);
    if (exists) {
      setActiveId(exists.id);
    } else {
      setProjects((prev) => [SAMPLE_PROJECT, ...prev]);
      setActiveId(SAMPLE_PROJECT.id);
    }
    setActiveStage(1);
  };

  const handleDeleteProject = (id: string) => {
    if (projects.length <= 1) return;
    const remaining = projects.filter((p) => p.id !== id);
    setProjects(remaining);
    if (activeId === id && remaining[0]) {
      setActiveId(remaining[0].id);
    }
  };

  const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    setExportMenuOpen(false);
  };

  const handleExportMarkdown = () => {
    const md = buildProductionBibleMarkdown(activeProject);
    const slug = activeProject.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadFile(`${slug}-production-bible.md`, md, 'text/markdown;charset=utf-8');
  };

  const handleExportJSON = () => {
    const slug = activeProject.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadFile(
      `${slug}-project.json`,
      JSON.stringify(activeProject, null, 2),
      'application/json;charset=utf-8'
    );
  };

  const handlePrintPDF = () => {
    setExportMenuOpen(false);
    window.print();
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (
          !parsed ||
          typeof parsed !== 'object' ||
          !parsed.stage1 ||
          !parsed.stage2 ||
          !parsed.stage3
        ) {
          throw new Error('Format file bukan backup MD Studio Lab.');
        }
        const imported: StudioProject = {
          ...parsed,
          id: `proj_imp_${Date.now()}`,
          name: parsed.name ? `${parsed.name} (Import)` : 'Proyek Impor',
          updatedAt: new Date().toISOString(),
        };
        setProjects((prev) => [imported, ...prev]);
        setActiveId(imported.id);
        setActiveStage(1);
        setImportNotice({
          type: 'success',
          text: `Proyek "${imported.name}" berhasil dimuat!`,
        });
      } catch {
        setImportNotice({
          type: 'error',
          text: 'Gagal mengimpor file. Pastikan file berasal dari Backup Proyek (.json).',
        });
      }
      setTimeout(() => setImportNotice(null), 4000);
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Studio Header */}
      <header className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Film className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight text-white">
                  MD Studio Lab
                </h1>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  100% Gratis
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Tim Produksi Film AI • Ramah Pemula
              </p>
            </div>
          </div>

          {/* Project Controls & Tools */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5">
              <select
                value={activeProject.id}
                onChange={(e) => setActiveId(e.target.value)}
                className="bg-transparent text-xs font-semibold text-white focus:outline-none max-w-[180px] truncate cursor-pointer"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id} className="bg-slate-900">
                    {p.name}
                  </option>
                ))}
              </select>
              {projects.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleDeleteProject(activeProject.id)}
                  className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                  title="Hapus proyek ini"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleNewProject}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5 text-amber-400" /> Proyek Baru
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportJSON}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
              title="Muat file Backup Proyek (.json) dari perangkat lain"
            >
              <Upload className="w-3.5 h-3.5 text-emerald-400" /> Import (.json)
            </button>

            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
              title="Lihat contoh proyek lengkap dari Tahap 1 sampai Tahap 3"
            >
              <Sparkles className="w-3.5 h-3.5 text-sky-400" /> Contoh Proyek
            </button>

            <button
              type="button"
              onClick={() => setGlossaryOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-amber-300 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" /> Kamus Pemula
            </button>

            {/* Export Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setExportMenuOpen(!exportMenuOpen)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-lg shadow-emerald-500/20 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export Bible
              </button>

              {exportMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-1.5 z-40">
                  <button
                    type="button"
                    onClick={handleExportMarkdown}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-200 hover:bg-slate-800 text-left cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-sky-400" />
                    Export Markdown (.md)
                  </button>
                  <button
                    type="button"
                    onClick={handleExportJSON}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-200 hover:bg-slate-800 text-left cursor-pointer"
                  >
                    <FileCode2 className="w-4 h-4 text-amber-400" />
                    Backup Proyek (.json)
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintPDF}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-200 hover:bg-slate-800 text-left cursor-pointer"
                  >
                    <Printer className="w-4 h-4 text-emerald-400" />
                    Print / Simpan PDF
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Project Title Inline Edit + 3-Stage Stepper */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-3 pt-1 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Nama Proyek:</span>
            <input
              type="text"
              value={activeProject.name}
              onChange={(e) =>
                updateActiveProject((p) => ({ ...p, name: e.target.value }))
              }
              className="bg-transparent text-sm font-bold text-white border-b border-slate-800 focus:border-amber-500 focus:outline-none px-1 py-0.5"
            />
          </div>

          <nav className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setActiveStage(1)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                activeStage === 1
                  ? 'bg-amber-500/15 border-amber-500 text-amber-200'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Clapperboard className="w-4 h-4 shrink-0" />
              <div className="min-w-0">
                <div className="text-[11px] font-bold truncate">1. Creative Director</div>
                <div className="text-[10px] opacity-75 truncate">Ide & 15 Gaya Visual</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveStage(2)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                activeStage === 2
                  ? 'bg-sky-500/15 border-sky-500 text-sky-200'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileText className="w-4 h-4 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold truncate flex items-center gap-1">
                  2. Script & QC
                  {activeProject.stage2.qc.status === 'LOLOS_QC' && (
                    <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                  )}
                </div>
                <div className="text-[10px] opacity-75 truncate">4 Kostum & Audit</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveStage(3)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                activeStage === 3
                  ? 'bg-violet-500/15 border-violet-500 text-violet-200'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Camera className="w-4 h-4 shrink-0" />
              <div className="min-w-0">
                <div className="text-[11px] font-bold truncate">
                  3. DoP & Prompts ({activeProject.stage3.clips.length})
                </div>
                <div className="text-[10px] opacity-75 truncate">Shot List & Anti-Drift</div>
              </div>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 no-print">
        {importNotice && (
          <div
            className={`mb-4 px-4 py-2.5 rounded-xl border text-xs font-semibold ${
              importNotice.type === 'success'
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
            }`}
          >
            {importNotice.text}
          </div>
        )}
        {activeStage === 1 && (
          <Stage1CreativeDirector
            project={activeProject}
            onChange={(stage1) => updateActiveProject((p) => ({ ...p, stage1 }))}
            onApplySuggestedCharacters={(cast) =>
              updateActiveProject((p) => {
                const nextChars = p.stage2.characters.map((ch, idx) => {
                  const suggested = cast[idx];
                  if (!suggested) return ch;
                  return {
                    ...ch,
                    name: suggested.name,
                    ageOrRole: suggested.role,
                    personality: suggested.personality,
                  };
                }) as typeof p.stage2.characters;
                const count = Math.min(4, Math.max(1, cast.length)) as 1 | 2 | 3 | 4;
                return {
                  ...p,
                  stage2: {
                    ...p.stage2,
                    activeCharacterCount: count,
                    characters: nextChars,
                  },
                };
              })
            }
            onNextStage={() => setActiveStage(2)}
          />
        )}
        {activeStage === 2 && (
          <Stage2ScriptQC
            project={activeProject}
            onChange={(stage2) => updateActiveProject((p) => ({ ...p, stage2 }))}
            onPrevStage={() => setActiveStage(1)}
            onNextStage={() => setActiveStage(3)}
          />
        )}
        {activeStage === 3 && (
          <Stage3DoPPrompts
            project={activeProject}
            onChange={(stage3) => updateActiveProject((p) => ({ ...p, stage3 }))}
            onPrevStage={() => setActiveStage(2)}
          />
        )}
      </main>

      {/* Print-only Production Bible View */}
      <section className="hidden print-only p-8 max-w-4xl mx-auto">
        <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed">
          {buildProductionBibleMarkdown(activeProject)}
        </pre>
      </section>

      <GlossaryDrawer isOpen={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
    </div>
  );
}

export default App;

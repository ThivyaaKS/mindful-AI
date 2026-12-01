import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CopyPlus,
  Download,
  Film,
  FolderOpen,
  GripVertical,
  Layers,
  Music,
  Pause,
  Play,
  RotateCcw,
  Save,
  Shield,
  Sliders,
  Sparkles,
  Sticker,
  Trash2,
  Type,
  Upload,
  Volume2,
  VolumeX,
  Wand2,
  X,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import {
  SLIDESHOW_CATEGORIES,
  SlideshowTemplatePreset,
  getSlideshowCategory,
} from "../data/slideshowCategories";
import { SlideshowCategoryId, SlideshowProjectRecord, SlideshowSlideItem } from "../types";
import { SlideshowAudioEngine } from "../utils/slideshowAudio";
import {
  INTRO_DURATION_SEC,
  compressImageForSlideshow,
  exportSlideshowVideo,
  getDimensionsForAspect,
  getTotalDurationSec,
  pickSupportedVideoMime,
  preloadSlideshowImages,
  renderSlideshowFrame,
} from "../utils/slideshowCanvasRenderer";

function buildDefaultProject(categoryId: SlideshowCategoryId): SlideshowProjectRecord {
  const cat = getSlideshowCategory(categoryId);
  const tpl = cat.templates[0];
  return {
    ownerUid: "",
    title: `${cat.name} Reel`,
    categoryId: cat.id,
    templateId: tpl.id,
    aspectRatio: "16:9",
    namesHeadline: cat.defaultNamesHeadline,
    dateLabel: cat.defaultDateLabel,
    outroMessage: cat.defaultOutroMessage,
    transitionStyle: tpl.transitionStyle,
    introAnimation: tpl.introAnimation,
    outroAnimation: tpl.outroAnimation,
    motionEffect: tpl.motionEffect,
    frameStyle: tpl.frameStyle,
    themeEffect: tpl.themeEffect,
    textStyle: tpl.textStyle,
    musicTrackId: tpl.musicTrackId,
    musicVolume: 0.65,
    watermarkEnabled: true,
    watermarkPosition: "bottom-right",
    watermarkText: "MindFulAI Memories",
    slides: cat.starterSlides.map((s) => ({ ...s })),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function SlideshowCreatorPage() {
  const {
    selectedSlideshowCategory,
    editingSlideshowProjectId,
    pendingSlideshowSeed,
    setPendingSlideshowSeed,
    slideshowProjects,
    saveSlideshowProject,
    deleteSlideshowProject,
    user,
    signInWithGoogle,
    pushToast,
    navigateTo,
  } = useApp();

  const [project, setProject] = useState<SlideshowProjectRecord>(() =>
    buildDefaultProject(selectedSlideshowCategory)
  );
  const [selectedSlideIdx, setSelectedSlideIdx] = useState(0);
  const [leftTab, setLeftTab] = useState<"templates" | "motion" | "style">("templates");
  const [rightTab, setRightTab] = useState<"story" | "music" | "brand">("story");
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);

  // Playback & Audio state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeSec, setCurrentTimeSec] = useState(INTRO_DURATION_SEC + 0.4);
  const [muted, setMuted] = useState(false);
  const [customAudioName, setCustomAudioName] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  // Drag-and-drop state
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<SlideshowAudioEngine | null>(null);
  const loadedImagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const projectRef = useRef<SlideshowProjectRecord>(project);
  projectRef.current = project;

  const categoryConfig = useMemo(
    () => getSlideshowCategory(project.categoryId),
    [project.categoryId]
  );

  const totalDurationSec = useMemo(() => getTotalDurationSec(project), [project]);
  const videoCapability = useMemo(() => pickSupportedVideoMime(), []);

  // Init & cleanup Audio Engine
  useEffect(() => {
    const engine = new SlideshowAudioEngine();
    audioRef.current = engine;
    return () => {
      engine.dispose();
      audioRef.current = null;
    };
  }, []);

  // Load requested saved project from Dashboard / Route
  useEffect(() => {
    if (!editingSlideshowProjectId) return;
    const found = slideshowProjects.find((p) => p.id === editingSlideshowProjectId);
    if (found) {
      setProject({
        ...found,
        slides: found.slides.map((s) => ({ ...s })),
      });
      setSelectedSlideIdx(0);
      setIsPlaying(false);
      setCurrentTimeSec(INTRO_DURATION_SEC + 0.4);
    }
  }, [editingSlideshowProjectId, slideshowProjects]);

  // Sync category navigation from outside without wiping user's uploaded photos
  const prevRouteCatRef = useRef<SlideshowCategoryId>(selectedSlideshowCategory);
  useEffect(() => {
    if (
      !editingSlideshowProjectId &&
      prevRouteCatRef.current !== selectedSlideshowCategory
    ) {
      prevRouteCatRef.current = selectedSlideshowCategory;
      handleSelectCategory(selectedSlideshowCategory);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSlideshowCategory, editingSlideshowProjectId]);

  // Seed uploaded photos coming from Gift to a Friend or other studios
  useEffect(() => {
    if (!pendingSlideshowSeed || pendingSlideshowSeed.slides.length === 0) return;
    const cat = getSlideshowCategory(pendingSlideshowSeed.categoryId);
    const tpl = cat.templates[0];
    setProject({
      ...buildDefaultProject(cat.id),
      title: pendingSlideshowSeed.namesHeadline || `${cat.name} Gift Reel`,
      namesHeadline: pendingSlideshowSeed.namesHeadline || cat.defaultNamesHeadline,
      templateId: tpl.id,
      slides: pendingSlideshowSeed.slides.map((s, idx) => ({
        id: `seed-${Date.now()}-${idx}`,
        src: s.src,
        caption: s.caption || `Friend Memory ${idx + 1}`,
        quote: cat.quotes[idx % cat.quotes.length] || "",
        sticker: cat.stickers[0]?.id || "none",
        durationSec: 4,
        isUserUpload: true,
      })),
    });
    setSelectedSlideIdx(0);
    setCurrentTimeSec(INTRO_DURATION_SEC + 0.3);
    setPendingSlideshowSeed(null);
  }, [pendingSlideshowSeed, setPendingSlideshowSeed]);

  // Preload slide images whenever slide sources change & repaint canvas
  useEffect(() => {
    let active = true;
    const sources = project.slides.map((s) => s.src);
    preloadSlideshowImages(sources).then((map) => {
      if (!active) return;
      loadedImagesRef.current = map;
      paintCanvasFrame(currentTimeSec);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project.slides]);

  // Repaint frame on any visual edit while paused
  useEffect(() => {
    if (!isPlaying) {
      paintCanvasFrame(currentTimeSec);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project, currentTimeSec, isPlaying]);

  // Sync volume & track changes live
  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.setVolume(muted ? 0 : project.musicVolume);
    audioRef.current.setTrack(project.musicTrackId);
  }, [project.musicVolume, project.musicTrackId, muted]);

  // Playback animation loop
  useEffect(() => {
    if (!isPlaying) {
      audioRef.current?.stop();
      return;
    }
    audioRef.current?.start(project.musicTrackId, muted ? 0 : project.musicVolume);

    let rafId = 0;
    let lastPerf = performance.now();
    let localTime = currentTimeSec >= totalDurationSec - 0.1 ? 0 : currentTimeSec;

    const step = (now: number) => {
      const dt = Math.min(0.1, (now - lastPerf) / 1000);
      lastPerf = now;
      localTime += dt;
      if (localTime >= totalDurationSec) {
        localTime = totalDurationSec;
        paintCanvasFrame(localTime);
        setCurrentTimeSec(localTime);
        setIsPlaying(false);
        return;
      }
      paintCanvasFrame(localTime);
      setCurrentTimeSec(localTime);
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      audioRef.current?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying]);

  const paintCanvasFrame = (timeSec: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { width, height } = getDimensionsForAspect(projectRef.current.aspectRatio, false);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    renderSlideshowFrame(
      ctx,
      width,
      height,
      projectRef.current,
      timeSec,
      loadedImagesRef.current
    );
  };

  const handleSelectCategory = (catId: SlideshowCategoryId) => {
    setIsPlaying(false);
    const cat = getSlideshowCategory(catId);
    const tpl = cat.templates[0];

    setProject((prev) => {
      // Preserve customer-uploaded photos if any exist!
      const userUploads = prev.slides.filter((s) => s.isUserUpload);
      const nextSlides =
        userUploads.length > 0
          ? userUploads.map((s, idx) => ({
              ...s,
              sticker: cat.stickers[idx % Math.max(1, cat.stickers.length - 1)]?.id || "sparkle",
            }))
          : cat.starterSlides.map((s) => ({ ...s }));

      return {
        ...prev,
        categoryId: cat.id,
        templateId: tpl.id,
        title: prev.id ? prev.title : `${cat.name} Reel`,
        namesHeadline: cat.defaultNamesHeadline,
        dateLabel: cat.defaultDateLabel,
        outroMessage: cat.defaultOutroMessage,
        frameStyle: tpl.frameStyle,
        transitionStyle: tpl.transitionStyle,
        introAnimation: tpl.introAnimation,
        outroAnimation: tpl.outroAnimation,
        motionEffect: tpl.motionEffect,
        themeEffect: tpl.themeEffect,
        textStyle: tpl.textStyle,
        musicTrackId: tpl.musicTrackId,
        slides: nextSlides,
      };
    });
    setSelectedSlideIdx(0);
    setCurrentTimeSec(INTRO_DURATION_SEC + 0.4);
    pushToast("info", `Switched studio preset to ${cat.name}.`);
  };

  const applyTemplate = (tpl: SlideshowTemplatePreset) => {
    setProject((prev) => ({
      ...prev,
      templateId: tpl.id,
      frameStyle: tpl.frameStyle,
      transitionStyle: tpl.transitionStyle,
      introAnimation: tpl.introAnimation,
      outroAnimation: tpl.outroAnimation,
      motionEffect: tpl.motionEffect,
      themeEffect: tpl.themeEffect,
      textStyle: tpl.textStyle,
      musicTrackId: tpl.musicTrackId,
    }));
    pushToast("success", `Applied "${tpl.name}" template.`);
  };

  const handlePhotoFilesUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (files.length === 0) {
      pushToast("error", "Please select JPG, PNG, or WebP photograph files.");
      return;
    }

    const availableSlots = 24 - project.slides.filter((s) => s.isUserUpload).length;
    const toProcess = files.slice(0, Math.max(1, availableSlots));

    const newSlides: SlideshowSlideItem[] = [];
    for (let i = 0; i < toProcess.length; i++) {
      const file = toProcess[i];
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
        reader.onerror = () => resolve("");
        reader.readAsDataURL(file);
      });
      if (!dataUrl) continue;
      const optimized = await compressImageForSlideshow(dataUrl, 960, 0.84);
      const cleanName = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
      const defaultSticker =
        categoryConfig.stickers[i % Math.max(1, categoryConfig.stickers.length - 1)]?.id || "sparkle";
      newSlides.push({
        id: `up_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 5)}`,
        src: optimized,
        caption: cleanName.slice(0, 42) || "Cherished Memory",
        quote: categoryConfig.quotes[i % categoryConfig.quotes.length] || "",
        sticker: defaultSticker,
        durationSec: 4,
        isUserUpload: true,
      });
    }

    if (newSlides.length === 0) return;

    setProject((prev) => {
      // On first customer upload, replace starter sample photos so customer photos lead immediately
      const existingUserSlides = prev.slides.filter((s) => s.isUserUpload);
      const combined = [...existingUserSlides, ...newSlides].slice(0, 24);
      return { ...prev, slides: combined };
    });
    setSelectedSlideIdx(0);
    setCurrentTimeSec(INTRO_DURATION_SEC + 0.3);
    pushToast("success", `${newSlides.length} personal photograph(s) added to your slideshow.`);
  };

  const handleAudioUpload = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    audioRef.current?.setCustomAudioUrl(url);
    setCustomAudioName(file.name);
    pushToast("success", `Loaded custom audio: ${file.name}`);
  };

  const clearCustomAudio = () => {
    audioRef.current?.setCustomAudioUrl(null);
    setCustomAudioName(null);
    pushToast("info", "Returned to curated studio soundtrack.");
  };

  const reorderSlide = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return;
    setProject((prev) => {
      if (toIdx >= prev.slides.length) return prev;
      const copy = [...prev.slides];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return { ...prev, slides: copy };
    });
    setSelectedSlideIdx(toIdx);
  };

  const removeSlide = (idx: number) => {
    if (project.slides.length <= 1) {
      pushToast("info", "A slideshow needs at least 1 photograph.");
      return;
    }
    setProject((prev) => ({
      ...prev,
      slides: prev.slides.filter((_, i) => i !== idx),
    }));
    setSelectedSlideIdx((prevIdx) => Math.max(0, Math.min(prevIdx, project.slides.length - 2)));
  };

  const duplicateSlide = (idx: number) => {
    if (project.slides.length >= 24) {
      pushToast("info", "Maximum 24 slides per project reached.");
      return;
    }
    const target = project.slides[idx];
    if (!target) return;
    const clone: SlideshowSlideItem = {
      ...target,
      id: `dup_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    };
    setProject((prev) => {
      const copy = [...prev.slides];
      copy.splice(idx + 1, 0, clone);
      return { ...prev, slides: copy };
    });
    setSelectedSlideIdx(idx + 1);
  };

  const updateActiveSlide = (patch: Partial<SlideshowSlideItem>) => {
    setProject((prev) => ({
      ...prev,
      slides: prev.slides.map((s, idx) => (idx === selectedSlideIdx ? { ...s, ...patch } : s)),
    }));
  };

  const applyDurationToAll = (sec: number) => {
    setProject((prev) => ({
      ...prev,
      slides: prev.slides.map((s) => ({ ...s, durationSec: sec })),
    }));
    pushToast("success", `All slides set to ${sec}s each.`);
  };

  const jumpToSlide = (idx: number) => {
    setSelectedSlideIdx(idx);
    let cursor = INTRO_DURATION_SEC;
    for (let i = 0; i < idx; i++) {
      cursor += Math.max(2, project.slides[i]?.durationSec || 4);
    }
    setCurrentTimeSec(cursor + 0.35);
  };

  const handleSaveProject = async (saveAsNew = false) => {
    if (!user) {
      pushToast("info", "Sign in with Google to save & edit slideshow projects anytime.");
      await signInWithGoogle();
      return;
    }
    setSaving(true);
    try {
      const payload = saveAsNew
        ? { ...project, id: undefined, title: `${project.title} (Copy)` }
        : project;
      const savedId = await saveSlideshowProject(payload);
      if (savedId) {
        setProject((prev) => ({
          ...prev,
          id: savedId,
          title: saveAsNew ? `${prev.title} (Copy)` : prev.title,
        }));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleExportVideo = async () => {
    if (exporting || !audioRef.current) return;
    setIsPlaying(false);
    setExporting(true);
    setExportProgress(2);
    try {
      const result = await exportSlideshowVideo(project, audioRef.current, setExportProgress);
      const url = URL.createObjectURL(result.blob);
      const a = document.createElement("a");
      const safeTitle = (project.title || "mindful-memories-slideshow")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      a.href = url;
      a.download = `${safeTitle}.${result.extension}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      pushToast(
        "success",
        `Exported HD ${result.extension.toUpperCase()} slideshow (${project.aspectRatio})!`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not export video in this browser.";
      pushToast("error", msg);
    } finally {
      setExporting(false);
      setExportProgress(0);
    }
  };

  const loadSavedProject = (saved: SlideshowProjectRecord) => {
    setIsPlaying(false);
    setProject({
      ...saved,
      slides: saved.slides.map((s) => ({ ...s })),
    });
    setSelectedSlideIdx(0);
    setCurrentTimeSec(INTRO_DURATION_SEC + 0.4);
    setSavedDrawerOpen(false);
    pushToast("success", `Loaded "${saved.title}" for editing.`);
  };

  const activeSlide = project.slides[selectedSlideIdx] || project.slides[0];

  const formatClock = (sec: number) => {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  };

  return (
    <div className="min-h-screen bg-[#1C1B1C] text-[#EDE8E0] flex flex-col">
      {/* 1. STUDIO TOP COMMAND BAR */}
      <div className="border-b border-[#C8A96A]/25 bg-[#161516] px-4 sm:px-6 py-3.5">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md border border-[#C8A96A]/50 bg-[#252325] flex items-center justify-center shrink-0">
              <Film className="w-4 h-4 text-[#C8A96A]" />
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.24em] text-[#C8A96A] font-semibold">
                MINDFULAI MEMORIES · CINEMA SUITE
              </div>
              <h1 className="font-serif-display text-lg sm:text-xl font-semibold text-[#EDE8E0] leading-tight">
                Category Slideshow Studio — {categoryConfig.name}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSavedDrawerOpen(true)}
              className="px-3.5 py-2 rounded-md border border-[#C8A96A]/45 bg-[#242224] text-xs font-medium text-[#EDE8E0] hover:border-[#C8A96A] inline-flex items-center gap-1.5"
            >
              <FolderOpen className="w-3.5 h-3.5 text-[#C8A96A]" />
              <span>Saved Projects ({slideshowProjects.length})</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveProject(false)}
              className="px-3.5 py-2 rounded-md border border-[#C8A96A] text-xs font-semibold text-[#C8A96A] hover:bg-[#C8A96A] hover:text-[#1C1B1C] transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? "Saving..." : project.id ? "Update Project" : "Save Project"}</span>
            </button>

            {project.id && (
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveProject(true)}
                className="px-3 py-2 rounded-md border border-[#EDE8E0]/25 text-xs font-medium text-[#EDE8E0]/90 hover:border-[#C8A96A]"
              >
                Save as New
              </button>
            )}

            <button
              type="button"
              disabled={exporting}
              onClick={handleExportVideo}
              className="px-4 py-2 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              <span>
                {exporting
                  ? `Rendering ${exportProgress}%`
                  : `Export ${videoCapability.extension.toUpperCase()} Video`}
              </span>
            </button>
          </div>
        </div>

        {/* ALL 10 CATEGORY SELECTOR STRIP */}
        <div className="max-w-[1440px] mx-auto mt-3 pt-3 border-t border-[#C8A96A]/15 flex items-center gap-2 overflow-x-auto pb-1">
          {SLIDESHOW_CATEGORIES.map((cat) => {
            const active = project.categoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors border ${
                  active
                    ? "bg-[#C8A96A] text-[#1C1B1C] border-[#C8A96A] font-semibold"
                    : "bg-[#242224] text-[#EDE8E0]/80 border-[#C8A96A]/20 hover:border-[#C8A96A]/60 hover:text-[#EDE8E0]"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* EXPORT PROGRESS BAR */}
      {exporting && (
        <div className="bg-[#242224] border-b border-[#C8A96A]/35 px-6 py-2.5">
          <div className="max-w-[1440px] mx-auto flex items-center gap-4 text-xs">
            <span className="text-[#C8A96A] font-semibold whitespace-nowrap">
              Rendering HD Slideshow ({project.aspectRatio}) · {exportProgress}%
            </span>
            <div className="flex-1 h-2 rounded-full bg-[#141314] overflow-hidden">
              <div
                className="h-full bg-[#C8A96A] transition-all duration-150"
                style={{ width: `${exportProgress}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* 2. STUDIO 3-COLUMN WORKSPACE */}
      <div className="max-w-[1440px] w-full mx-auto flex-1 grid grid-cols-1 xl:grid-cols-12 gap-5 p-4 sm:p-6">
        {/* LEFT TOOL RAIL: TEMPLATES, ANIMATIONS, FRAMES, STICKERS & EFFECTS */}
        <aside className="xl:col-span-3 bg-[#242224] rounded-xl border border-[#C8A96A]/25 flex flex-col overflow-hidden">
          <div className="grid grid-cols-3 border-b border-[#C8A96A]/20 text-[11px] font-semibold">
            {[
              { id: "templates", label: "Templates", icon: Layers },
              { id: "motion", label: "Motion", icon: Wand2 },
              { id: "style", label: "Frames & FX", icon: Sparkles },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setLeftTab(t.id as typeof leftTab)}
                className={`py-3 flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                  leftTab === t.id
                    ? "border-[#C8A96A] text-[#C8A96A] bg-[#1C1B1C]/60"
                    : "border-transparent text-[#EDE8E0]/70 hover:text-[#EDE8E0]"
                }`}
              >
                <t.icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          <div className="p-4 space-y-5 overflow-y-auto max-h-[680px]">
            {leftTab === "templates" && (
              <>
                <div>
                  <div className="text-[11px] uppercase tracking-[0.18em] text-[#C8A96A] font-semibold mb-1">
                    {categoryConfig.name} Presets
                  </div>
                  <p className="text-[11px] text-[#EDE8E0]/70 leading-relaxed mb-3">
                    {categoryConfig.description}
                  </p>
                  <div className="space-y-2.5">
                    {categoryConfig.templates.map((tpl) => {
                      const active = project.templateId === tpl.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => applyTemplate(tpl)}
                          className={`w-full text-left p-3 rounded-lg border transition-colors ${
                            active
                              ? "bg-[#1C1B1C] border-[#C8A96A] text-[#EDE8E0]"
                              : "bg-[#1C1B1C]/45 border-[#C8A96A]/20 text-[#EDE8E0]/85 hover:border-[#C8A96A]/60"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-serif-display text-sm font-semibold text-[#EDE8E0]">
                              {tpl.name}
                            </span>
                            {active && <Check className="w-3.5 h-3.5 text-[#C8A96A]" />}
                          </div>
                          <div className="text-[11px] text-[#C8A96A]/90 mt-0.5">{tpl.subtitle}</div>
                          <div className="text-[10px] text-[#EDE8E0]/60 mt-1.5">
                            {tpl.frameStyle} · {tpl.transitionStyle}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#C8A96A] font-semibold mb-2">
                    Active Slide Sticker ({selectedSlideIdx + 1})
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {categoryConfig.stickers.map((st) => {
                      const selected = (activeSlide?.sticker || "none") === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => updateActiveSlide({ sticker: st.id })}
                          className={`px-2.5 py-2 rounded-md border text-[11px] text-left flex items-center gap-1.5 transition-colors ${
                            selected
                              ? "bg-[#C8A96A] text-[#1C1B1C] border-[#C8A96A] font-semibold"
                              : "bg-[#1C1B1C] text-[#EDE8E0]/85 border-[#C8A96A]/20 hover:border-[#C8A96A]/60"
                          }`}
                        >
                          <Sticker className="w-3 h-3 shrink-0" />
                          <span className="truncate">{st.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {leftTab === "motion" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#C8A96A] font-semibold mb-1.5">
                    Slide Transition Style
                  </label>
                  <div className="space-y-1.5">
                    {categoryConfig.transitions.map((tr) => (
                      <button
                        key={tr}
                        type="button"
                        onClick={() => setProject((p) => ({ ...p, transitionStyle: tr }))}
                        className={`w-full text-left px-3 py-2 rounded-md text-xs border transition-colors ${
                          project.transitionStyle === tr
                            ? "bg-[#C8A96A] text-[#1C1B1C] border-[#C8A96A] font-semibold"
                            : "bg-[#1C1B1C] text-[#EDE8E0]/85 border-[#C8A96A]/20 hover:border-[#C8A96A]/60"
                        }`}
                      >
                        {tr}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#C8A96A] font-semibold mb-1.5">
                    Photo Camera Motion
                  </label>
                  <select
                    value={project.motionEffect}
                    onChange={(e) => setProject((p) => ({ ...p, motionEffect: e.target.value }))}
                    className="w-full px-3 py-2 rounded-md bg-[#1C1B1C] border border-[#C8A96A]/35 text-xs text-[#EDE8E0]"
                  >
                    {categoryConfig.motionEffects.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#C8A96A] font-semibold mb-1.5">
                    Intro Title Animation
                  </label>
                  <select
                    value={project.introAnimation}
                    onChange={(e) => setProject((p) => ({ ...p, introAnimation: e.target.value }))}
                    className="w-full px-3 py-2 rounded-md bg-[#1C1B1C] border border-[#C8A96A]/35 text-xs text-[#EDE8E0]"
                  >
                    {categoryConfig.introAnimations.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#C8A96A] font-semibold mb-1.5">
                    Outro Closing Animation
                  </label>
                  <select
                    value={project.outroAnimation}
                    onChange={(e) => setProject((p) => ({ ...p, outroAnimation: e.target.value }))}
                    className="w-full px-3 py-2 rounded-md bg-[#1C1B1C] border border-[#C8A96A]/35 text-xs text-[#EDE8E0]"
                  >
                    {categoryConfig.outroAnimations.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {leftTab === "style" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#C8A96A] font-semibold mb-1.5">
                    Photo Frame Style
                  </label>
                  <div className="space-y-1.5">
                    {categoryConfig.frameStyles.map((fr) => (
                      <button
                        key={fr}
                        type="button"
                        onClick={() => setProject((p) => ({ ...p, frameStyle: fr }))}
                        className={`w-full text-left px-3 py-2 rounded-md text-xs border transition-colors ${
                          project.frameStyle === fr
                            ? "bg-[#C8A96A] text-[#1C1B1C] border-[#C8A96A] font-semibold"
                            : "bg-[#1C1B1C] text-[#EDE8E0]/85 border-[#C8A96A]/20 hover:border-[#C8A96A]/60"
                        }`}
                      >
                        {fr}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#C8A96A] font-semibold mb-1.5">
                    Ambient Theme Effect
                  </label>
                  <select
                    value={project.themeEffect}
                    onChange={(e) => setProject((p) => ({ ...p, themeEffect: e.target.value }))}
                    className="w-full px-3 py-2 rounded-md bg-[#1C1B1C] border border-[#C8A96A]/35 text-xs text-[#EDE8E0]"
                  >
                    {categoryConfig.themeEffects.map((fx) => (
                      <option key={fx} value={fx}>
                        {fx}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#C8A96A] font-semibold mb-1.5">
                    Typography &amp; Text Style
                  </label>
                  <select
                    value={project.textStyle}
                    onChange={(e) => setProject((p) => ({ ...p, textStyle: e.target.value }))}
                    className="w-full px-3 py-2 rounded-md bg-[#1C1B1C] border border-[#C8A96A]/35 text-xs text-[#EDE8E0]"
                  >
                    {categoryConfig.textStyles.map((ts) => (
                      <option key={ts} value={ts}>
                        {ts}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* CENTER: LIVE CINEMA THEATRE STAGE + STORYBOARD FILMSTRIP */}
        <section className="xl:col-span-6 flex flex-col gap-4">
          <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/30 p-4 flex flex-col gap-4">
            {/* Aspect Ratio & Stage Meta */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-md border border-[#C8A96A]/30 bg-[#1C1B1C] p-1">
                {(
                  [
                    { id: "16:9", label: "16:9 Cinema" },
                    { id: "9:16", label: "9:16 Story Reel" },
                    { id: "1:1", label: "1:1 Square" },
                  ] as const
                ).map((ar) => (
                  <button
                    key={ar.id}
                    type="button"
                    onClick={() => setProject((p) => ({ ...p, aspectRatio: ar.id }))}
                    className={`px-3 py-1 rounded text-[11px] font-medium transition-colors ${
                      project.aspectRatio === ar.id
                        ? "bg-[#C8A96A] text-[#1C1B1C] font-semibold"
                        : "text-[#EDE8E0]/80 hover:text-[#EDE8E0]"
                    }`}
                  >
                    {ar.label}
                  </button>
                ))}
              </div>

              <div className="text-xs text-[#EDE8E0]/80 tabular-nums">
                {project.slides.length} Slides · {Math.round(totalDurationSec)}s Total
              </div>
            </div>

            {/* Live Canvas Preview */}
            <div className="bg-[#121112] rounded-lg border border-[#C8A96A]/20 p-3 flex items-center justify-center min-h-[340px]">
              <canvas
                ref={canvasRef}
                className={`max-w-full rounded shadow-2xl ${
                  project.aspectRatio === "9:16"
                    ? "max-h-[430px] w-auto"
                    : project.aspectRatio === "1:1"
                    ? "max-h-[400px] w-auto"
                    : "w-full h-auto"
                }`}
              />
            </div>

            {/* Transport Controls & Timeline Scrubber */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="w-10 h-10 rounded-full bg-[#C8A96A] text-[#1C1B1C] flex items-center justify-center hover:bg-[#D9BE87] transition-colors shrink-0"
                aria-label={isPlaying ? "Pause slideshow" : "Play slideshow"}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentTimeSec(0);
                }}
                className="p-2 rounded-md border border-[#C8A96A]/30 text-[#EDE8E0]/85 hover:border-[#C8A96A]"
                aria-label="Restart from intro"
                title="Restart from Intro"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <div className="flex-1 flex items-center gap-2.5">
                <span className="text-[11px] font-medium text-[#C8A96A] tabular-nums w-10">
                  {formatClock(currentTimeSec)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={totalDurationSec}
                  step={0.1}
                  value={Math.min(totalDurationSec, currentTimeSec)}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setCurrentTimeSec(Number(e.target.value));
                  }}
                  className="w-full accent-[#C8A96A] cursor-pointer"
                />
                <span className="text-[11px] text-[#EDE8E0]/70 tabular-nums w-10 text-right">
                  {formatClock(totalDurationSec)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className="p-2 rounded-md border border-[#C8A96A]/30 text-[#EDE8E0]/85 hover:border-[#C8A96A]"
                aria-label={muted ? "Unmute music" : "Mute music"}
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#C8A96A]" />}
              </button>
            </div>
          </div>

          {/* PHOTO UPLOAD & DRAG-AND-DROP STORYBOARD STRIP */}
          <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif-display text-base font-semibold text-[#EDE8E0]">
                  Photo Sequence &amp; Drag-and-Drop Order
                </h2>
                <p className="text-[11px] text-[#EDE8E0]/65">
                  Drag cards to reorder, upload up to 24 personal photos, and customize each slide&apos;s duration.
                </p>
              </div>
              <label className="px-3.5 py-2 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold cursor-pointer hover:bg-[#D9BE87] transition-colors inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Photos</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => {
                    void handlePhotoFilesUpload(e.target.files);
                    e.target.value = "";
                  }}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-2">
              {project.slides.map((slide, idx) => {
                const isSelected = idx === selectedSlideIdx;
                const isDropTarget = dropTargetIndex === idx && dragIndex !== idx;
                return (
                  <div
                    key={slide.id}
                    draggable
                    onDragStart={() => setDragIndex(idx)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDropTargetIndex(idx);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (dragIndex !== null && dragIndex !== idx) {
                        reorderSlide(dragIndex, idx);
                      }
                      setDragIndex(null);
                      setDropTargetIndex(null);
                    }}
                    onDragEnd={() => {
                      setDragIndex(null);
                      setDropTargetIndex(null);
                    }}
                    onClick={() => jumpToSlide(idx)}
                    className={`w-36 shrink-0 rounded-lg border p-2 cursor-pointer transition-all select-none ${
                      isSelected
                        ? "bg-[#1C1B1C] border-[#C8A96A] ring-1 ring-[#C8A96A]"
                        : isDropTarget
                        ? "bg-[#2F2B2E] border-[#C8A96A]"
                        : "bg-[#1C1B1C]/65 border-[#C8A96A]/20 hover:border-[#C8A96A]/55"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] text-[#EDE8E0]/75 mb-1.5">
                      <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
                        <GripVertical className="w-3 h-3 text-[#C8A96A]" />#{idx + 1}
                      </span>
                      <span className="tabular-nums text-[#C8A96A]">{slide.durationSec}s</span>
                    </div>
                    <div className="aspect-[4/3] rounded overflow-hidden bg-[#121112]">
                      <img
                        src={slide.src}
                        alt={slide.caption || `Slide ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="mt-1.5 text-[11px] font-medium text-[#EDE8E0] truncate">
                      {slide.caption || `Memory ${idx + 1}`}
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            reorderSlide(idx, Math.max(0, idx - 1));
                          }}
                          disabled={idx === 0}
                          className="p-1 rounded bg-[#282628] text-[#EDE8E0]/80 hover:text-[#C8A96A] disabled:opacity-30"
                          aria-label="Move slide left"
                        >
                          <ArrowLeft className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            reorderSlide(idx, Math.min(project.slides.length - 1, idx + 1));
                          }}
                          disabled={idx === project.slides.length - 1}
                          className="p-1 rounded bg-[#282628] text-[#EDE8E0]/80 hover:text-[#C8A96A] disabled:opacity-30"
                          aria-label="Move slide right"
                        >
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            duplicateSlide(idx);
                          }}
                          className="p-1 rounded bg-[#282628] text-[#EDE8E0]/80 hover:text-[#C8A96A]"
                          aria-label="Duplicate slide"
                        >
                          <CopyPlus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeSlide(idx);
                          }}
                          className="p-1 rounded bg-[#282628] text-[#EDE8E0]/75 hover:text-red-400"
                          aria-label="Remove slide"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* RIGHT INSPECTOR: STORY DETAILS, CAPTIONS/QUOTES, TIMING, MUSIC, WATERMARK */}
        <aside className="xl:col-span-3 bg-[#242224] rounded-xl border border-[#C8A96A]/25 flex flex-col overflow-hidden">
          <div className="grid grid-cols-3 border-b border-[#C8A96A]/20 text-[11px] font-semibold">
            {[
              { id: "story", label: "Story & Text", icon: Type },
              { id: "music", label: "Music", icon: Music },
              { id: "brand", label: "Watermark", icon: Shield },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setRightTab(t.id as typeof rightTab)}
                className={`py-3 flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                  rightTab === t.id
                    ? "border-[#C8A96A] text-[#C8A96A] bg-[#1C1B1C]/60"
                    : "border-transparent text-[#EDE8E0]/70 hover:text-[#EDE8E0]"
                }`}
              >
                <t.icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          <div className="p-4 space-y-4 overflow-y-auto max-h-[680px]">
            {rightTab === "story" && (
              <>
                <div className="space-y-3 pb-4 border-b border-[#C8A96A]/15">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#C8A96A] mb-1">
                      Project Title
                    </label>
                    <input
                      type="text"
                      value={project.title}
                      onChange={(e) => setProject((p) => ({ ...p, title: e.target.value }))}
                      className="w-full px-3 py-2 rounded-md bg-[#1C1B1C] border border-[#C8A96A]/30 text-xs text-[#EDE8E0]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#C8A96A] mb-1">
                      Custom Names / Intro Headline
                    </label>
                    <input
                      type="text"
                      value={project.namesHeadline}
                      onChange={(e) => setProject((p) => ({ ...p, namesHeadline: e.target.value }))}
                      className="w-full px-3 py-2 rounded-md bg-[#1C1B1C] border border-[#C8A96A]/30 text-xs text-[#EDE8E0]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#C8A96A] mb-1">
                      Date &amp; Occasion Subtitle
                    </label>
                    <input
                      type="text"
                      value={project.dateLabel}
                      onChange={(e) => setProject((p) => ({ ...p, dateLabel: e.target.value }))}
                      className="w-full px-3 py-2 rounded-md bg-[#1C1B1C] border border-[#C8A96A]/30 text-xs text-[#EDE8E0]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#C8A96A] mb-1">
                      Closing Outro Message
                    </label>
                    <textarea
                      rows={2}
                      value={project.outroMessage}
                      onChange={(e) => setProject((p) => ({ ...p, outroMessage: e.target.value }))}
                      className="w-full px-3 py-2 rounded-md bg-[#1C1B1C] border border-[#C8A96A]/30 text-xs text-[#EDE8E0]"
                    />
                  </div>
                </div>

                {activeSlide && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] uppercase tracking-wider font-semibold text-[#C8A96A]">
                        Selected Slide #{selectedSlideIdx + 1}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#EDE8E0]/80 tabular-nums">
                        <Sliders className="w-3 h-3 text-[#C8A96A]" />
                        {activeSlide.durationSec}s
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-[11px] text-[#EDE8E0]/80 mb-1">
                        <span>Photo Duration</span>
                        <button
                          type="button"
                          onClick={() => applyDurationToAll(activeSlide.durationSec)}
                          className="text-[#C8A96A] underline hover:text-[#D9BE87]"
                        >
                          Apply to all
                        </button>
                      </div>
                      <input
                        type="range"
                        min={2}
                        max={10}
                        step={0.5}
                        value={activeSlide.durationSec}
                        onChange={(e) =>
                          updateActiveSlide({ durationSec: Number(e.target.value) })
                        }
                        className="w-full accent-[#C8A96A]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#EDE8E0]/90 mb-1">
                        Slide Caption
                      </label>
                      <input
                        type="text"
                        value={activeSlide.caption}
                        onChange={(e) => updateActiveSlide({ caption: e.target.value })}
                        placeholder="Add a title for this photo..."
                        className="w-full px-3 py-2 rounded-md bg-[#1C1B1C] border border-[#C8A96A]/30 text-xs text-[#EDE8E0]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#EDE8E0]/90 mb-1">
                        Emotional Quote
                      </label>
                      <textarea
                        rows={2}
                        value={activeSlide.quote}
                        onChange={(e) => updateActiveSlide({ quote: e.target.value })}
                        placeholder="Add a heartfelt line..."
                        className="w-full px-3 py-2 rounded-md bg-[#1C1B1C] border border-[#C8A96A]/30 text-xs text-[#EDE8E0]"
                      />
                    </div>

                    <div>
                      <div className="text-[11px] font-semibold text-[#C8A96A] mb-1.5">
                        One-Click {categoryConfig.name} Quotes
                      </div>
                      <div className="space-y-1.5">
                        {categoryConfig.quotes.map((q) => (
                          <button
                            key={q}
                            type="button"
                            onClick={() => updateActiveSlide({ quote: q })}
                            className="w-full text-left p-2 rounded bg-[#1C1B1C] border border-[#C8A96A]/20 text-[11px] text-[#EDE8E0]/85 hover:border-[#C8A96A] transition-colors"
                          >
                            &ldquo;{q}&rdquo;
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {rightTab === "music" && (
              <div className="space-y-4">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[#C8A96A] font-semibold mb-2">
                    {categoryConfig.name} Soundtracks
                  </div>
                  <div className="space-y-2">
                    {categoryConfig.musicTracks.map((tr) => {
                      const active = !customAudioName && project.musicTrackId === tr.id;
                      return (
                        <button
                          key={tr.id}
                          type="button"
                          onClick={() => {
                            clearCustomAudio();
                            setProject((p) => ({ ...p, musicTrackId: tr.id }));
                          }}
                          className={`w-full text-left p-3 rounded-lg border transition-colors ${
                            active
                              ? "bg-[#1C1B1C] border-[#C8A96A] text-[#EDE8E0]"
                              : "bg-[#1C1B1C]/45 border-[#C8A96A]/20 text-[#EDE8E0]/85 hover:border-[#C8A96A]/60"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold">{tr.title}</span>
                            {active && <Check className="w-3.5 h-3.5 text-[#C8A96A]" />}
                          </div>
                          <div className="text-[11px] text-[#C8A96A]/90 mt-0.5">{tr.mood}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-[#C8A96A]">Music Volume</span>
                    <span className="tabular-nums text-[#EDE8E0]/80">
                      {muted ? "Muted" : `${Math.round(project.musicVolume * 100)}%`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={muted ? 0 : project.musicVolume}
                    onChange={(e) => {
                      setMuted(false);
                      setProject((p) => ({ ...p, musicVolume: Number(e.target.value) }));
                    }}
                    className="w-full accent-[#C8A96A]"
                  />
                </div>

                <div className="pt-3 border-t border-[#C8A96A]/15 space-y-2">
                  <div className="text-[11px] font-semibold text-[#C8A96A]">
                    Or Upload Custom Audio Track
                  </div>
                  {customAudioName ? (
                    <div className="p-2.5 rounded bg-[#1C1B1C] border border-[#C8A96A]/45 flex items-center justify-between text-xs">
                      <span className="truncate pr-2">{customAudioName}</span>
                      <button
                        type="button"
                        onClick={clearCustomAudio}
                        className="text-[#C8A96A] underline shrink-0"
                      >
                        Reset
                      </button>
                    </div>
                  ) : (
                    <label className="block w-full text-center px-3 py-2.5 rounded-md border border-dashed border-[#C8A96A]/55 bg-[#1C1B1C] text-xs font-medium text-[#EDE8E0] cursor-pointer hover:border-[#C8A96A]">
                      Select MP3 / WAV Audio
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={(e) => handleAudioUpload(e.target.files)}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="w-full py-2.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors inline-flex items-center justify-center gap-2"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlaying ? "Pause Slideshow & Audio" : "Preview With Music"}</span>
                </button>
              </div>
            )}

            {rightTab === "brand" && (
              <div className="space-y-4">
                <label className="flex items-center justify-between p-3 rounded-lg bg-[#1C1B1C] border border-[#C8A96A]/25 cursor-pointer">
                  <span className="text-xs font-semibold text-[#EDE8E0]">
                    Show Studio Logo / Watermark
                  </span>
                  <input
                    type="checkbox"
                    checked={project.watermarkEnabled}
                    onChange={(e) =>
                      setProject((p) => ({ ...p, watermarkEnabled: e.target.checked }))
                    }
                    className="accent-[#C8A96A] w-4 h-4"
                  />
                </label>

                <div>
                  <label className="block text-[11px] font-semibold text-[#C8A96A] mb-1">
                    Logo / Watermark Label
                  </label>
                  <input
                    type="text"
                    value={project.watermarkText}
                    onChange={(e) => setProject((p) => ({ ...p, watermarkText: e.target.value }))}
                    placeholder="MindFulAI Memories"
                    className="w-full px-3 py-2 rounded-md bg-[#1C1B1C] border border-[#C8A96A]/30 text-xs text-[#EDE8E0]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#C8A96A] mb-1.5">
                    Watermark Corner Placement
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: "top-left", label: "Top Left" },
                        { id: "top-right", label: "Top Right" },
                        { id: "bottom-left", label: "Bottom Left" },
                        { id: "bottom-right", label: "Bottom Right" },
                      ] as const
                    ).map((pos) => (
                      <button
                        key={pos.id}
                        type="button"
                        onClick={() => setProject((p) => ({ ...p, watermarkPosition: pos.id }))}
                        className={`py-2 px-3 rounded-md text-xs border transition-colors ${
                          project.watermarkPosition === pos.id
                            ? "bg-[#C8A96A] text-[#1C1B1C] border-[#C8A96A] font-semibold"
                            : "bg-[#1C1B1C] text-[#EDE8E0]/85 border-[#C8A96A]/20 hover:border-[#C8A96A]/60"
                        }`}
                      >
                        {pos.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#C8A96A]/15 text-[11px] text-[#EDE8E0]/70 space-y-2">
                  <p>
                    Want to pair this video reel with an heirloom album or framed print?
                  </p>
                  <button
                    type="button"
                    onClick={() => navigateTo("albums")}
                    className="w-full py-2 rounded-md border border-[#C8A96A] text-[#C8A96A] font-semibold hover:bg-[#C8A96A] hover:text-[#1C1B1C] transition-colors"
                  >
                    Pair With Custom Photo Album
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* SAVED SLIDESHOW PROJECTS DRAWER */}
      {savedDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex justify-end">
          <div className="w-full max-w-md bg-[#1C1B1C] border-l border-[#C8A96A]/35 h-full flex flex-col p-6 text-[#EDE8E0]">
            <div className="flex items-center justify-between pb-4 border-b border-[#C8A96A]/25">
              <div>
                <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                  Saved Slideshow Projects
                </h2>
                <p className="text-xs text-[#EDE8E0]/65">
                  Re-open any saved reel to edit photos, quotes, music, or re-export.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSavedDrawerOpen(false)}
                className="p-2 rounded-md border border-[#C8A96A]/30 hover:border-[#C8A96A]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {!user ? (
                <div className="p-6 rounded-xl bg-[#242224] border border-[#C8A96A]/25 text-center space-y-3">
                  <p className="text-xs text-[#EDE8E0]/80">
                    Sign in with Google to save slideshow projects to your account and edit them
                    across sessions.
                  </p>
                  <button
                    type="button"
                    onClick={signInWithGoogle}
                    className="px-5 py-2.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold"
                  >
                    Sign In With Google
                  </button>
                </div>
              ) : slideshowProjects.length === 0 ? (
                <div className="p-6 rounded-xl bg-[#242224] border border-[#C8A96A]/20 text-center text-xs text-[#EDE8E0]/70">
                  No saved slideshow projects yet. Click &ldquo;Save Project&rdquo; in the studio bar
                  to store your current reel.
                </div>
              ) : (
                slideshowProjects.map((sp) => {
                  const cat = getSlideshowCategory(sp.categoryId);
                  return (
                    <div
                      key={sp.id}
                      className="p-3.5 rounded-xl bg-[#242224] border border-[#C8A96A]/25 flex gap-3 items-center"
                    >
                      <div className="w-20 h-14 rounded overflow-hidden bg-[#141314] shrink-0">
                        {sp.coverThumbnail ? (
                          <img
                            src={sp.coverThumbnail}
                            alt={sp.title}
                            className="w-full h-full object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[10px] uppercase tracking-wider text-[#C8A96A] font-semibold">
                          {cat.name} · {sp.aspectRatio}
                        </div>
                        <div className="text-sm font-semibold text-[#EDE8E0] truncate">
                          {sp.title}
                        </div>
                        <div className="text-[11px] text-[#EDE8E0]/65">
                          {sp.slides.length} slides · {sp.frameStyle}
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => loadSavedProject(sp)}
                          className="px-3 py-1.5 rounded bg-[#C8A96A] text-[#1C1B1C] text-[11px] font-semibold hover:bg-[#D9BE87]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => sp.id && deleteSlideshowProject(sp.id)}
                          className="px-3 py-1 rounded border border-red-400/40 text-red-300 text-[11px] hover:bg-red-950/50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  Download,
  FlipHorizontal,
  FlipVertical,
  Frame,
  Image as ImageIcon,
  Redo2,
  RotateCw,
  Save,
  ShoppingBag,
  Sliders,
  Sparkles,
  Stamp,
  Sticker,
  Type as TypeIcon,
  Undo2,
  Upload,
} from "lucide-react";
import { CopperOrnament } from "../components/BrandLogo";
import { useApp } from "../context/AppContext";
import { IMAGES } from "../data/catalogue";

interface EditorState {
  brightness: number;
  contrast: number;
  saturation: number;
  warmth: number;
  sharpness: number;
  zoom: number;
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  cropMode: "original" | "square" | "portrait" | "landscape";
  filter: string;
  frame: string;
  template: string;
  customText: string;
  textFont: string;
  textSize: number;
  textColor: string;
  textY: number;
  stampType: string;
  stampValue: string;
  sticker: string;
}

const DEFAULT_STATE: EditorState = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  warmth: 0,
  sharpness: 0,
  zoom: 1,
  rotation: 0,
  flipH: false,
  flipV: false,
  cropMode: "original",
  filter: "Classic",
  frame: "Classic Polaroid",
  template: "Polaroid",
  customText: "Memories That Last Forever",
  textFont: "Playfair Display",
  textSize: 24,
  textColor: "#1C1B1C",
  textY: 88,
  stampType: "None",
  stampValue: "Dec 2026 · MindFulAI Studio",
  sticker: "None",
};

const FILTERS: Record<string, string> = {
  Classic: "none",
  Vintage: "sepia(0.38) contrast(1.08) brightness(0.96)",
  Retro: "sepia(0.25) saturate(1.35) hue-rotate(-8deg)",
  "Black & White": "grayscale(1) contrast(1.15)",
  Warm: "sepia(0.22) saturate(1.22) brightness(1.03)",
  Cool: "hue-rotate(12deg) saturate(0.92) contrast(1.05)",
  Cinematic: "contrast(1.18) saturate(0.88) brightness(0.95)",
  Polaroid: "contrast(1.06) brightness(1.04) sepia(0.14)",
  Aesthetic: "saturate(0.82) brightness(1.06) contrast(0.96)",
  "Soft Pastel": "brightness(1.08) saturate(0.78) contrast(0.92)",
};

const FRAMES = [
  "Classic Polaroid",
  "White Border",
  "Black Border",
  "Vintage",
  "Retro",
  "Wedding",
  "Birthday",
  "Anniversary",
  "Minimalist",
];

const STICKERS = [
  { id: "None", label: "None" },
  { id: "❤️", label: "Heart ❤️" },
  { id: "★", label: "Gold Star ★" },
  { id: "✿", label: "Flower ✿" },
  { id: "🦋", label: "Butterfly 🦋" },
  { id: "🎂", label: "Birthday 🎂" },
  { id: "💍", label: "Wedding 💍" },
  { id: "🥂", label: "Anniversary 🥂" },
  { id: "✨", label: "Festival ✨" },
];

const PRINT_OPTIONS = [
  { id: "prod-polaroid-10", label: "10 Polaroid Photos Pack", price: 99 },
  { id: "prod-frame-12x8", label: "12 × 8 Walnut Frame + Print", price: 399 },
  { id: "prod-frame-12x18", label: "12 × 18 Hero Frame + Print", price: 599 },
];

export function PhotoStudioPage() {
  const { addToCart, savePhotoDesign, pushToast, capabilities } = useApp();

  const [sourceUrl, setSourceUrl] = useState<string>(IMAGES.campusFriends);
  const [designTitle, setDesignTitle] = useState("My Custom Memory");
  const [state, setState] = useState<EditorState>(DEFAULT_STATE);
  const [history, setHistory] = useState<EditorState[]>([DEFAULT_STATE]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<
    "adjust" | "filters" | "frames" | "text" | "stamps" | "ai"
  >("adjust");
  const [selectedPrintIdx, setSelectedPrintIdx] = useState(1);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<{
    recommendedFilter?: string;
    recommendedCollection?: string;
    recommendedProduct?: string;
    restorationNotes?: string;
    captions?: string[];
  } | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiOccasion, setAiOccasion] = useState("Friends Forever / Campus Memories");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);

  const commitState = (updater: (prev: EditorState) => EditorState) => {
    setState((prev) => {
      const next = updater(prev);
      const sliced = history.slice(0, historyIdx + 1);
      setHistory([...sliced, next]);
      setHistoryIdx(sliced.length);
      return next;
    });
  };

  const undo = () => {
    if (historyIdx <= 0) return;
    const nextIdx = historyIdx - 1;
    setHistoryIdx(nextIdx);
    setState(history[nextIdx]);
  };

  const redo = () => {
    if (historyIdx >= history.length - 1) return;
    const nextIdx = historyIdx + 1;
    setHistoryIdx(nextIdx);
    setState(history[nextIdx]);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files[0]) return;
    const file = files[0];
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      pushToast("error", "Please upload JPG, JPEG, PNG, or WebP files.");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      pushToast("error", "Maximum file size is 12 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setSourceUrl(reader.result);
        pushToast("success", `Loaded "${file.name}" into Photo Studio.`);
      }
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      loadedImageRef.current = img;
      drawCanvas();
    };
    img.src = sourceUrl;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceUrl]);

  useEffect(() => {
    drawCanvas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    const img = loadedImageRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 720;
    let height = 560;
    if (state.cropMode === "square") {
      width = 640;
      height = 640;
    } else if (state.cropMode === "portrait") {
      width = 580;
      height = 740;
    } else if (state.cropMode === "landscape") {
      width = 760;
      height = 520;
    }

    canvas.width = width;
    canvas.height = height;

    const isDarkFrame = state.frame === "Black Border";
    const isVintageFrame = state.frame === "Vintage" || state.frame === "Retro";
    const isLuxuryFrame =
      state.frame === "Wedding" || state.frame === "Anniversary" || state.frame === "Birthday";

    ctx.fillStyle = isDarkFrame
      ? "#151415"
      : isVintageFrame
      ? "#F4EFE6"
      : isLuxuryFrame
      ? "#1C1B1C"
      : "#FFFFFF";
    ctx.fillRect(0, 0, width, height);

    const padX = state.frame === "Minimalist" ? 18 : 42;
    const padTop = state.frame === "Minimalist" ? 18 : 42;
    const padBottom =
      state.frame === "Classic Polaroid" || state.template === "Polaroid" ? 118 : 66;

    const innerW = width - padX * 2;
    const innerH = height - padTop - padBottom;

    if (isLuxuryFrame || isVintageFrame) {
      ctx.strokeStyle = "#C8A96A";
      ctx.lineWidth = 3;
      ctx.strokeRect(14, 14, width - 28, height - 28);
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(padX, padTop, innerW, innerH);
    ctx.clip();

    const baseFilter = FILTERS[state.filter] || "none";
    const warmthSepia = state.warmth > 0 ? `sepia(${(state.warmth / 100).toFixed(2)})` : "";
    const sharpContrast = state.contrast + state.sharpness * 0.15;
    ctx.filter = `${baseFilter === "none" ? "" : baseFilter} brightness(${state.brightness}%) contrast(${sharpContrast}%) saturate(${state.saturation}%) ${warmthSepia}`.trim();

    ctx.translate(padX + innerW / 2, padTop + innerH / 2);
    ctx.rotate((state.rotation * Math.PI) / 180);
    ctx.scale(state.flipH ? -state.zoom : state.zoom, state.flipV ? -state.zoom : state.zoom);

    const imgRatio = img.width / img.height;
    const boxRatio = innerW / innerH;
    let drawW = innerW;
    let drawH = innerH;
    if (imgRatio > boxRatio) {
      drawH = innerH;
      drawW = innerH * imgRatio;
    } else {
      drawW = innerW;
      drawH = innerW / imgRatio;
    }

    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    if (state.template === "Photo Strip") {
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(padX, padTop + innerH * 0.5);
      ctx.lineTo(padX + innerW, padTop + innerH * 0.5);
      ctx.stroke();
    }

    if (state.sticker !== "None") {
      ctx.font = "44px serif";
      ctx.textAlign = "right";
      ctx.fillText(state.sticker, padX + innerW - 18, padTop + 54);
    }

    if (state.stampType !== "None") {
      ctx.save();
      ctx.font = "600 13px monospace";
      ctx.fillStyle = "#C8A96A";
      ctx.textAlign = "left";
      ctx.fillText(
        `${state.stampType.toUpperCase()} · ${state.stampValue}`,
        padX + 14,
        padTop + innerH - 16
      );
      ctx.restore();
    }

    if (state.customText.trim()) {
      ctx.save();
      ctx.font = `600 ${state.textSize}px "${state.textFont}", serif`;
      ctx.fillStyle = isDarkFrame || isLuxuryFrame ? "#C8A96A" : state.textColor;
      ctx.textAlign = "center";
      const yPos = (state.textY / 100) * height;
      ctx.fillText(state.customText, width / 2, Math.min(height - 22, yPos));
      ctx.restore();
    }
  };

  const exportDataUrl = () => {
    return canvasRef.current?.toDataURL("image/png") || "";
  };

  const handleDownload = () => {
    const url = exportDataUrl();
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = `${designTitle.replace(/\s+/g, "_").toLowerCase()}.png`;
    a.click();
    pushToast("success", "Print-ready PNG downloaded.");
  };

  const handleSaveDesign = async () => {
    const preview = exportDataUrl();
    await savePhotoDesign({
      title: designTitle || "Custom Photo Design",
      template: state.template,
      frame: state.frame,
      filter: state.filter,
      caption: state.customText,
      previewDataUrl: preview.slice(0, 420000),
    });
  };

  const handleAddToCart = () => {
    const chosen = PRINT_OPTIONS[selectedPrintIdx];
    const preview = exportDataUrl();
    addToCart({
      itemId: chosen.id,
      name: `${chosen.label} (${designTitle})`,
      category: "Customized Studio Print",
      unitPrice: chosen.price,
      quantity: 1,
      selectedSize: chosen.label,
      selectedVariation: `${state.frame} · ${state.filter}`,
      previewDataUrl: preview,
      customNotes: `${state.customText} | Stamp: ${state.stampType} ${state.stampValue}`,
      image: preview || IMAGES.albumsFrames,
    });
  };

  const runAiEnhance = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const dataUrl = exportDataUrl() || sourceUrl;
      const res = await fetch("/api/gemini/analyze-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: dataUrl,
          mimeType: "image/png",
          occasion: aiOccasion,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAiError(json.error || "Photo analysis failed.");
        return;
      }
      const a = json.analysis;
      setAiResult(a);
      commitState((prev) => ({
        ...prev,
        brightness: Math.min(135, Math.max(75, Number(a.brightness) || 104)),
        contrast: Math.min(140, Math.max(80, Number(a.contrast) || 108)),
        saturation: Math.min(135, Math.max(70, Number(a.saturation) || 105)),
        warmth: Math.min(25, Math.max(-20, Number(a.warmth) || 8)),
        sharpness: Math.min(100, Math.max(0, Number(a.sharpness) || 25)),
        filter: FILTERS[a.recommendedFilter] ? a.recommendedFilter : prev.filter,
      }));
      pushToast("success", "Studio Photo Enhancement applied to live canvas.");
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Network error reaching studio service.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-10">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <CopperOrnament label="Online Photo Customization Studio" />
            <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#EDE8E0] mt-2">
              Craft &amp; Preview Your Photograph
            </h1>
            <p className="mt-1 text-sm text-[#B7AFA4]">
              Every adjustment updates your live print preview in real time — crop, retouch, frame,
              stamp, and enhance before printing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={undo}
              disabled={historyIdx <= 0}
              className="p-2.5 rounded-md bg-[#242224] border border-[#C8A96A]/30 text-[#EDE8E0] disabled:opacity-40 hover:border-[#C8A96A]"
              aria-label="Undo"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={historyIdx >= history.length - 1}
              className="p-2.5 rounded-md bg-[#242224] border border-[#C8A96A]/30 text-[#EDE8E0] disabled:opacity-40 hover:border-[#C8A96A]"
              aria-label="Redo"
            >
              <Redo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="px-4 py-2.5 rounded-md bg-[#242224] border border-[#C8A96A]/45 text-[#EDE8E0] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#2B282B]"
            >
              <Download className="w-4 h-4 text-[#C8A96A]" />
              <span>Download PNG</span>
            </button>
            <button
              type="button"
              onClick={handleSaveDesign}
              className="px-4 py-2.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#D9BE87] transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Save Design</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Live Canvas Workspace */}
          <div className="lg:col-span-7 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-5 sm:p-8 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <input
                type="text"
                value={designTitle}
                onChange={(e) => setDesignTitle(e.target.value)}
                aria-label="Design Title"
                className="font-serif-display text-lg font-semibold text-[#EDE8E0] bg-[#1C1B1C] px-3 py-1.5 rounded border border-[#C8A96A]/30 focus:outline-none focus:border-[#C8A96A]"
              />

              <div className="flex flex-wrap items-center gap-2">
                <label className="px-3.5 py-2 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 hover:bg-[#D9BE87] transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Photo</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setSourceUrl(IMAGES.familyPortrait)}
                  className="px-2.5 py-2 rounded-md bg-[#2B282B] text-[11px] font-medium text-[#EDE8E0] border border-[#C8A96A]/25 hover:border-[#C8A96A]"
                >
                  Family Sample
                </button>
                <button
                  type="button"
                  onClick={() => setSourceUrl(IMAGES.campusFriends)}
                  className="px-2.5 py-2 rounded-md bg-[#2B282B] text-[11px] font-medium text-[#EDE8E0] border border-[#C8A96A]/25 hover:border-[#C8A96A]"
                >
                  Campus Sample
                </button>
              </div>
            </div>

            {/* Canvas Frame */}
            <div className="bg-[#151415] rounded-xl p-4 sm:p-6 flex items-center justify-center min-h-[420px] border border-[#C8A96A]/25">
              <canvas
                ref={canvasRef}
                className="max-w-full max-h-[540px] rounded shadow-2xl object-contain"
              />
            </div>

            {/* Order Print Footer */}
            <div className="mt-6 pt-5 border-t border-[#C8A96A]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1">
                <label className="block text-[11px] uppercase tracking-wider text-[#C8A96A] font-semibold mb-1">
                  Select Print Format for Cart
                </label>
                <select
                  value={selectedPrintIdx}
                  onChange={(e) => setSelectedPrintIdx(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-md border border-[#C8A96A]/30 bg-[#1C1B1C] text-xs font-medium text-[#EDE8E0]"
                >
                  {PRINT_OPTIONS.map((opt, idx) => (
                    <option key={opt.id} value={idx}>
                      {opt.label} — ₹{opt.price}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className="px-6 py-3 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add Print to Bag (₹{PRINT_OPTIONS[selectedPrintIdx].price})</span>
              </button>
            </div>
          </div>

          {/* RIGHT: Interactive Controls Panel */}
          <div className="lg:col-span-5 bg-[#242224] rounded-xl border border-[#C8A96A]/25 shadow-xl overflow-hidden">
            {/* Tool Tabs */}
            <div className="grid grid-cols-3 sm:grid-cols-6 bg-[#151415] text-[#EDE8E0] border-b border-[#C8A96A]/25">
              {[
                { id: "adjust", label: "Adjust", icon: Sliders },
                { id: "filters", label: "Filters", icon: ImageIcon },
                { id: "frames", label: "Frames", icon: Frame },
                { id: "text", label: "Text", icon: TypeIcon },
                { id: "stamps", label: "Stamps", icon: Stamp },
                { id: "ai", label: "Enhance", icon: Sparkles },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id as typeof activeTab)}
                  className={`py-3 px-2 flex flex-col items-center gap-1 text-[11px] font-medium transition-colors ${
                    activeTab === t.id
                      ? "bg-[#C8A96A] text-[#1C1B1C] font-semibold"
                      : "text-[#B7AFA4] hover:bg-[#2B282B] hover:text-[#EDE8E0]"
                  }`}
                >
                  <t.icon className="w-4 h-4" />
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            <div className="p-6 space-y-5">
              {activeTab === "adjust" && (
                <>
                  <div>
                    <div className="text-xs font-semibold text-[#C8A96A] mb-2">
                      Crop &amp; Aspect Ratio
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {(["original", "square", "portrait", "landscape"] as const).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => commitState((p) => ({ ...p, cropMode: c }))}
                          className={`py-2 rounded text-xs capitalize border transition-colors ${
                            state.cropMode === c
                              ? "bg-[#C8A96A] text-[#1C1B1C] border-[#C8A96A] font-semibold"
                              : "bg-[#2B282B] text-[#EDE8E0] border-[#C8A96A]/25 hover:border-[#C8A96A]"
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        commitState((p) => ({ ...p, rotation: (p.rotation + 90) % 360 }))
                      }
                      className="px-3 py-2 rounded bg-[#2B282B] border border-[#C8A96A]/25 text-xs font-medium text-[#EDE8E0] hover:border-[#C8A96A] inline-flex items-center gap-1.5"
                    >
                      <RotateCw className="w-3.5 h-3.5 text-[#C8A96A]" /> Rotate 90°
                    </button>
                    <button
                      type="button"
                      onClick={() => commitState((p) => ({ ...p, flipH: !p.flipH }))}
                      className="px-3 py-2 rounded bg-[#2B282B] border border-[#C8A96A]/25 text-xs font-medium text-[#EDE8E0] hover:border-[#C8A96A] inline-flex items-center gap-1.5"
                    >
                      <FlipHorizontal className="w-3.5 h-3.5 text-[#C8A96A]" /> Flip H
                    </button>
                    <button
                      type="button"
                      onClick={() => commitState((p) => ({ ...p, flipV: !p.flipV }))}
                      className="px-3 py-2 rounded bg-[#2B282B] border border-[#C8A96A]/25 text-xs font-medium text-[#EDE8E0] hover:border-[#C8A96A] inline-flex items-center gap-1.5"
                    >
                      <FlipVertical className="w-3.5 h-3.5 text-[#C8A96A]" /> Flip V
                    </button>
                  </div>

                  {[
                    { key: "brightness", label: "Brightness", min: 60, max: 145, unit: "%" },
                    { key: "contrast", label: "Contrast", min: 60, max: 145, unit: "%" },
                    { key: "saturation", label: "Saturation", min: 0, max: 160, unit: "%" },
                    { key: "warmth", label: "Warmth", min: 0, max: 40, unit: "" },
                    { key: "sharpness", label: "Sharpness", min: 0, max: 100, unit: "" },
                  ].map((sl) => (
                    <div key={sl.key}>
                      <div className="flex justify-between text-xs font-medium text-[#EDE8E0] mb-1">
                        <span>{sl.label}</span>
                        <span className="tabular-nums text-[#C8A96A]">
                          {state[sl.key as keyof EditorState]}
                          {sl.unit}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={sl.min}
                        max={sl.max}
                        value={Number(state[sl.key as keyof EditorState])}
                        onChange={(e) =>
                          setState((p) => ({ ...p, [sl.key]: Number(e.target.value) }))
                        }
                        className="w-full accent-[#C8A96A]"
                      />
                    </div>
                  ))}

                  <div>
                    <div className="flex justify-between text-xs font-medium text-[#EDE8E0] mb-1">
                      <span>Zoom</span>
                      <span className="tabular-nums text-[#C8A96A]">{state.zoom.toFixed(2)}×</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={2.2}
                      step={0.05}
                      value={state.zoom}
                      onChange={(e) => setState((p) => ({ ...p, zoom: Number(e.target.value) }))}
                      className="w-full accent-[#C8A96A]"
                    />
                  </div>
                </>
              )}

              {activeTab === "filters" && (
                <div className="grid grid-cols-2 gap-2.5">
                  {Object.keys(FILTERS).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => commitState((p) => ({ ...p, filter: f }))}
                      className={`px-3.5 py-3 rounded-md text-xs font-medium border text-left flex items-center justify-between transition-colors ${
                        state.filter === f
                          ? "bg-[#C8A96A] text-[#1C1B1C] border-[#C8A96A] font-semibold"
                          : "bg-[#2B282B] text-[#EDE8E0] border-[#C8A96A]/25 hover:border-[#C8A96A]"
                      }`}
                    >
                      <span>{f}</span>
                      {state.filter === f && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              )}

              {activeTab === "frames" && (
                <div className="space-y-5">
                  <div>
                    <div className="text-xs font-semibold text-[#C8A96A] mb-2">
                      Creative Template
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {["Polaroid", "Photo Strip", "Collage", "Memory Card", "Birthday Card"].map(
                        (tpl) => (
                          <button
                            key={tpl}
                            type="button"
                            onClick={() => commitState((p) => ({ ...p, template: tpl }))}
                            className={`px-3 py-1.5 rounded text-xs font-medium border transition-colors ${
                              state.template === tpl
                                ? "bg-[#C8A96A] text-[#1C1B1C] border-[#C8A96A] font-semibold"
                                : "bg-[#2B282B] text-[#EDE8E0] border-[#C8A96A]/25"
                            }`}
                          >
                            {tpl}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-[#C8A96A] mb-2">
                      Virtual Frame Border
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {FRAMES.map((fr) => (
                        <button
                          key={fr}
                          type="button"
                          onClick={() => commitState((p) => ({ ...p, frame: fr }))}
                          className={`px-3 py-2.5 rounded text-xs font-medium border text-left transition-colors ${
                            state.frame === fr
                              ? "bg-[#C8A96A] text-[#1C1B1C] border-[#C8A96A] font-semibold"
                              : "bg-[#2B282B] text-[#EDE8E0] border-[#C8A96A]/25"
                          }`}
                        >
                          {fr}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "text" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#C8A96A] mb-1">
                      Caption / Names / Personal Message
                    </label>
                    <input
                      type="text"
                      value={state.customText}
                      onChange={(e) => setState((p) => ({ ...p, customText: e.target.value }))}
                      className="w-full px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#C8A96A] mb-1">
                        Font Family
                      </label>
                      <select
                        value={state.textFont}
                        onChange={(e) => setState((p) => ({ ...p, textFont: e.target.value }))}
                        className="w-full px-2.5 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                      >
                        <option value="Playfair Display">Playfair Display</option>
                        <option value="Cormorant Garamond">Cormorant Garamond</option>
                        <option value="Poppins">Poppins</option>
                        <option value="Georgia">Classic Serif</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#C8A96A] mb-1">
                        Text Color
                      </label>
                      <input
                        type="color"
                        value={state.textColor}
                        onChange={(e) => setState((p) => ({ ...p, textColor: e.target.value }))}
                        className="w-full h-9 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] cursor-pointer"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#C8A96A] mb-1">
                      Font Size ({state.textSize}px)
                    </label>
                    <input
                      type="range"
                      min={14}
                      max={40}
                      value={state.textSize}
                      onChange={(e) => setState((p) => ({ ...p, textSize: Number(e.target.value) }))}
                      className="w-full accent-[#C8A96A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#C8A96A] mb-1">
                      Vertical Position ({state.textY}%)
                    </label>
                    <input
                      type="range"
                      min={15}
                      max={96}
                      value={state.textY}
                      onChange={(e) => setState((p) => ({ ...p, textY: Number(e.target.value) }))}
                      className="w-full accent-[#C8A96A]"
                    />
                  </div>
                </div>
              )}

              {activeTab === "stamps" && (
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-semibold text-[#C8A96A] mb-2 flex items-center gap-1.5">
                      <Sticker className="w-3.5 h-3.5" />
                      <span>Decorative Stickers</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {STICKERS.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => commitState((p) => ({ ...p, sticker: st.id }))}
                          className={`py-2 px-2 rounded text-xs border transition-colors ${
                            state.sticker === st.id
                              ? "bg-[#C8A96A] text-[#1C1B1C] border-[#C8A96A] font-semibold"
                              : "bg-[#2B282B] text-[#EDE8E0] border-[#C8A96A]/25"
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-[#C8A96A] mb-2">Photo Stamps</div>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        "None",
                        "Date Stamp",
                        "Location Stamp",
                        "Camera Timestamp",
                        "Vintage Date",
                        "Event Stamp",
                      ].map((stp) => (
                        <button
                          key={stp}
                          type="button"
                          onClick={() => commitState((p) => ({ ...p, stampType: stp }))}
                          className={`py-2 px-2.5 rounded text-xs border text-left transition-colors ${
                            state.stampType === stp
                              ? "bg-[#C8A96A] text-[#1C1B1C] border-[#C8A96A] font-semibold"
                              : "bg-[#2B282B] text-[#EDE8E0] border-[#C8A96A]/25"
                          }`}
                        >
                          {stp}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={state.stampValue}
                      onChange={(e) => setState((p) => ({ ...p, stampValue: e.target.value }))}
                      placeholder="Stamp text (e.g. 14 Feb 2026 · Campus)"
                      className="mt-2.5 w-full px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                    />
                  </div>
                </div>
              )}

              {activeTab === "ai" && (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-lg bg-[#2B282B] border border-[#C8A96A]/25 text-xs">
                    <div className="font-semibold text-[#EDE8E0] flex items-center justify-between">
                      <span>Studio Smart Curator</span>
                      <span
                        className={`text-[11px] ${
                          capabilities.geminiConfigured ? "text-[#C8A96A]" : "text-[#B7AFA4]"
                        }`}
                      >
                        {capabilities.geminiConfigured ? "Connected" : "Ready for Calibration"}
                      </span>
                    </div>
                    <p className="mt-1 text-[#B7AFA4]">
                      Analyzes lighting, portrait warmth, restoration needs, and applies calibrated
                      colour grading directly to your canvas.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#C8A96A] mb-1">
                      Occasion / Relationship Context
                    </label>
                    <input
                      type="text"
                      value={aiOccasion}
                      onChange={(e) => setAiOccasion(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={runAiEnhance}
                    disabled={aiLoading}
                    className="w-full py-3 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{aiLoading ? "Analyzing Photograph..." : "Run Studio Enhance & Captions"}</span>
                  </button>

                  {aiError && (
                    <div className="p-3 rounded bg-red-950/60 border border-red-400/40 text-xs text-red-200">
                      {aiError}
                    </div>
                  )}

                  {aiResult && (
                    <div className="space-y-3 text-xs bg-[#2B282B] p-4 rounded-lg border border-[#C8A96A]/25">
                      <div>
                        <span className="font-semibold text-[#C8A96A]">Recommended Filter:</span>{" "}
                        {aiResult.recommendedFilter}
                      </div>
                      <div>
                        <span className="font-semibold text-[#C8A96A]">Collection Match:</span>{" "}
                        {aiResult.recommendedCollection}
                      </div>
                      <div>
                        <span className="font-semibold text-[#C8A96A]">Quality Note:</span>{" "}
                        {aiResult.restorationNotes}
                      </div>
                      {aiResult.captions && aiResult.captions.length > 0 && (
                        <div>
                          <div className="font-semibold text-[#C8A96A] mb-1.5">
                            Click a caption to apply:
                          </div>
                          <div className="space-y-1.5">
                            {aiResult.captions.map((cap, i) => (
                              <button
                                key={i}
                                type="button"
                                onClick={() => setState((p) => ({ ...p, customText: cap }))}
                                className="w-full text-left p-2 rounded bg-[#1C1B1C] border border-[#C8A96A]/25 hover:border-[#C8A96A] text-[#EDE8E0]"
                              >
                                &ldquo;{cap}&rdquo;
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

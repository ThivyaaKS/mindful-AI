import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Plus,
  Save,
  ShoppingBag,
  Trash2,
  Upload,
} from "lucide-react";
import { CopperOrnament, SafeImage } from "../components/BrandLogo";
import { useApp } from "../context/AppContext";
import { ALBUM_PRICING_MATRIX, IMAGES } from "../data/catalogue";

const ALBUM_THEMES = [
  "Family",
  "Wedding",
  "Birthday",
  "Friendship",
  "College Memories",
  "Graduation",
  "Teacher Memories",
  "Travel",
  "Anniversary",
  "Department Memories",
];

const COVER_COLORS = [
  { name: "Obsidian Velvet", hex: "#151415", text: "#C8A96A" },
  { name: "Warm Ivory Linen", hex: "#EDE8E0", text: "#1C1B1C" },
  { name: "Campaign Gold Foil", hex: "#C8A96A", text: "#1C1B1C" },
  { name: "Midnight Charcoal", hex: "#242224", text: "#D9BE87" },
];

const PAGE_BACKGROUNDS = [
  { name: "Off-White Canvas", bg: "#F4F1EA" },
  { name: "Pure White", bg: "#FFFFFF" },
  { name: "Soft Ivory Sand", bg: "#FAF8F4" },
  { name: "Obsidian Velvet", bg: "#151415" },
];

interface SpreadPage {
  pageNumber: number;
  title: string;
  caption: string;
  background: string;
  photos: string[];
}

export function AlbumDesignerPage() {
  const { addToCart, saveAlbumDesign, pushToast } = useApp();

  const [title, setTitle] = useState("Our Cherished Chronicle");
  const [albumType, setAlbumType] = useState<"A4" | "A3 Premium" | "Signature">("A4");
  const [photoCount, setPhotoCount] = useState<80 | 100 | 150 | 200>(80);
  const [theme, setTheme] = useState(ALBUM_THEMES[4]);
  const [coverColor, setCoverColor] = useState(COVER_COLORS[0]);
  const [includeCalendarAddon, setIncludeCalendarAddon] = useState(false);

  const [uploadedTray, setUploadedTray] = useState<string[]>([
    IMAGES.hero,
    IMAGES.campusFriends,
    IMAGES.familyPortrait,
    IMAGES.albumsFrames,
    IMAGES.eventBooth,
    IMAGES.memoryBox,
  ]);

  const [spreads, setSpreads] = useState<SpreadPage[]>([
    {
      pageNumber: 1,
      title: "Opening Chapter",
      caption: "Every picture has a story. Let's make it last forever.",
      background: "#F4F1EA",
      photos: [IMAGES.hero, IMAGES.campusFriends],
    },
    {
      pageNumber: 2,
      title: "Shared Smiles",
      caption: "Moments worth revisiting years from today.",
      background: "#FFFFFF",
      photos: [IMAGES.familyPortrait, IMAGES.albumsFrames],
    },
    {
      pageNumber: 3,
      title: "Golden Memories",
      caption: "Collected with warmth and gratitude.",
      background: "#FAF8F4",
      photos: [IMAGES.eventBooth, IMAGES.memoryBox],
    },
  ]);

  const [activeSpreadIdx, setActiveSpreadIdx] = useState(0);

  const selectedRow = useMemo(
    () => ALBUM_PRICING_MATRIX.find((r) => r.photoCount === photoCount) || ALBUM_PRICING_MATRIX[0],
    [photoCount]
  );

  const albumBasePrice =
    albumType === "A4"
      ? selectedRow.a4Price
      : albumType === "A3 Premium"
      ? selectedRow.a3PremiumPrice
      : selectedRow.signaturePrice;

  const totalPrice = albumBasePrice + (includeCalendarAddon ? 649 : 0);
  const activeSpread = spreads[activeSpreadIdx] || spreads[0];

  const handleUploadPhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((f) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setUploadedTray((prev) => [reader.result as string, ...prev]);
        }
      };
      reader.readAsDataURL(f);
    });
    if (files.length > 0) pushToast("success", `Added ${files.length} photo(s) to album tray.`);
  };

  const assignPhotoToSpread = (photoUrl: string) => {
    setSpreads((prev) =>
      prev.map((sp, i) =>
        i === activeSpreadIdx
          ? { ...sp, photos: sp.photos.length >= 4 ? [...sp.photos.slice(1), photoUrl] : [...sp.photos, photoUrl] }
          : sp
      )
    );
  };

  const removePhotoFromSpread = (photoIdx: number) => {
    setSpreads((prev) =>
      prev.map((sp, i) =>
        i === activeSpreadIdx
          ? { ...sp, photos: sp.photos.filter((_, idx) => idx !== photoIdx) }
          : sp
      )
    );
  };

  const addNewSpread = () => {
    setSpreads((prev) => [
      ...prev,
      {
        pageNumber: prev.length + 1,
        title: `Chapter ${prev.length + 1}`,
        caption: "Write a memory caption...",
        background: "#F4F1EA",
        photos: [],
      },
    ]);
    setActiveSpreadIdx(spreads.length);
  };

  const handleSave = async (status: "Draft" | "Submitted for Print") => {
    await saveAlbumDesign({
      title,
      albumType,
      photoCount,
      theme,
      coverColor: coverColor.name,
      estimatedPrice: totalPrice,
      pagesSummary: spreads.map((s) => `${s.pageNumber}: ${s.title} (${s.photos.length} photos)`).join(" | "),
      status,
    });
  };

  const handleAddConfiguredAlbumToCart = () => {
    const firstPhoto = spreads[0]?.photos[0] || uploadedTray[0] || IMAGES.hero;
    addToCart({
      itemId: `custom-album-${albumType.toLowerCase().replace(/\s+/g, "-")}-${photoCount}`,
      name: `Custom ${albumType} Album (${photoCount} Photos) — "${title}"`,
      category: "Custom Album Designer",
      unitPrice: albumBasePrice,
      quantity: 1,
      selectedSize: `${albumType} · ${photoCount} Photos · ${spreads.length} Spreads`,
      selectedVariation: `${theme} · ${coverColor.name}`,
      upgradeSelected: includeCalendarAddon ? "6-Page Wall Calendar Add-On" : undefined,
      upgradePrice: includeCalendarAddon ? 649 : 0,
      previewDataUrl: firstPhoto.startsWith("data:") ? firstPhoto : undefined,
      customNotes: `Cover: "${title}" | Theme: ${theme}`,
      image: firstPhoto,
    });
  };

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-10">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <CopperOrnament label="Online Album Designer" />
            <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#EDE8E0] mt-2">
              Design Your Heirloom Album
            </h1>
            <p className="mt-1 text-sm text-[#B7AFA4]">
              Configure A4, A3 Premium, or Signature albums using official catalogue pricing, upload
              your photographs, and arrange every spread.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleSave("Draft")}
              className="px-4 py-2.5 rounded-md bg-[#242224] border border-[#C8A96A]/55 text-[#EDE8E0] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#2B282B]"
            >
              <Save className="w-4 h-4 text-[#C8A96A]" />
              <span>Save Draft</span>
            </button>
            <button
              type="button"
              onClick={async () => {
                await handleSave("Submitted for Print");
                handleAddConfiguredAlbumToCart();
              }}
              className="px-5 py-2.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors inline-flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Submit &amp; Add to Bag (₹{totalPrice.toLocaleString("en-IN")})</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Configuration Sidebar */}
          <div className="lg:col-span-4 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 space-y-5 shadow-xl">
            <div>
              <label className="block text-xs font-semibold text-[#C8A96A] mb-1">
                Album Cover Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-sm font-serif-display font-semibold text-[#EDE8E0]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#C8A96A] mb-2">
                Album Tier &amp; Size
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["A4", "A3 Premium", "Signature"] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setAlbumType(tier)}
                    className={`py-2 px-2 rounded text-xs font-medium border transition-colors ${
                      albumType === tier
                        ? "bg-[#C8A96A] text-[#1C1B1C] border-[#C8A96A] font-semibold"
                        : "bg-[#2B282B] text-[#EDE8E0] border-[#C8A96A]/25"
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#C8A96A] mb-2">
                Photo Capacity
              </label>
              <div className="grid grid-cols-4 gap-2">
                {([80, 100, 150, 200] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setPhotoCount(cnt)}
                    className={`py-2 rounded text-xs font-medium border tabular-nums transition-colors ${
                      photoCount === cnt
                        ? "bg-[#C8A96A] text-[#1C1B1C] border-[#C8A96A] font-semibold"
                        : "bg-[#2B282B] text-[#EDE8E0] border-[#C8A96A]/25"
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#C8A96A] mb-1.5">
                Ready-Made Theme
              </label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
              >
                {ALBUM_THEMES.map((th) => (
                  <option key={th} value={th}>
                    {th}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#C8A96A] mb-2">
                Cover Binding Finish
              </label>
              <div className="grid grid-cols-2 gap-2">
                {COVER_COLORS.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setCoverColor(c)}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded border text-xs transition-colors ${
                      coverColor.name === c.name
                        ? "border-[#C8A96A] bg-[#2B282B] text-[#EDE8E0] font-semibold"
                        : "border-[#C8A96A]/25 bg-[#1C1B1C] text-[#B7AFA4]"
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-[#C8A96A]"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span className="truncate">{c.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2.5 p-3 rounded-lg bg-[#2B282B] border border-[#C8A96A]/25 text-xs text-[#EDE8E0] cursor-pointer">
              <input
                type="checkbox"
                checked={includeCalendarAddon}
                onChange={(e) => setIncludeCalendarAddon(e.target.checked)}
                className="accent-[#C8A96A]"
              />
              <span>Add 6-Page Wall Calendar (+₹649)</span>
            </label>

            {/* Live Pricing Summary */}
            <div className="p-4 rounded-lg bg-[#151415] text-[#EDE8E0] border border-[#C8A96A]/35 space-y-1.5">
              <div className="flex justify-between text-xs text-[#B7AFA4]">
                <span>
                  {albumType} · {photoCount} Photos
                </span>
                <span className="tabular-nums">₹{albumBasePrice.toLocaleString("en-IN")}</span>
              </div>
              {includeCalendarAddon && (
                <div className="flex justify-between text-xs text-[#B7AFA4]">
                  <span>6-Page Calendar Add-On</span>
                  <span className="tabular-nums">₹649</span>
                </div>
              )}
              <div className="pt-2 border-t border-[#C8A96A]/25 flex justify-between text-base font-semibold text-[#C8A96A] tabular-nums">
                <span>Catalogue Total</span>
                <span>₹{totalPrice.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>

          {/* RIGHT: Interactive Spread Designer */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#C8A96A]" />
                  <span className="font-serif-display text-lg font-semibold text-[#EDE8E0]">
                    Spread {activeSpread.pageNumber} of {spreads.length}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveSpreadIdx((i) => Math.max(0, i - 1))}
                    disabled={activeSpreadIdx === 0}
                    className="p-2 rounded border border-[#C8A96A]/30 text-[#EDE8E0] disabled:opacity-40 hover:border-[#C8A96A]"
                    aria-label="Previous Spread"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSpreadIdx((i) => Math.min(spreads.length - 1, i + 1))}
                    disabled={activeSpreadIdx === spreads.length - 1}
                    className="p-2 rounded border border-[#C8A96A]/30 text-[#EDE8E0] disabled:opacity-40 hover:border-[#C8A96A]"
                    aria-label="Next Spread"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={addNewSpread}
                    className="px-3 py-2 rounded bg-[#2B282B] border border-[#C8A96A]/40 text-[#EDE8E0] text-xs font-medium inline-flex items-center gap-1 hover:border-[#C8A96A]"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#C8A96A]" /> Add Spread
                  </button>
                </div>
              </div>

              {/* Cover Mini Mockup + Open Spread */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
                <div
                  className="md:col-span-4 rounded-lg p-6 flex flex-col items-center justify-center text-center border border-[#C8A96A]/60 shadow-inner min-h-[240px]"
                  style={{ backgroundColor: coverColor.hex, color: coverColor.text }}
                >
                  <span className="text-[10px] uppercase tracking-[0.22em] opacity-80">
                    {theme} Edition
                  </span>
                  <div className="my-4 w-12 h-px bg-[#C8A96A]" />
                  <h3 className="font-serif-display text-xl font-semibold leading-snug">
                    {title}
                  </h3>
                  <p className="mt-2 text-[11px] opacity-80">
                    {albumType} · {photoCount} Photos
                  </p>
                </div>

                <div
                  className="md:col-span-8 rounded-lg p-6 border border-[#C8A96A]/35 shadow-inner flex flex-col justify-between min-h-[280px]"
                  style={{
                    backgroundColor: activeSpread.background,
                    color: activeSpread.background === "#151415" ? "#EDE8E0" : "#1C1B1C",
                  }}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <input
                      type="text"
                      value={activeSpread.title}
                      onChange={(e) =>
                        setSpreads((prev) =>
                          prev.map((s, idx) =>
                            idx === activeSpreadIdx ? { ...s, title: e.target.value } : s
                          )
                        )
                      }
                      className="font-serif-display text-lg font-semibold bg-transparent border-b border-[#C8A96A]/50 focus:outline-none"
                    />
                    <span className="text-[11px] opacity-75">Page {activeSpread.pageNumber}</span>
                  </div>

                  {activeSpread.photos.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center border border-dashed border-[#C8A96A]/60 rounded-lg p-6 text-xs opacity-75">
                      Click any photograph from your Photo Tray below to place it on this spread.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3 my-2">
                      {activeSpread.photos.map((ph, idx) => (
                        <div
                          key={`${ph.slice(0, 24)}-${idx}`}
                          className="relative aspect-[4/3] rounded overflow-hidden border border-[#C8A96A]/45 group"
                        >
                          <SafeImage src={ph} alt="Spread photo" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removePhotoFromSpread(idx)}
                            className="absolute top-1.5 right-1.5 p-1 rounded bg-black/75 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                            aria-label="Remove photo from spread"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <input
                    type="text"
                    value={activeSpread.caption}
                    onChange={(e) =>
                      setSpreads((prev) =>
                        prev.map((s, idx) =>
                          idx === activeSpreadIdx ? { ...s, caption: e.target.value } : s
                        )
                      )
                    }
                    className="mt-3 text-xs italic bg-transparent border-t border-[#C8A96A]/35 pt-2 focus:outline-none"
                  />
                </div>
              </div>

              {/* Spread Background Selector */}
              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
                <span className="font-semibold text-[#C8A96A]">Page Paper Tone:</span>
                {PAGE_BACKGROUNDS.map((bg) => (
                  <button
                    key={bg.name}
                    type="button"
                    onClick={() =>
                      setSpreads((prev) =>
                        prev.map((s, idx) =>
                          idx === activeSpreadIdx ? { ...s, background: bg.bg } : s
                        )
                      )
                    }
                    className={`px-3 py-1.5 rounded border inline-flex items-center gap-1.5 transition-colors ${
                      activeSpread.background === bg.bg
                        ? "border-[#C8A96A] bg-[#2B282B] text-[#EDE8E0] font-semibold"
                        : "border-[#C8A96A]/25 text-[#B7AFA4]"
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-[#C8A96A]"
                      style={{ backgroundColor: bg.bg }}
                    />
                    <span>{bg.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Uploaded Photos Tray */}
            <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="font-serif-display text-lg font-semibold text-[#EDE8E0]">
                    Your Photograph Tray
                  </h3>
                  <p className="text-xs text-[#B7AFA4]">
                    Upload multiple photographs and click any photo to place it into Spread{" "}
                    {activeSpread.pageNumber}.
                  </p>
                </div>
                <label className="px-4 py-2 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 hover:bg-[#D9BE87] transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Photos</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleUploadPhotos}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {uploadedTray.map((url, idx) => (
                  <button
                    key={`${url.slice(0, 30)}-${idx}`}
                    type="button"
                    onClick={() => assignPhotoToSpread(url)}
                    className="relative aspect-square rounded-lg overflow-hidden border border-[#C8A96A]/25 hover:ring-2 hover:ring-[#C8A96A] transition-all group"
                  >
                    <SafeImage src={url} alt={`Tray photo ${idx + 1}`} className="w-full h-full object-cover" />
                    <span className="absolute inset-0 bg-[#151415]/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[#C8A96A] text-[10px] font-semibold">
                      <Check className="w-4 h-4" /> Place
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from "react";
import {
  ArrowRight,
  Film,
  Gift,
  Heart,
  ImagePlus,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import { SafeImage } from "../components/BrandLogo";
import { useApp } from "../context/AppContext";
import { IMAGES } from "../data/catalogue";
import { compressImageForSlideshow } from "../utils/slideshowCanvasRenderer";

interface FriendGiftPackage {
  id: string;
  name: string;
  price: number;
  subtitle: string;
  includes: string[];
}

const FRIEND_GIFT_PACKAGES: FriendGiftPackage[] = [
  {
    id: "gf-polaroid",
    name: "Friendship Polaroid Keepsake Pack (10 Prints)",
    price: 99,
    subtitle: "Crisp matte white borders + handwritten-style caption strip",
    includes: ["10 Archival Polaroids", "Campaign Gold Gift Envelope", "Custom Friend Note"],
  },
  {
    id: "gf-frame-12x8",
    name: "12×8 Walnut Frame + 2 Friend Prints",
    price: 399,
    subtitle: "Ready-to-hang glass walnut finish with velvet backing",
    includes: ["12×8 Archival Glass Frame", "2 Satin Wallet Prints", "Gift Ribbon Wrap"],
  },
  {
    id: "gf-calendar",
    name: "Friends Forever Desk & Wall Calendar",
    price: 349,
    subtitle: "Custom milestone dates highlighted across 12 shared photos",
    includes: ["Custom 12-Month Calendar", "Birthday Date Markers", "Gold Crest Sleeve"],
  },
  {
    id: "gf-signature-combo",
    name: "Best Friends Forever Signature Gift Box",
    price: 699,
    subtitle: "Our bestselling friend surprise box with frame + polaroids + keychain",
    includes: ["12×8 Frame", "6 Polaroids", "Photo Keychain", "Velvet Gift Box & Dedication Card"],
  },
];

const RIBBON_OPTIONS = [
  { id: "Campaign Gold Silk", swatch: "#C8A96A" },
  { id: "Obsidian Velvet", swatch: "#2B282B" },
  { id: "Warm Ivory Linen", swatch: "#EDE8E0" },
];

const FRIEND_QUOTES = [
  "Through late-night talks and wild detours, you turned ordinary days into gold.",
  "Distance never dims the friends who feel like home.",
  "Here is to every inside joke, shared chai, and unforgettable chapter ahead.",
  "Good friends let you do timeless things — and keep the photos forever.",
];

export function GiftToFriendPage() {
  const { addToCart, navigateTo, setPendingSlideshowSeed, pushToast } = useApp();

  const [friendName, setFriendName] = useState("Ananya");
  const [senderName, setSenderName] = useState("");
  const [dedication, setDedication] = useState(FRIEND_QUOTES[0]);
  const [selectedPkgId, setSelectedPkgId] = useState<string>(FRIEND_GIFT_PACKAGES[1].id);
  const [ribbon, setRibbon] = useState(RIBBON_OPTIONS[0].id);
  const [uploadedPhotos, setUploadedPhotos] = useState<{ id: string; src: string; caption: string }[]>([
    { id: "sample-1", src: IMAGES.campusFriends, caption: "Unforgettable Squad Day" },
    { id: "sample-2", src: IMAGES.polaroidKeepsakes, caption: "Forever Crew" },
  ]);

  const selectedPkg =
    FRIEND_GIFT_PACKAGES.find((p) => p.id === selectedPkgId) || FRIEND_GIFT_PACKAGES[0];

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const remaining = 6 - uploadedPhotos.length;
    if (remaining <= 0) {
      pushToast("info", "Maximum 6 friend photos per gift bundle.");
      return;
    }
    const chosen = files.slice(0, remaining);
    const nextPhotos: { id: string; src: string; caption: string }[] = [];
    for (const file of chosen) {
      if (!file.type.startsWith("image/")) continue;
      const rawData = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Read error"));
        reader.readAsDataURL(file);
      });
      const compressed = await compressImageForSlideshow(rawData, 900, 0.78);
      nextPhotos.push({
        id: `gf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        src: compressed,
        caption: file.name.replace(/\.[^.]+$/, "").slice(0, 48),
      });
    }
    if (nextPhotos.length > 0) {
      setUploadedPhotos((prev) => [...prev, ...nextPhotos]);
      pushToast("success", `Added ${nextPhotos.length} photo(s) to your friend gift.`);
    }
    e.target.value = "";
  };

  const handleAddGiftToBag = () => {
    if (!friendName.trim()) {
      pushToast("error", "Please enter your friend's name for the dedication card.");
      return;
    }
    addToCart({
      itemId: selectedPkg.id,
      name: `${selectedPkg.name} · For ${friendName.trim()}`,
      category: "Gift to a Friend",
      unitPrice: selectedPkg.price,
      quantity: 1,
      selectedSize: ribbon,
      selectedVariation: `${uploadedPhotos.length} Photo(s) · ${ribbon}`,
      customNotes: `To: ${friendName.trim()}${senderName.trim() ? ` | From: ${senderName.trim()}` : ""} | "${dedication.trim()}"`,
      image: uploadedPhotos[0]?.src || IMAGES.campusFriends,
    });
  };

  const handleLaunchFriendshipSlideshow = () => {
    setPendingSlideshowSeed({
      categoryId: "friends",
      namesHeadline: `For ${friendName.trim() || "My Best Friend"} — Friends Forever`,
      slides: uploadedPhotos.map((p) => ({ src: p.src, caption: p.caption })),
    });
    navigateTo("slideshow", { slideshowCategory: "friends" });
  };

  return (
    <div className="min-h-screen bg-[#1C1B1C] text-[#EDE8E0] py-10 lg:py-14">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#C8A96A]/25">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#C8A96A] font-semibold">
              <Gift className="w-4 h-4" />
              <span>MindFulAI Memories · Bespoke Gifting</span>
            </div>
            <h1 className="mt-2 font-serif-display text-3xl sm:text-4xl font-semibold text-[#EDE8E0]">
              Gift a Memory Keepsake to a Friend
            </h1>
            <p className="mt-2 text-sm text-[#B7AFA4] max-w-2xl">
              Upload favourite candid photos together, pick a gift box or archival frame, personalize
              a dedication card, or instantly turn those uploads into a Friendship Slideshow film.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo("collections", { collectionSlug: "friends-forever" })}
            className="text-xs font-semibold text-[#C8A96A] hover:text-[#D9BE87] inline-flex items-center gap-1.5 self-start md:self-auto"
          >
            <span>Browse Friends Forever Combos</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Customization Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Upload Photos */}
            <section className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <span className="text-[11px] uppercase tracking-widest text-[#C8A96A] font-semibold">
                    Step 01
                  </span>
                  <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                    Upload Your Friendship Photos ({uploadedPhotos.length}/6)
                  </h2>
                </div>
                <label className="cursor-pointer px-4 py-2 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors inline-flex items-center gap-1.5">
                  <ImagePlus className="w-4 h-4" />
                  <span>Upload Photos</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {uploadedPhotos.map((p, idx) => (
                  <div
                    key={p.id}
                    className="relative rounded-lg overflow-hidden border border-[#C8A96A]/30 bg-[#1C1B1C]"
                  >
                    <div className="aspect-[4/3] overflow-hidden">
                      <SafeImage src={p.src} alt={p.caption} className="w-full h-full object-cover" />
                    </div>
                    <input
                      type="text"
                      value={p.caption}
                      maxLength={48}
                      onChange={(e) => {
                        const val = e.target.value;
                        setUploadedPhotos((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, caption: val } : item))
                        );
                      }}
                      className="w-full px-2.5 py-1.5 bg-[#181718] text-[11px] text-[#EDE8E0] focus:outline-none border-t border-[#C8A96A]/20"
                    />
                    {uploadedPhotos.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setUploadedPhotos((prev) => prev.filter((item) => item.id !== p.id))
                        }
                        aria-label="Remove photo"
                        className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#1C1B1C]/90 text-[#EDE8E0] hover:text-red-400 flex items-center justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Step 2: Choose Keepsake Package */}
            <section className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6">
              <span className="text-[11px] uppercase tracking-widest text-[#C8A96A] font-semibold">
                Step 02
              </span>
              <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0] mb-4">
                Select Gift Format
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {FRIEND_GIFT_PACKAGES.map((pkg) => {
                  const active = pkg.id === selectedPkgId;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setSelectedPkgId(pkg.id)}
                      className={`text-left p-4 rounded-xl border transition-all flex flex-col ${
                        active
                          ? "bg-[#2B282B] border-[#C8A96A] ring-1 ring-[#C8A96A]"
                          : "bg-[#1C1B1C] border-[#C8A96A]/20 hover:border-[#C8A96A]/60"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-serif-display text-base font-semibold text-[#EDE8E0]">
                          {pkg.name}
                        </span>
                        <span className="text-sm font-bold text-[#C8A96A] tabular-nums shrink-0">
                          ₹{pkg.price}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#B7AFA4] mt-1">{pkg.subtitle}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {pkg.includes.map((inc) => (
                          <span
                            key={inc}
                            className="text-[10px] px-2 py-0.5 rounded bg-[#242224] text-[#EDE8E0]/85 border border-[#C8A96A]/20"
                          >
                            {inc}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 3: Dedication & Wrapping */}
            <section className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 space-y-4">
              <div>
                <span className="text-[11px] uppercase tracking-widest text-[#C8A96A] font-semibold">
                  Step 03
                </span>
                <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                  Personalize Card &amp; Wrapping
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#C8A96A] mb-1">
                    Friend&apos;s Name
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={friendName}
                    onChange={(e) => setFriendName(e.target.value)}
                    placeholder="e.g. Ananya"
                    className="w-full px-3.5 py-2.5 rounded-md bg-[#1C1B1C] border border-[#C8A96A]/30 text-sm text-[#EDE8E0] focus:outline-none focus:border-[#C8A96A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#C8A96A] mb-1">
                    Your Name (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="e.g. Rohan"
                    className="w-full px-3.5 py-2.5 rounded-md bg-[#1C1B1C] border border-[#C8A96A]/30 text-sm text-[#EDE8E0] focus:outline-none focus:border-[#C8A96A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#C8A96A] mb-1.5">
                  Dedication Note on Keepsake Card
                </label>
                <textarea
                  rows={3}
                  maxLength={220}
                  value={dedication}
                  onChange={(e) => setDedication(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md bg-[#1C1B1C] border border-[#C8A96A]/30 text-sm text-[#EDE8E0] focus:outline-none focus:border-[#C8A96A]"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {FRIEND_QUOTES.map((q, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setDedication(q)}
                      className="text-[11px] px-2.5 py-1 rounded bg-[#1C1B1C] border border-[#C8A96A]/25 text-[#B7AFA4] hover:border-[#C8A96A] hover:text-[#EDE8E0]"
                    >
                      Preset Note {idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#C8A96A] mb-2">
                  Signature Gift Wrapping
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {RIBBON_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setRibbon(opt.id)}
                      className={`px-3.5 py-2 rounded-md border text-xs font-medium inline-flex items-center gap-2 transition-colors ${
                        ribbon === opt.id
                          ? "border-[#C8A96A] bg-[#2B282B] text-[#EDE8E0]"
                          : "border-[#C8A96A]/20 bg-[#1C1B1C] text-[#B7AFA4]"
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-[#C8A96A]"
                        style={{ backgroundColor: opt.swatch }}
                      />
                      <span>{opt.id}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Right Sticky Live Gift Preview & Checkout / Slideshow Actions */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
            <div className="bg-[#242224] rounded-2xl border border-[#C8A96A]/45 p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#C8A96A] font-semibold inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Live Gift Preview
                </span>
                <span className="text-xs font-semibold text-[#EDE8E0] bg-[#1C1B1C] px-2.5 py-1 rounded border border-[#C8A96A]/30">
                  {ribbon}
                </span>
              </div>

              {/* Framed Lead Photo Preview */}
              <div className="relative rounded-xl overflow-hidden border-4 border-[#C8A96A]/70 bg-[#151415] aspect-[4/3]">
                <SafeImage
                  src={uploadedPhotos[0]?.src || IMAGES.campusFriends}
                  alt={friendName || "Friend Memory"}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#151415]/90 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3.5 right-3.5">
                  <div className="text-[10px] uppercase tracking-[0.2em] text-[#C8A96A] font-semibold">
                    MindFulAI Memories Gift Edition
                  </div>
                  <div className="font-serif-display text-lg font-semibold text-[#EDE8E0]">
                    For {friendName || "My Dear Friend"}
                  </div>
                </div>
              </div>

              {/* Dedication Card Mockup */}
              <div className="mt-4 rounded-xl bg-[#1C1B1C] border border-[#C8A96A]/30 p-4">
                <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#C8A96A]">
                  <Heart className="w-3 h-3 fill-[#C8A96A]" />
                  <span>Enclosed Gold-Foil Card</span>
                </div>
                <p className="mt-2 font-serif-display italic text-sm text-[#EDE8E0] leading-relaxed">
                  &ldquo;{dedication || FRIEND_QUOTES[0]}&rdquo;
                </p>
                {senderName.trim() && (
                  <p className="mt-2 text-xs text-[#C8A96A] font-medium text-right">
                    — {senderName.trim()}
                  </p>
                )}
              </div>

              {/* Package Summary & Action Buttons */}
              <div className="mt-5 pt-4 border-t border-[#C8A96A]/20">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-[#EDE8E0]">{selectedPkg.name}</div>
                    <div className="text-[11px] text-[#B7AFA4]">
                      Includes {uploadedPhotos.length} uploaded photo(s) &amp; gold wrapping
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-[#C8A96A] tabular-nums">
                    ₹{selectedPkg.price}
                  </div>
                </div>

                <div className="mt-5 space-y-2.5">
                  <button
                    type="button"
                    onClick={handleAddGiftToBag}
                    className="w-full py-3.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add Friend Gift to Bag — ₹{selectedPkg.price}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleLaunchFriendshipSlideshow}
                    className="w-full py-3 rounded-md bg-[#1C1B1C] border border-[#C8A96A]/55 text-[#EDE8E0] text-xs font-semibold hover:border-[#C8A96A] hover:text-[#C8A96A] transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <Film className="w-4 h-4 text-[#C8A96A]" />
                    <span>Turn These Photos Into a Friendship Slideshow Reel</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

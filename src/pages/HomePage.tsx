import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Camera,
  Check,
  Film,
  Frame,
  Gift,
  Heart,
  MapPin,
  Pause,
  Play,
  Printer,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { CopperOrnament, SafeImage } from "../components/BrandLogo";
import {
  CollectionShowcaseVisual,
  ComboMockupVisual,
  ProductMockupPreview,
  inferMockupKind,
} from "../components/ProductMockups";
import { useApp } from "../context/AppContext";
import {
  ALBUM_PRICING_MATRIX,
  IMAGES,
  RELATIONSHIP_COLLECTIONS,
} from "../data/catalogue";
import { SLIDESHOW_CATEGORIES } from "../data/slideshowCategories";
import { SlideshowCategoryId } from "../types";

interface FilmstripSlide {
  id: SlideshowCategoryId;
  category: string;
  caption: string;
  src: string;
}

const HERO_FILMSTRIP_SLIDES: FilmstripSlide[] = [
  {
    id: "wedding",
    category: "Wedding Cinema",
    caption: "Sacred Vows & Timeless Wedding Portraits",
    src: IMAGES.albumsFrames,
  },
  {
    id: "friends",
    category: "Friendship Forever",
    caption: "Campus Laughs & Lifelong Gang Memories",
    src: IMAGES.campusFriends,
  },
  {
    id: "family",
    category: "Family Heirloom",
    caption: "Warm Multigenerational Family Gatherings",
    src: IMAGES.familyPortrait,
  },
  {
    id: "birthday",
    category: "Birthday Milestones",
    caption: "Golden Candlelight & Joyful Celebrations",
    src: IMAGES.eventBooth,
  },
];

export function HomePage() {
  const { navigateTo, products, combos, addToCart, toggleWishlist, wishlist, campaigns } = useApp();
  const [posterModalOpen, setPosterModalOpen] = useState(false);
  const [filmPlaying, setFilmPlaying] = useState(true);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  useEffect(() => {
    if (!filmPlaying) return;
    const timer = window.setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % HERO_FILMSTRIP_SLIDES.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [filmPlaying]);

  const activeFilmSlide = HERO_FILMSTRIP_SLIDES[activeSlideIdx];
  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);
  const sampleCombos = combos.slice(0, 3);
  const unverifiedClaims = campaigns.filter(
    (c) => c.verificationStatus === "Admin Verification Required"
  );

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0]">
      {/* 1. DARK LUXURY CINEMATIC HERO WITH ANIMATED FILMSTRIP */}
      <section className="relative overflow-hidden bg-[#151415] text-[#EDE8E0] border-b border-[#C8A96A]/25">
        <div className="absolute inset-0 pointer-events-none">
          <SafeImage
            src={activeFilmSlide.src}
            alt="MindFulAI Memories heirloom albums, frames, and portraits"
            className="w-full h-full object-cover opacity-20 transition-opacity duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#151415] via-[#1C1B1C]/92 to-[#1C1B1C]/75" />
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#C8A96A]/10 blur-3xl" />
          <div className="absolute -bottom-24 left-12 w-80 h-80 rounded-full bg-[#C8A96A]/8 blur-3xl" />
        </div>

        <div className="relative max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Hero Copy & Exact 4 CTA Buttons */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs tracking-[0.24em] uppercase text-[#C8A96A] font-semibold mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              <span>MindFulAI Memories · Luxury Studio</span>
            </div>

            <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-[58px] font-semibold tracking-tight leading-[1.08] text-[#EDE8E0]">
              CREATE SMILES.
              <br />
              <span className="text-[#C8A96A]">PRESERVE RELATIONSHIPS.</span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#B7AFA4] leading-relaxed max-w-xl">
              Celebrate your beautiful relationships with personalized photographs, premium albums,
              customized gifts and unforgettable memories.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigateTo("collections")}
                className="px-6 py-3.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-all inline-flex items-center gap-2 whitespace-nowrap shadow-lg shadow-[#C8A96A]/15"
              >
                <span>Explore Collections</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigateTo("editor")}
                className="px-6 py-3.5 rounded-md bg-[#242224] border border-[#C8A96A]/65 text-[#EDE8E0] text-sm font-semibold hover:bg-[#C8A96A] hover:text-[#1C1B1C] transition-colors whitespace-nowrap"
              >
                Customize Your Photo
              </button>
              <button
                type="button"
                onClick={() => navigateTo("shop")}
                className="px-5 py-3.5 rounded-md bg-transparent border border-[#EDE8E0]/35 text-[#EDE8E0] text-sm font-medium hover:border-[#C8A96A] hover:text-[#C8A96A] transition-colors whitespace-nowrap"
              >
                Shop Now
              </button>
              <button
                type="button"
                onClick={() => navigateTo("book-booth")}
                className="px-5 py-3.5 rounded-md bg-transparent border border-[#EDE8E0]/35 text-[#EDE8E0] text-sm font-medium hover:border-[#C8A96A] hover:text-[#C8A96A] transition-colors whitespace-nowrap"
              >
                Book an Event Booth
              </button>
            </div>

            {/* Secondary Discovery Action */}
            <div className="mt-6 flex flex-wrap items-center gap-5 text-xs text-[#B7AFA4]">
              <button
                type="button"
                onClick={() => navigateTo("gift-friend")}
                className="inline-flex items-center gap-1.5 text-[#D9BE87] hover:text-[#EDE8E0] font-medium transition-colors"
              >
                <Gift className="w-3.5 h-3.5 text-[#C8A96A]" />
                <span>Send a Personalized Gift to a Friend</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => navigateTo("slideshow", { slideshowCategory: "wedding" })}
                className="inline-flex items-center gap-1.5 text-[#EDE8E0]/80 hover:text-[#C8A96A] font-medium transition-colors"
              >
                <Film className="w-3.5 h-3.5 text-[#C8A96A]" />
                <span>Create 10-Category Memory Slideshow</span>
              </button>
            </div>
          </div>

          {/* Right: Animated Cinematic 35mm Filmstrip Reel */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#242224] border border-[#C8A96A]/45 p-3 shadow-2xl animate-[goldPulseGlow_5s_ease-in-out_infinite]">
              {/* Top 35mm Sprocket Perforation Bar */}
              <div className="flex items-center justify-between px-2 py-1.5 bg-[#151415] rounded-t-lg border-b border-[#C8A96A]/25">
                <div className="flex items-center gap-2">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <span
                      key={i}
                      className="w-2.5 h-1.5 rounded-[2px] bg-[#C8A96A]/45"
                    />
                  ))}
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C8A96A]">
                  Reel 0{activeSlideIdx + 1} / 0{HERO_FILMSTRIP_SLIDES.length}
                </span>
              </div>

              {/* Active Cinema Stage */}
              <div className="relative aspect-[16/10] overflow-hidden bg-[#111011] my-2 rounded-lg border border-[#C8A96A]/25">
                {HERO_FILMSTRIP_SLIDES.map((slide, idx) => (
                  <div
                    key={slide.id}
                    className={`absolute inset-0 transition-all duration-700 ${
                      idx === activeSlideIdx
                        ? "opacity-100 scale-100"
                        : "opacity-0 scale-105 pointer-events-none"
                    }`}
                  >
                    <SafeImage
                      src={slide.src}
                      alt={slide.caption}
                      className={`w-full h-full object-cover ${
                        filmPlaying && idx === activeSlideIdx
                          ? "animate-[filmstripKenBurns_6s_ease-in-out_infinite_alternate]"
                          : ""
                      }`}
                    />
                  </div>
                ))}
                <div className="absolute inset-0 bg-gradient-to-t from-[#151415]/90 via-transparent to-[#151415]/25" />

                {/* Play / Pause Button */}
                <button
                  type="button"
                  onClick={() => setFilmPlaying((v) => !v)}
                  aria-label={filmPlaying ? "Pause filmstrip animation" : "Play filmstrip animation"}
                  className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-[#1C1B1C]/85 border border-[#C8A96A]/70 text-[#EDE8E0] hover:bg-[#C8A96A] hover:text-[#1C1B1C] transition-colors inline-flex items-center gap-1.5 text-[11px] font-semibold backdrop-blur-sm"
                >
                  {filmPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  <span>{filmPlaying ? "Pause Reel" : "Play Reel"}</span>
                </button>

                {/* Caption Overlay */}
                <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-[#C8A96A] font-semibold">
                      {activeFilmSlide.category}
                    </div>
                    <div className="font-serif-display text-base sm:text-lg font-semibold text-[#EDE8E0]">
                      {activeFilmSlide.caption}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTo("slideshow", { slideshowCategory: activeFilmSlide.id })}
                    className="px-3 py-1.5 rounded bg-[#C8A96A] text-[#1C1B1C] text-[11px] font-semibold hover:bg-[#D9BE87] transition-colors shrink-0"
                  >
                    Make Film
                  </button>
                </div>
              </div>

              {/* 4-Frame Mini Filmstrip Strip Selector (Wedding, Friendship, Family, Birthday) */}
              <div className="grid grid-cols-4 gap-2 pt-1">
                {HERO_FILMSTRIP_SLIDES.map((slide, idx) => {
                  const selected = idx === activeSlideIdx;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => {
                        setActiveSlideIdx(idx);
                        setFilmPlaying(false);
                      }}
                      className={`group rounded-md overflow-hidden border transition-all text-left ${
                        selected
                          ? "border-[#C8A96A] ring-1 ring-[#C8A96A]"
                          : "border-[#C8A96A]/20 opacity-75 hover:opacity-100"
                      }`}
                    >
                      <div className="aspect-[16/10] overflow-hidden bg-[#151415]">
                        <SafeImage
                          src={slide.src}
                          alt={slide.category}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="px-1.5 py-1 bg-[#181718] text-[9px] font-semibold truncate text-[#EDE8E0]">
                        {slide.category.split(" ")[0]}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Bottom 35mm Sprocket Perforation Bar */}
              <div className="flex items-center justify-between px-2 py-1.5 mt-2 bg-[#151415] rounded-b-lg border-t border-[#C8A96A]/25">
                <div className="flex items-center gap-2">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <span
                      key={i}
                      className="w-2.5 h-1.5 rounded-[2px] bg-[#C8A96A]/45"
                    />
                  ))}
                </div>
                <span className="text-[10px] tracking-[0.18em] uppercase text-[#B7AFA4]">
                  MindFulAI Cinema
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FOUR PILLARS STRIP */}
      <section className="bg-[#242224] text-[#EDE8E0] border-b border-[#C8A96A]/25">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-7 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Heart, title: "Create Smiles", note: "Thoughtful gifts crafted from shared joy" },
            { icon: Camera, title: "Preserve Memories", note: "Archival prints & heirloom album binding" },
            { icon: Gift, title: "Strengthen Relationships", note: "Curated combos for family, friends & mentors" },
            { icon: Users, title: "Build Campus Connections", note: "Campus Memory Week & department legacies" },
          ].map((pillar) => (
            <div key={pillar.title} className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-md bg-[#1C1B1C] border border-[#C8A96A]/50 flex items-center justify-center shrink-0">
                <pillar.icon className="w-5 h-5 text-[#C8A96A]" strokeWidth={1.6} />
              </div>
              <div>
                <h2 className="font-serif-display text-sm sm:text-base font-semibold text-[#C8A96A]">
                  {pillar.title}
                </h2>
                <p className="text-xs text-[#B7AFA4] mt-0.5 leading-relaxed">{pillar.note}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. CAMPUS MEMORY WEEK 2026 SPOTLIGHT + GIFT TO A FRIEND */}
      <section className="py-16 lg:py-20 bg-[#1C1B1C]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#242224] rounded-xl border border-[#C8A96A]/30 shadow-xl overflow-hidden">
            <div className="lg:col-span-6 relative min-h-[300px]">
              <SafeImage
                src={IMAGES.campusFriends}
                alt="College friends celebrating Campus Memory Week 2026 with Polaroids"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4 bg-[#1C1B1C]/92 text-[#EDE8E0] px-4 py-2.5 rounded-md border border-[#C8A96A]/55">
                <div className="text-[11px] uppercase tracking-[0.18em] text-[#C8A96A]">
                  Exclusive Campus Campaign 2026
                </div>
                <div className="font-serif-display text-sm font-medium">
                  Make Your Loved Ones Feel Special
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 p-8 sm:p-10 lg:p-12 flex flex-col justify-center">
              <span className="text-xs tracking-[0.2em] uppercase text-[#C8A96A] font-semibold">
                Campus Memory Week 2026
              </span>
              <h2 className="mt-2 font-serif-display text-3xl sm:text-4xl font-semibold text-[#EDE8E0]">
                A Week to Celebrate Relationships Through Memories
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#B7AFA4] leading-relaxed">
                From hostel corridors and graduation lawns to faculty appreciation and family
                portraits — turn your phone gallery into tangible frames, calendars, Polaroids, and
                Signature albums right on campus.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 text-xs sm:text-sm text-[#EDE8E0]">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#C8A96A]" />
                  <span>Polaroid Packs from ₹99</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#C8A96A]" />
                  <span>12×8 Walnut Frames ₹399</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#C8A96A]" />
                  <span>Wall Calendars from ₹349</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#C8A96A]" />
                  <span>MBA Dept Collaboration</span>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigateTo("campus-campaign")}
                  className="px-6 py-3 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors inline-flex items-center gap-2"
                >
                  <span>Explore Campus Campaign</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPosterModalOpen(true)}
                  className="px-5 py-3 rounded-md border border-[#C8A96A]/60 text-[#EDE8E0] text-sm font-medium hover:border-[#C8A96A] hover:text-[#C8A96A] transition-colors"
                >
                  View Campaign Poster
                </button>
              </div>
            </div>
          </div>

          {/* Gift to a Friend Callout Banner */}
          <div className="rounded-xl bg-gradient-to-r from-[#242224] via-[#2B282B] to-[#242224] border border-[#C8A96A]/40 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#C8A96A]/15 border border-[#C8A96A]/50 flex items-center justify-center shrink-0">
                <Gift className="w-6 h-6 text-[#C8A96A]" />
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-[0.2em] text-[#C8A96A] font-semibold">
                  Upload &amp; Surprise Studio
                </div>
                <h3 className="font-serif-display text-2xl font-semibold text-[#EDE8E0] mt-0.5">
                  Gift a Memory Keepsake to a Friend
                </h3>
                <p className="text-xs sm:text-sm text-[#B7AFA4] mt-1 max-w-xl">
                  Upload friend photos directly, write a custom dedication card, wrap it in Campaign Gold
                  ribbon, or turn those same uploads into a Friendship Slideshow movie.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigateTo("gift-friend")}
              className="px-6 py-3 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs sm:text-sm font-semibold hover:bg-[#D9BE87] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>Create Friend Gift</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 4. PREMIUM MEMORY PRODUCTS (COMPACT LUXURY CARDS) */}
      <section className="py-16 bg-[#242224] border-y border-[#C8A96A]/20">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <CopperOrnament label="Curated Studio Store" />
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#EDE8E0]">
              Premium Memory Products
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#B7AFA4]">
              Handcrafted albums, archival walnut frames, wall calendars, and instant Polaroids with
              transparent catalogue pricing.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => {
              const wished = wishlist.includes(product.id);
              return (
                <article
                  key={product.id}
                  className="group bg-[#1C1B1C] rounded-xl border border-[#C8A96A]/25 hover:border-[#C8A96A]/65 shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden"
                >
                  <div
                    onClick={() => navigateTo("product-detail", { productId: product.id })}
                    className="relative h-48 overflow-hidden cursor-pointer bg-[#151415]"
                  >
                    <ProductMockupPreview
                      kind={inferMockupKind(product.name, product.category, product.visualType)}
                      photoSrc={product.image}
                      title={product.name}
                      variationLabel={product.variations[0]}
                      compact
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(product.id);
                      }}
                      aria-label={`Save ${product.name} to wishlist`}
                      className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-[#1C1B1C]/90 border border-[#C8A96A]/45 text-[#EDE8E0] flex items-center justify-center hover:bg-[#C8A96A] hover:text-[#1C1B1C] transition-colors"
                    >
                      <Heart className={`w-4 h-4 ${wished ? "fill-[#C8A96A] text-[#C8A96A]" : ""}`} />
                    </button>
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="text-[11px] uppercase tracking-[0.16em] text-[#C8A96A] font-semibold">
                      {product.category}
                    </div>
                    <h3
                      onClick={() => navigateTo("product-detail", { productId: product.id })}
                      className="mt-1 font-serif-display text-lg font-semibold text-[#EDE8E0] cursor-pointer hover:text-[#C8A96A]"
                    >
                      {product.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#B7AFA4] line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>

                    <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-[#C8A96A]/20">
                      <div>
                        {product.price !== null ? (
                          <span className="text-base font-semibold text-[#C8A96A] tabular-nums">
                            ₹{product.price.toLocaleString("en-IN")}
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-[#C8A96A]">
                            Price on Request
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => navigateTo("product-detail", { productId: product.id })}
                          className="px-3 py-1.5 rounded-md border border-[#C8A96A]/35 text-xs font-medium text-[#EDE8E0] hover:border-[#C8A96A] hover:text-[#C8A96A] transition-colors"
                        >
                          Details
                        </button>
                        {product.price !== null ? (
                          <button
                            type="button"
                            onClick={() =>
                              addToCart({
                                itemId: product.id,
                                name: product.name,
                                category: product.category,
                                unitPrice: product.price!,
                                quantity: 1,
                                selectedSize: product.sizes[0],
                                selectedVariation: product.variations[0],
                                image: product.image,
                              })
                            }
                            className="px-3.5 py-1.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
                          >
                            Add to Bag
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => navigateTo("memory-box")}
                            className="px-3.5 py-1.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
                          >
                            Customize
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-10 text-center flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => navigateTo("shop")}
              className="px-7 py-3.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors"
            >
              Browse Full Store
            </button>
            <button
              type="button"
              onClick={() => navigateTo("pricing")}
              className="px-7 py-3.5 rounded-md border border-[#C8A96A]/65 text-[#EDE8E0] text-sm font-medium hover:bg-[#1C1B1C] transition-colors"
            >
              View Complete Pricing Catalogue
            </button>
          </div>
        </div>
      </section>

      {/* 5. RELATIONSHIP COLLECTIONS (COMPACT CARDS) */}
      <section className="py-16 lg:py-20 bg-[#1C1B1C]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs tracking-[0.2em] uppercase text-[#C8A96A] font-semibold">
                Curated For Every Bond
              </span>
              <h2 className="mt-1.5 font-serif-display text-3xl sm:text-4xl font-semibold text-[#EDE8E0]">
                Relationship Collections
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigateTo("collections")}
              className="text-sm font-medium text-[#C8A96A] hover:text-[#D9BE87] inline-flex items-center gap-1.5 self-start md:self-auto"
            >
              <span>Explore All {RELATIONSHIP_COLLECTIONS.length} Collections</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {RELATIONSHIP_COLLECTIONS.map((col) => (
              <button
                key={col.slug}
                type="button"
                onClick={() => navigateTo("collections", { collectionSlug: col.slug })}
                className="group text-left bg-[#242224] rounded-xl border border-[#C8A96A]/25 hover:border-[#C8A96A] overflow-hidden shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col"
              >
                <div className="h-44 w-full overflow-hidden bg-[#151415]">
                  <CollectionShowcaseVisual
                    photoSrc={col.image}
                    title={col.title}
                    groupCount={col.groupCount}
                    compact
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-serif-display text-base font-semibold text-[#EDE8E0] group-hover:text-[#C8A96A] transition-colors">
                    {col.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#B7AFA4] line-clamp-2">{col.subtitle}</p>
                  <span className="mt-auto pt-3 text-[11px] font-semibold text-[#C8A96A] inline-flex items-center gap-1">
                    View Combos <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PREMIUM ALBUM COLLECTIONS MATRIX PREVIEW */}
      <section className="py-16 bg-[#151415] text-[#EDE8E0] border-y border-[#C8A96A]/25">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <span className="text-xs tracking-[0.2em] uppercase text-[#C8A96A] font-semibold">
              Signature Craftsmanship
            </span>
            <h2 className="mt-2 font-serif-display text-3xl sm:text-4xl font-semibold text-[#EDE8E0]">
              Premium Album Collections
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#B7AFA4] leading-relaxed">
              Turn your favourite moments into timeless heirloom books. Choose from A4 Hardcover,
              A3 Premium panoramic spreads, or our Signature Pad-with-Bag presentation albums.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigateTo("album-designer")}
                className="px-6 py-3 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors"
              >
                Design Your Album
              </button>
              <button
                type="button"
                onClick={() => navigateTo("albums")}
                className="px-6 py-3 rounded-md border border-[#C8A96A]/65 text-[#EDE8E0] text-sm font-medium hover:bg-[#242224] transition-colors"
              >
                Compare Album Sizes
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#242224] text-[#EDE8E0] rounded-xl p-6 sm:p-8 shadow-2xl border border-[#C8A96A]/35">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                Official Album Pricing Matrix
              </h3>
              <span className="text-xs text-[#C8A96A] font-semibold">Catalogue Verified</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="bg-[#1C1B1C] text-[#C8A96A] border-b border-[#C8A96A]/30">
                    <th className="py-3 px-4 rounded-tl-md font-semibold">Photo Count</th>
                    <th className="py-3 px-4 font-semibold">A4</th>
                    <th className="py-3 px-4 font-semibold">A3 Premium</th>
                    <th className="py-3 px-4 rounded-tr-md font-semibold">Signature</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C8A96A]/15 tabular-nums">
                  {ALBUM_PRICING_MATRIX.map((row) => (
                    <tr key={row.id} className="hover:bg-[#2B282B]">
                      <td className="py-3.5 px-4 font-semibold text-[#EDE8E0]">
                        {row.photoCount} Photos
                      </td>
                      <td className="py-3.5 px-4 font-medium text-[#B7AFA4]">
                        ₹{row.a4Price.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-[#EDE8E0]">
                        ₹{row.a3PremiumPrice.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#C8A96A]">
                        ₹{row.signaturePrice.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-xs text-[#B7AFA4]">
              Add-ons available: 6-Page Calendar (₹649) · Mixing Sheets · Suitcase-Type Album Case.
            </p>
          </div>
        </div>
      </section>

      {/* 7. ONLINE PHOTO STUDIO + EVENT BOOTHS + STALLS */}
      <section className="py-16 lg:py-20 bg-[#1C1B1C]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-7">
          <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 overflow-hidden shadow-lg flex flex-col">
            <div className="h-48 overflow-hidden">
              <SafeImage
                src={IMAGES.albumsFrames}
                alt="Online Photo Customization Studio"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex items-center gap-2 text-xs text-[#C8A96A] font-semibold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Interactive Studio</span>
              </div>
              <h3 className="mt-2 font-serif-display text-2xl font-semibold text-[#EDE8E0]">
                Online Photo Studio
              </h3>
              <p className="mt-2 text-sm text-[#B7AFA4] leading-relaxed">
                Crop, apply Vintage or Polaroid filters, add wedding/birthday frames, stamps, and text before printing.
              </p>
              <button
                type="button"
                onClick={() => navigateTo("editor")}
                className="mt-auto pt-5 text-sm font-semibold text-[#C8A96A] hover:text-[#D9BE87] inline-flex items-center gap-1.5"
              >
                Open Photo Editor <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 overflow-hidden shadow-lg flex flex-col">
            <div className="h-48 overflow-hidden">
              <SafeImage
                src={IMAGES.eventBooth}
                alt="Instant Event Photo Booths"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex items-center gap-2 text-xs text-[#C8A96A] font-semibold uppercase tracking-wider">
                <Calendar className="w-3.5 h-3.5" />
                <span>Events &amp; QR Galleries</span>
              </div>
              <h3 className="mt-2 font-serif-display text-2xl font-semibold text-[#EDE8E0]">
                Event Photo Booths
              </h3>
              <p className="mt-2 text-sm text-[#B7AFA4] leading-relaxed">
                Book instant photography pavilions for college culturals, weddings, symposiums, and
                galas with private QR event photo galleries.
              </p>
              <button
                type="button"
                onClick={() => navigateTo("book-booth")}
                className="mt-auto pt-5 text-sm font-semibold text-[#C8A96A] hover:text-[#D9BE87] inline-flex items-center gap-1.5"
              >
                Book an Event Booth <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 overflow-hidden shadow-lg flex flex-col">
            <div className="h-48 overflow-hidden">
              <SafeImage
                src={IMAGES.memoryBox}
                alt="Surprise Memory Box & Physical Stalls"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex items-center gap-2 text-xs text-[#C8A96A] font-semibold uppercase tracking-wider">
                <MapPin className="w-3.5 h-3.5" />
                <span>Gifts &amp; Physical Stalls</span>
              </div>
              <h3 className="mt-2 font-serif-display text-2xl font-semibold text-[#EDE8E0]">
                Memory Box &amp; Stalls
              </h3>
              <p className="mt-2 text-sm text-[#B7AFA4] leading-relaxed">
                Craft a personalized Surprise Memory Box or locate our campus &amp; studio booths for
                instant pickup using your mobile number and pickup code.
              </p>
              <div className="mt-auto pt-5 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigateTo("memory-box")}
                  className="text-sm font-semibold text-[#C8A96A] hover:text-[#D9BE87] inline-flex items-center gap-1"
                >
                  Memory Box <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo("stalls")}
                  className="text-sm font-semibold text-[#EDE8E0] hover:text-[#C8A96A] inline-flex items-center gap-1"
                >
                  Find Stalls <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7B. UNIVERSAL CATEGORY-WISE PHOTO SLIDESHOW STUDIO SPOTLIGHT */}
      <section className="py-16 bg-[#151415] text-[#EDE8E0] border-y border-[#C8A96A]/30">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-9">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#C8A96A] font-semibold">
                <Film className="w-4 h-4" />
                <span>Universal Slideshow Cinema Suite</span>
              </div>
              <h2 className="mt-2 font-serif-display text-3xl sm:text-4xl font-semibold text-[#EDE8E0]">
                Category-Wise Photo Slideshow Creator
              </h2>
              <p className="mt-3 text-sm text-[#B7AFA4] leading-relaxed">
                Turn uploaded memories into bespoke cinema reels with automatic category templates,
                background soundtracks, stickers, emotional quotes, custom names &amp; dates, and
                direct video export.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo("slideshow", { slideshowCategory: "wedding" })}
              className="px-6 py-3 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs sm:text-sm font-semibold hover:bg-[#D9BE87] transition-colors inline-flex items-center gap-2 self-start lg:self-auto"
            >
              <span>Launch Slideshow Studio</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {SLIDESHOW_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigateTo("slideshow", { slideshowCategory: cat.id })}
                className="group text-left p-4 rounded-xl bg-[#242224] border border-[#C8A96A]/25 hover:border-[#C8A96A] transition-all flex flex-col"
              >
                <div className="text-[10px] uppercase tracking-widest text-[#C8A96A] font-semibold">
                  {cat.templates.length} Templates
                </div>
                <div className="mt-1 font-serif-display text-base font-semibold text-[#EDE8E0] group-hover:text-[#C8A96A] transition-colors">
                  {cat.name}
                </div>
                <div className="mt-1 text-[11px] text-[#B7AFA4] line-clamp-2">
                  {cat.tagline}
                </div>
                <span className="mt-auto pt-3 text-[11px] font-semibold text-[#C8A96A] inline-flex items-center gap-1">
                  Create Reel <ArrowRight className="w-3 h-3" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 8. COMPLETE MEMORY EXPERIENCE — HOW IT WORKS */}
      <section className="py-16 bg-[#242224] border-b border-[#C8A96A]/20">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <CopperOrnament label="Studio Workflow" />
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#EDE8E0]">
              Complete Memory Experience — Right on Campus &amp; Online
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {[
              { step: "01", title: "Consultation", desc: "Relationship-based gift & album recommendation", icon: Users },
              { step: "02", title: "Order", desc: "Choose your collection or custom product", icon: BookOpen },
              { step: "03", title: "Edit & Design", desc: "Professional retouching & album layout", icon: Frame },
              { step: "04", title: "Production", desc: "High-quality archival printing with care", icon: Printer },
              { step: "05", title: "Delivery & Pickup", desc: "Home delivery, studio pickup, or stall collection", icon: ShieldCheck },
            ].map((s) => (
              <div
                key={s.step}
                className="bg-[#1C1B1C] rounded-xl p-6 border border-[#C8A96A]/25 shadow-sm"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="font-serif-display text-2xl font-bold text-[#C8A96A] tabular-nums">
                    {s.step}
                  </span>
                  <s.icon className="w-5 h-5 text-[#EDE8E0]/80" strokeWidth={1.6} />
                </div>
                <h3 className="font-serif-display text-lg font-semibold text-[#EDE8E0]">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-xs text-[#B7AFA4] leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. BENEFITS & BEST COMBO HIGHLIGHTS */}
      <section className="py-16 lg:py-20 bg-[#1C1B1C]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs tracking-[0.2em] uppercase text-[#C8A96A] font-semibold">
              Benefits For Everyone
            </span>
            <h2 className="mt-1.5 font-serif-display text-3xl sm:text-4xl font-semibold text-[#EDE8E0]">
              Designed for Students, Faculty &amp; Institutions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            <div className="bg-[#242224] rounded-xl p-7 border border-[#C8A96A]/25">
              <h3 className="font-serif-display text-xl font-semibold text-[#C8A96A] mb-4">
                For Students
              </h3>
              <ul className="space-y-2.5 text-sm text-[#EDE8E0]/90">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#C8A96A] shrink-0 mt-0.5" />
                  <span>Celebrate friendships, family, and campus bonds</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#C8A96A] shrink-0 mt-0.5" />
                  <span>Create meaningful personalized gifts from ₹99</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#C8A96A] shrink-0 mt-0.5" />
                  <span>Preserve hostel, cultural, and convocation memories</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#C8A96A] shrink-0 mt-0.5" />
                  <span>Build real-world marketing &amp; event leadership via MBA collaboration</span>
                </li>
              </ul>
            </div>

            <div className="bg-[#242224] rounded-xl p-7 border border-[#C8A96A]/25">
              <h3 className="font-serif-display text-xl font-semibold text-[#C8A96A] mb-4">
                For Faculty &amp; Staff
              </h3>
              <ul className="space-y-2.5 text-sm text-[#EDE8E0]/90">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#C8A96A] shrink-0 mt-0.5" />
                  <span>Preserve personal, family, and mentorship milestones</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#C8A96A] shrink-0 mt-0.5" />
                  <span>Signature travel, retirement, and achievement albums</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#C8A96A] shrink-0 mt-0.5" />
                  <span>Teacher appreciation combos curated with care</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#C8A96A] shrink-0 mt-0.5" />
                  <span>On-campus studio convenience &amp; priority collection</span>
                </li>
              </ul>
            </div>

            <div className="bg-[#242224] rounded-xl p-7 border border-[#C8A96A]/25">
              <h3 className="font-serif-display text-xl font-semibold text-[#C8A96A] mb-4">
                For Institutions
              </h3>
              <ul className="space-y-2.5 text-sm text-[#EDE8E0]/90">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#C8A96A] shrink-0 mt-0.5" />
                  <span>Stronger campus engagement &amp; student pride</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#C8A96A] shrink-0 mt-0.5" />
                  <span>Experiential MBA &amp; entrepreneurship learning labs</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#C8A96A] shrink-0 mt-0.5" />
                  <span>Department chronicles &amp; alumni legacy keepsakes</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#C8A96A] shrink-0 mt-0.5" />
                  <span>Private QR photo galleries for convocations &amp; fests</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Highlighted Popular Combos */}
          <div className="mt-14 bg-[#242224] rounded-xl p-8 sm:p-10 border border-[#C8A96A]/35">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <span className="text-xs uppercase tracking-[0.2em] text-[#C8A96A]">
                  Popular Relationship Packages
                </span>
                <h3 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#EDE8E0] mt-1">
                  Thoughtful Combos Ready to Personalize
                </h3>
              </div>
              <button
                type="button"
                onClick={() => navigateTo("collections")}
                className="px-5 py-2.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors self-start sm:self-auto"
              >
                View All Combos
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {sampleCombos.map((combo) => (
                <div
                  key={combo.id}
                  className="bg-[#1C1B1C] border border-[#C8A96A]/30 rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="h-44 overflow-hidden">
                    <ComboMockupVisual
                      photoSrc={combo.image}
                      comboName={combo.name}
                      items={combo.items}
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="text-[11px] uppercase tracking-wider text-[#C8A96A]">
                      {combo.collectionName}
                    </div>
                    <h4 className="font-serif-display text-lg font-semibold text-[#EDE8E0] mt-1">
                      {combo.name}
                    </h4>
                    <ul className="mt-3 space-y-1 text-xs text-[#B7AFA4]">
                      {combo.items.map((it) => (
                        <li key={it}>· {it}</li>
                      ))}
                    </ul>
                    <div className="mt-auto pt-4 flex items-center justify-between">
                      <span className="text-lg font-semibold text-[#C8A96A] tabular-nums">
                        {combo.price !== null ? `₹${combo.price.toLocaleString("en-IN")}` : "Price on Request"}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigateTo("collections", { collectionSlug: combo.collectionSlug })}
                        className="text-xs font-medium text-[#EDE8E0] underline underline-offset-4 hover:text-[#C8A96A]"
                      >
                        Customize
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Transparent Campaign Governance */}
          {unverifiedClaims.length > 0 && (
            <div className="mt-8 rounded-lg border border-[#C8A96A]/25 bg-[#242224] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#B7AFA4]">
              <div>
                <span className="font-semibold text-[#EDE8E0]">
                  Campaign Content Governance:
                </span>{" "}
                Promotional poster claims (such as 15 Years of Legacy, 2026 Printing Excellence
                Award, and 24–72 Hr Delivery badges) are marked{" "}
                <span className="font-semibold text-[#C8A96A]">Admin Verification Required</span>{" "}
                until confirmed by leadership in the Admin / CEO Console.
              </div>
              <button
                type="button"
                onClick={() => navigateTo("admin-login")}
                className="text-xs font-semibold text-[#C8A96A] underline whitespace-nowrap"
              >
                Verify in Console
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Poster Preview Lightbox */}
      {posterModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#151415]/92 flex items-center justify-center p-4">
          <div className="bg-[#242224] rounded-xl max-w-2xl w-full overflow-hidden shadow-2xl border border-[#C8A96A]">
            <div className="flex items-center justify-between px-5 py-3.5 bg-[#1C1B1C] text-[#EDE8E0] border-b border-[#C8A96A]/30">
              <span className="font-serif-display text-base font-semibold text-[#C8A96A]">
                Campus Memory Week 2026 — Official Campaign Poster
              </span>
              <button
                type="button"
                onClick={() => setPosterModalOpen(false)}
                className="text-xs px-3 py-1 rounded border border-[#C8A96A]/60 hover:bg-[#C8A96A] hover:text-[#1C1B1C]"
              >
                Close
              </button>
            </div>
            <div className="max-h-[80vh] overflow-y-auto bg-[#1C1B1C] p-3">
              <SafeImage
                src={IMAGES.campaignPoster}
                alt="MindFulAI Memories Campus Memory Week 2026 Official Poster"
                className="w-full h-auto rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

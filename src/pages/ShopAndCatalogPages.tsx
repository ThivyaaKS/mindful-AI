import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Film,
  Gift,
  Heart,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Upload,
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
  ALBUM_ADDONS,
  ALBUM_PRICING_MATRIX,
  IMAGES,
  RELATIONSHIP_COLLECTIONS,
} from "../data/catalogue";
import { mapCollectionSlugToSlideshowCategory } from "../data/slideshowCategories";
import { ComboPackage, ProductItem } from "../types";

export function ShopPage() {
  const {
    products,
    navigateTo,
    addToCart,
    toggleWishlist,
    wishlist,
    searchQuery,
    setSearchQuery,
  } = useApp();

  const categories = [
    "All",
    "Wall Calendars",
    "Photo Frames",
    "Photo Books & Albums",
    "Instant Photography",
    "Personalized Gifts",
  ];
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState<"featured" | "price_asc" | "price_desc">("featured");

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((p) => p.active)
      .filter((p) => selectedCategory === "All" || p.category === selectedCategory)
      .filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        if (sortBy === "price_asc") return (a.price ?? 999999) - (b.price ?? 999999);
        if (sortBy === "price_desc") return (b.price ?? -1) - (a.price ?? -1);
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });
  }, [products, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-12">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <CopperOrnament label="MindFulAI Memories Store" />
          <h1 className="font-serif-display text-3xl sm:text-5xl font-semibold text-[#EDE8E0] mt-2">
            Personalized Memory Products
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#B7AFA4]">
            Archival frames, satin wall calendars, hardcover albums, Polaroid packs, photo strips,
            keychains, magnets, and handcrafted keepsake boxes.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="mt-10 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-4 sm:p-5 shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? "bg-[#C8A96A] text-[#1C1B1C] font-semibold"
                    : "bg-[#2B282B] text-[#EDE8E0] border border-[#C8A96A]/20 hover:border-[#C8A96A]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#C8A96A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-9 pr-3 py-2 rounded-md border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] placeholder:text-[#B7AFA4]/60 text-xs focus:outline-none focus:border-[#C8A96A]"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort products"
              className="px-3 py-2 rounded-md border border-[#C8A96A]/30 bg-[#1C1B1C] text-xs text-[#EDE8E0] font-medium focus:outline-none focus:border-[#C8A96A]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="mt-12 bg-[#242224] rounded-xl p-12 text-center border border-[#C8A96A]/25">
            <p className="font-serif-display text-xl text-[#EDE8E0]">
              No products matched your filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="mt-4 px-5 py-2.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((product) => {
              const wished = wishlist.includes(product.id);
              return (
                <article
                  key={product.id}
                  className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 hover:border-[#C8A96A]/60 shadow-lg hover:shadow-[0_12px_36px_rgba(200,169,106,0.12)] transition-all flex flex-col overflow-hidden group"
                >
                  <div
                    onClick={() => navigateTo("product-detail", { productId: product.id })}
                    className="relative h-48 cursor-pointer overflow-hidden bg-[#151415]"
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
                      className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-[#1C1B1C]/90 border border-[#C8A96A]/40 text-[#EDE8E0] flex items-center justify-center shadow-sm hover:bg-[#C8A96A] hover:text-[#1C1B1C] transition-colors"
                      aria-label="Toggle wishlist"
                    >
                      <Heart className={`w-4 h-4 ${wished ? "fill-[#C8A96A] text-[#C8A96A]" : ""}`} />
                    </button>
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#C8A96A] font-semibold uppercase tracking-wider">
                      <span>{product.category}</span>
                      <span className="text-[#B7AFA4] font-normal normal-case tabular-nums">
                        ★ {product.rating} ({product.reviewCount})
                      </span>
                    </div>

                    <h2
                      onClick={() => navigateTo("product-detail", { productId: product.id })}
                      className="mt-1.5 font-serif-display text-lg font-semibold text-[#EDE8E0] cursor-pointer group-hover:text-[#D9BE87] transition-colors"
                    >
                      {product.name}
                    </h2>
                    <p className="mt-1.5 text-xs text-[#B7AFA4] leading-relaxed line-clamp-2">
                      {product.description}
                    </p>

                    {product.adminVerificationRequired && (
                      <div className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#D9BE87]">
                        <AlertCircle className="w-3.5 h-3.5 text-[#C8A96A]" />
                        <span>Custom / Admin Verification Item</span>
                      </div>
                    )}

                    <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-[#C8A96A]/15">
                      <div>
                        {product.price !== null ? (
                          <span className="text-lg font-semibold text-[#C8A96A] tabular-nums">
                            ₹{product.price.toLocaleString("en-IN")}
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-[#D9BE87]">
                            Price on Request
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => navigateTo("product-detail", { productId: product.id })}
                          className="px-3 py-1.5 rounded-md border border-[#C8A96A]/45 text-xs font-medium text-[#EDE8E0] hover:border-[#C8A96A] hover:bg-[#2B282B] transition-colors"
                        >
                          Customize
                        </button>
                        {product.price !== null && (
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
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function ProductDetailPage() {
  const {
    products,
    selectedProductId,
    navigateTo,
    addToCart,
    toggleWishlist,
    wishlist,
    pushToast,
  } = useApp();

  const product: ProductItem =
    products.find((p) => p.id === selectedProductId) || products[0];

  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || "Standard");
  const [selectedVariation, setSelectedVariation] = useState(product.variations[0] || "Classic");
  const [qty, setQty] = useState(1);
  const [customNotes, setCustomNotes] = useState("");
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [uploadedNames, setUploadedNames] = useState<string[]>([]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const valid = files.filter((f) => f.size <= 10 * 1024 * 1024);
    if (valid.length < files.length) {
      pushToast("error", "Files larger than 10MB were skipped.");
    }
    setUploadedNames(valid.map((f) => f.name));
    if (valid[0]) {
      const reader = new FileReader();
      reader.onload = () => setUploadedPreview(reader.result as string);
      reader.readAsDataURL(valid[0]);
      pushToast("success", "Live preview updated with your uploaded photograph.");
    }
  };

  const related = products.filter((p) => p.id !== product.id).slice(0, 3);
  const wished = wishlist.includes(product.id);
  const mockupKind = inferMockupKind(product.name, product.category, product.visualType);

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigateTo("shop")}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#C8A96A] hover:text-[#D9BE87] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Store</span>
        </button>

        <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/30 shadow-xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Interactive Mockup Preview */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#151415] border border-[#C8A96A]/25">
              <ProductMockupPreview
                kind={mockupKind}
                photoSrc={uploadedPreview || product.image}
                title={product.name}
                variationLabel={selectedVariation}
                isCustomerUpload={Boolean(uploadedPreview)}
              />
            </div>
            <div className="text-xs text-[#B7AFA4] flex flex-wrap items-center justify-between gap-2">
              <span>Source: {product.catalogueSource}</span>
              <div className="flex items-center gap-3">
                {uploadedPreview && (
                  <button
                    type="button"
                    onClick={() => {
                      setUploadedPreview(null);
                      setUploadedNames([]);
                    }}
                    className="text-[#C8A96A] font-medium hover:underline"
                  >
                    Reset Photo
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigateTo("editor")}
                  className="text-[#EDE8E0] font-semibold underline hover:text-[#C8A96A]"
                >
                  Open in Full Photo Editor
                </button>
              </div>
            </div>
          </div>

          {/* Right: Purchase & Customization Module */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs uppercase tracking-[0.2em] text-[#C8A96A] font-semibold">
                {product.category}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-[#EDE8E0] tabular-nums">
                <Star className="w-3.5 h-3.5 fill-[#C8A96A] text-[#C8A96A]" />
                {product.rating} · {product.reviewCount} reviews
              </span>
            </div>

            <h1 className="mt-2 font-serif-display text-3xl sm:text-4xl font-semibold text-[#EDE8E0]">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              {product.price !== null ? (
                <span className="text-2xl font-semibold text-[#C8A96A] tabular-nums">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>
              ) : (
                <span className="text-lg font-semibold text-[#D9BE87]">
                  Price on Request · Custom Quote
                </span>
              )}
              {product.adminVerificationRequired && (
                <span className="text-xs text-[#D9BE87] bg-[#2B282B] border border-[#C8A96A]/35 px-2.5 py-1 rounded">
                  Admin Verification Required
                </span>
              )}
            </div>

            <p className="mt-4 text-sm text-[#B7AFA4] leading-relaxed">{product.description}</p>

            {/* Size & Variations */}
            <div className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#EDE8E0] uppercase tracking-wider mb-2">
                  Select Size / Edition
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`px-3.5 py-2 rounded-md text-xs font-medium border transition-colors ${
                        selectedSize === sz
                          ? "bg-[#C8A96A] text-[#1C1B1C] border-[#C8A96A] font-semibold"
                          : "bg-[#2B282B] text-[#EDE8E0] border-[#C8A96A]/25 hover:border-[#C8A96A]"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#EDE8E0] uppercase tracking-wider mb-2">
                  Finish / Variation
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.variations.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setSelectedVariation(v)}
                      className={`px-3.5 py-2 rounded-md text-xs font-medium border transition-colors ${
                        selectedVariation === v
                          ? "bg-[#C8A96A] text-[#1C1B1C] border-[#C8A96A] font-semibold"
                          : "bg-[#2B282B] text-[#EDE8E0] border-[#C8A96A]/25 hover:border-[#C8A96A]"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              {/* Photo Upload */}
              <div>
                <label className="block text-xs font-semibold text-[#EDE8E0] uppercase tracking-wider mb-2">
                  Upload Photographs (JPG, PNG — Max 10MB)
                </label>
                <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-dashed border-[#C8A96A]/60 bg-[#2B282B] text-xs font-medium text-[#EDE8E0] cursor-pointer hover:border-[#C8A96A] hover:bg-[#151415] transition-colors">
                  <Upload className="w-4 h-4 text-[#C8A96A]" />
                  <span>
                    {uploadedNames.length > 0
                      ? `${uploadedNames.length} photo(s) attached: ${uploadedNames.join(", ")}`
                      : "Click to upload your photo(s) for live product mockup preview"}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#EDE8E0] uppercase tracking-wider mb-1.5">
                  Personal Message / Engraving / Date Stamp
                </label>
                <input
                  type="text"
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="Optional caption, names, or milestone date..."
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] placeholder:text-[#B7AFA4]/60 text-xs focus:outline-none focus:border-[#C8A96A]"
                />
              </div>
            </div>

            {/* Quantity & Action Buttons */}
            <div className="mt-7 pt-6 border-t border-[#C8A96A]/20 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center border border-[#C8A96A]/30 rounded-md bg-[#2B282B]">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3 py-2 text-sm font-semibold text-[#EDE8E0]"
                >
                  −
                </button>
                <span className="px-3 py-2 text-sm font-semibold tabular-nums text-[#EDE8E0]">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="px-3 py-2 text-sm font-semibold text-[#EDE8E0]"
                >
                  +
                </button>
              </div>

              {product.price !== null ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      addToCart({
                        itemId: product.id,
                        name: product.name,
                        category: product.category,
                        unitPrice: product.price!,
                        quantity: qty,
                        selectedSize,
                        selectedVariation,
                        uploadedPhotoNames: uploadedNames,
                        previewDataUrl: uploadedPreview || undefined,
                        customNotes,
                        image: product.image,
                      })
                    }
                    className="flex-1 px-6 py-3 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Bag</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      addToCart({
                        itemId: product.id,
                        name: product.name,
                        category: product.category,
                        unitPrice: product.price!,
                        quantity: qty,
                        selectedSize,
                        selectedVariation,
                        uploadedPhotoNames: uploadedNames,
                        previewDataUrl: uploadedPreview || undefined,
                        customNotes,
                        image: product.image,
                      });
                      navigateTo("checkout");
                    }}
                    className="px-6 py-3 rounded-md border border-[#C8A96A] text-[#EDE8E0] text-sm font-semibold hover:bg-[#2B282B] transition-colors"
                  >
                    Buy Now
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => navigateTo("contact")}
                  className="flex-1 px-6 py-3 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87]"
                >
                  Request Custom Studio Quote
                </button>
              )}

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className="p-3 rounded-md border border-[#C8A96A]/30 text-[#EDE8E0] hover:bg-[#2B282B]"
                aria-label="Wishlist"
              >
                <Heart className={`w-4 h-4 ${wished ? "fill-[#C8A96A] text-[#C8A96A]" : ""}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Customer Reviews & Related Products */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6">
            <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0] mb-4">
              Verified Studio Feedback
            </h2>
            <div className="space-y-4 text-xs">
              <div className="pb-3 border-b border-[#C8A96A]/15">
                <div className="font-semibold text-[#C8A96A]">Ananya Krishnan · Chennai</div>
                <p className="mt-1 text-[#B7AFA4]">
                  &ldquo;Ordered the 12×18 walnut frame and Polaroid pack for my parents&apos;
                  anniversary. The colour grading and finish looked gallery-worthy.&rdquo;
                </p>
              </div>
              <div>
                <div className="font-semibold text-[#C8A96A]">Rohan Verma · MBA Batch 2026</div>
                <p className="mt-1 text-[#B7AFA4]">
                  &ldquo;Our department ordered 150-photo albums during Campus Memory Week. Every
                  spread arrived crisp and carefully packaged.&rdquo;
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0] mb-4">
              Related Memory Keepsakes
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {related.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => navigateTo("product-detail", { productId: rel.id })}
                  className="text-left bg-[#242224] rounded-lg border border-[#C8A96A]/25 hover:border-[#C8A96A] overflow-hidden transition-all"
                >
                  <div className="h-36 bg-[#151415]">
                    <ProductMockupPreview
                      kind={inferMockupKind(rel.name, rel.category, rel.visualType)}
                      photoSrc={rel.image}
                      title={rel.name}
                      compact
                    />
                  </div>
                  <div className="p-3">
                    <div className="font-serif-display text-sm font-semibold text-[#EDE8E0] truncate">
                      {rel.name}
                    </div>
                    <div className="text-xs font-medium text-[#C8A96A] mt-1 tabular-nums">
                      {rel.price !== null ? `₹${rel.price.toLocaleString("en-IN")}` : "Price on Request"}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AlbumsPage() {
  const { navigateTo, addToCart } = useApp();

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-12">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <CopperOrnament label="Heirloom Bookbinding" />
          <h1 className="font-serif-display text-3xl sm:text-5xl font-semibold text-[#EDE8E0] mt-2">
            Album Collections
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#B7AFA4]">
            Turn your favourite moments into timeless memories. Choose between A4 Hardcover, A3
            Premium, and Signature Pad-with-Bag collections.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigateTo("album-designer")}
              className="px-6 py-3 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors"
            >
              Launch Interactive Album Designer
            </button>
            <button
              type="button"
              onClick={() => navigateTo("slideshow", { slideshowCategory: "family" })}
              className="px-6 py-3 rounded-md bg-[#242224] border border-[#C8A96A]/60 text-[#EDE8E0] text-sm font-medium hover:bg-[#C8A96A] hover:text-[#1C1B1C] transition-colors inline-flex items-center gap-2"
            >
              <Film className="w-4 h-4 text-[#C8A96A]" />
              <span>Create Album Slideshow</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo("pricing")}
              className="px-6 py-3 rounded-md border border-[#C8A96A]/45 text-[#EDE8E0] text-sm font-medium hover:bg-[#2B282B]"
            >
              Full Pricing Catalogue
            </button>
          </div>
        </div>

        {/* Official Album Pricing Matrix */}
        <div className="mt-12 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 sm:p-8 shadow-lg">
          <h2 className="font-serif-display text-2xl font-semibold text-[#EDE8E0] mb-5">
            Complete Album Pricing Table
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-[#151415] text-[#C8A96A] border-b border-[#C8A96A]/30">
                  <th className="py-3.5 px-4 font-semibold">Photo Count</th>
                  <th className="py-3.5 px-4 font-semibold">A4 Album</th>
                  <th className="py-3.5 px-4 font-semibold">A3 Premium Album</th>
                  <th className="py-3.5 px-4 font-semibold">Signature Album</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C8A96A]/15 tabular-nums">
                {ALBUM_PRICING_MATRIX.map((row) => (
                  <tr key={row.id} className="hover:bg-[#2B282B]/70 transition-colors">
                    <td className="py-4 px-4 font-semibold text-[#EDE8E0]">
                      {row.photoCount} Photos
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-[#EDE8E0]">
                          ₹{row.a4Price.toLocaleString("en-IN")}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            addToCart({
                              itemId: `${row.id}-a4`,
                              name: `A4 Photo Album (${row.photoCount} Photos)`,
                              category: "Photo Books & Albums",
                              unitPrice: row.a4Price,
                              quantity: 1,
                              selectedSize: `A4 · ${row.photoCount} Photos`,
                              image: IMAGES.hero,
                            })
                          }
                          className="px-2.5 py-1 rounded bg-[#2B282B] border border-[#C8A96A]/35 text-[#EDE8E0] text-xs font-medium hover:bg-[#C8A96A] hover:text-[#1C1B1C] transition-colors"
                        >
                          Add
                        </button>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-[#EDE8E0]">
                          ₹{row.a3PremiumPrice.toLocaleString("en-IN")}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            addToCart({
                              itemId: `${row.id}-a3`,
                              name: `A3 Premium Album (${row.photoCount} Photos)`,
                              category: "Photo Books & Albums",
                              unitPrice: row.a3PremiumPrice,
                              quantity: 1,
                              selectedSize: `A3 Premium · ${row.photoCount} Photos`,
                              image: IMAGES.albumsFrames,
                            })
                          }
                          className="px-2.5 py-1 rounded bg-[#2B282B] border border-[#C8A96A]/35 text-[#EDE8E0] text-xs font-medium hover:bg-[#C8A96A] hover:text-[#1C1B1C] transition-colors"
                        >
                          Add
                        </button>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-[#C8A96A]">
                          ₹{row.signaturePrice.toLocaleString("en-IN")}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            addToCart({
                              itemId: `${row.id}-sig`,
                              name: `Signature Album (${row.photoCount} Photos)`,
                              category: "Photo Books & Albums",
                              unitPrice: row.signaturePrice,
                              quantity: 1,
                              selectedSize: `Signature · ${row.photoCount} Photos`,
                              image: IMAGES.hero,
                            })
                          }
                          className="px-2.5 py-1 rounded bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
                        >
                          Add
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Album Add-ons */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {ALBUM_ADDONS.map((addon) => (
            <div
              key={addon.id}
              className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 flex flex-col"
            >
              <h3 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                {addon.name}
              </h3>
              <p className="mt-2 text-xs text-[#B7AFA4] leading-relaxed">{addon.description}</p>
              <div className="mt-auto pt-4 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#C8A96A] tabular-nums">
                  {addon.price !== null
                    ? `₹${addon.price.toLocaleString("en-IN")}`
                    : "Admin Verification Required"}
                </span>
                {addon.price !== null ? (
                  <button
                    type="button"
                    onClick={() =>
                      addToCart({
                        itemId: addon.id,
                        name: addon.name,
                        category: "Album Add-Ons",
                        unitPrice: addon.price!,
                        quantity: 1,
                        image: IMAGES.albumsFrames,
                      })
                    }
                    className="px-4 py-2 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87]"
                  >
                    Add Add-On
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigateTo("contact")}
                    className="px-4 py-2 rounded-md border border-[#C8A96A]/55 text-[#EDE8E0] text-xs font-medium hover:bg-[#2B282B]"
                  >
                    Inquire
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PricingCataloguePage() {
  const { combos, navigateTo, addToCart } = useApp();
  const [catFilter, setCatFilter] = useState<"all" | "albums" | "singles" | "combos">("all");

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-12">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <CopperOrnament label="Official 11-Page Studio Catalogue" />
          <h1 className="font-serif-display text-3xl sm:text-5xl font-semibold text-[#EDE8E0] mt-2">
            Pricing &amp; Exclusive Combo Collections
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#B7AFA4]">
            Every supplied catalogue price, photo count, frame dimension, optional upgrade, and
            package note preserved verbatim.
          </p>

          <div className="mt-6 inline-flex flex-wrap justify-center gap-2 bg-[#242224] p-1.5 rounded-lg border border-[#C8A96A]/25">
            {[
              { id: "all", label: "All Catalogue" },
              { id: "albums", label: "Album Matrix" },
              { id: "singles", label: "Frames, Calendars & Polaroids" },
              { id: "combos", label: "Relationship Combos" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setCatFilter(t.id as typeof catFilter)}
                className={`px-4 py-2 rounded-md text-xs font-medium transition-colors ${
                  catFilter === t.id
                    ? "bg-[#C8A96A] text-[#1C1B1C] font-semibold"
                    : "text-[#EDE8E0] hover:bg-[#2B282B]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {(catFilter === "all" || catFilter === "albums") && (
          <section className="mt-12 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 sm:p-8 shadow-lg">
            <h2 className="font-serif-display text-2xl font-semibold text-[#EDE8E0] mb-4">
              1. Album Collections (Page 2)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="bg-[#151415] text-[#C8A96A] border-b border-[#C8A96A]/30">
                    <th className="py-3 px-4">Photo Count</th>
                    <th className="py-3 px-4">A4</th>
                    <th className="py-3 px-4">A3 Premium</th>
                    <th className="py-3 px-4">Signature</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C8A96A]/15 tabular-nums">
                  {ALBUM_PRICING_MATRIX.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3.5 px-4 font-semibold text-[#EDE8E0]">
                        {r.photoCount} Photos
                      </td>
                      <td className="py-3.5 px-4 text-[#EDE8E0]">
                        ₹{r.a4Price.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3.5 px-4 text-[#EDE8E0]">
                        ₹{r.a3PremiumPrice.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#C8A96A]">
                        ₹{r.signaturePrice.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 text-xs text-[#B7AFA4]">
              Album Add-Ons: 6-Page Calendar (₹649) · Mixing Sheets (Admin Verification Required) ·
              Suitcase-Type Album (Admin Verification Required)
            </div>
          </section>
        )}

        {(catFilter === "all" || catFilter === "singles") && (
          <section className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg">
              <h3 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                Photo Frames (Page 3)
              </h3>
              <ul className="mt-4 space-y-3 text-sm tabular-nums">
                <li className="flex justify-between py-2 border-b border-[#C8A96A]/15">
                  <span className="text-[#B7AFA4]">12 × 8 Frame</span>
                  <span className="font-semibold text-[#C8A96A]">₹399</span>
                </li>
                <li className="flex justify-between py-2">
                  <span className="text-[#B7AFA4]">12 × 18 Frame</span>
                  <span className="font-semibold text-[#C8A96A]">₹599</span>
                </li>
              </ul>
            </div>

            <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg">
              <h3 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                Wall Calendars (Page 3)
              </h3>
              <ul className="mt-4 space-y-3 text-sm tabular-nums">
                <li className="flex justify-between py-2 border-b border-[#C8A96A]/15">
                  <span className="text-[#B7AFA4]">3-Page Wall Calendar</span>
                  <span className="font-semibold text-[#C8A96A]">₹349</span>
                </li>
                <li className="flex justify-between py-2">
                  <span className="text-[#B7AFA4]">6-Page Wall Calendar</span>
                  <span className="font-semibold text-[#C8A96A]">₹649</span>
                </li>
              </ul>
            </div>

            <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg">
              <h3 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                Instant Polaroids (Page 3)
              </h3>
              <ul className="mt-4 space-y-3 text-sm tabular-nums">
                <li className="flex justify-between py-2 border-b border-[#C8A96A]/15">
                  <span className="text-[#B7AFA4]">10 Polaroid Photos</span>
                  <span className="font-semibold text-[#C8A96A]">₹99</span>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => navigateTo("shop")}
                className="mt-4 w-full py-2.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
              >
                Order Individual Products
              </button>
            </div>
          </section>
        )}

        {(catFilter === "all" || catFilter === "combos") && (
          <section className="mt-10">
            <h2 className="font-serif-display text-2xl font-semibold text-[#EDE8E0] mb-5">
              Complete Relationship Combo Packages (Pages 4–11)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {combos
                .filter((c) => c.active)
                .map((combo) => (
                  <div
                    key={combo.id}
                    className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg flex flex-col"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider text-[#C8A96A] font-semibold">
                      <span>{combo.collectionName}</span>
                      {combo.tierLabel && <span>{combo.tierLabel}</span>}
                    </div>
                    <h3 className="mt-1 font-serif-display text-xl font-semibold text-[#EDE8E0]">
                      {combo.name}
                    </h3>
                    <ul className="mt-3 space-y-1.5 text-xs text-[#B7AFA4]">
                      {combo.items.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#C8A96A] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    {combo.upgradeOption && (
                      <div className="mt-3 text-xs bg-[#2B282B] border border-[#C8A96A]/25 rounded px-3 py-2 text-[#EDE8E0]">
                        Optional Upgrade: {combo.upgradeOption.label} (+₹
                        {combo.upgradeOption.extraPrice.toLocaleString("en-IN")})
                      </div>
                    )}
                    {combo.priceNote && (
                      <p className="mt-2 text-[11px] text-[#B7AFA4]">{combo.priceNote}</p>
                    )}
                    {combo.adminVerificationRequired && (
                      <p className="mt-2 text-[11px] text-[#D9BE87] font-medium">
                        ⚑ Admin Verification Required
                      </p>
                    )}
                    <div className="mt-auto pt-4 border-t border-[#C8A96A]/15 flex items-center justify-between">
                      <span className="text-lg font-semibold text-[#C8A96A] tabular-nums">
                        {combo.price !== null
                          ? `₹${combo.price.toLocaleString("en-IN")}`
                          : "Price on Request"}
                      </span>
                      {combo.price !== null ? (
                        <button
                          type="button"
                          onClick={() =>
                            addToCart({
                              itemId: combo.id,
                              name: combo.name,
                              category: combo.collectionName,
                              unitPrice: combo.price!,
                              quantity: 1,
                              image: combo.image,
                            })
                          }
                          className="px-4 py-2 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
                        >
                          Add Combo
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => navigateTo("contact")}
                          className="px-4 py-2 rounded-md border border-[#C8A96A]/55 text-[#EDE8E0] text-xs font-medium hover:bg-[#2B282B]"
                        >
                          Request Price
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export function CollectionsPage() {
  const {
    selectedCollectionSlug,
    navigateTo,
    combos,
    addToCart,
    pushToast,
  } = useApp();

  const [upgradeMap, setUpgradeMap] = useState<Record<string, boolean>>({});
  const [photoNamesMap, setPhotoNamesMap] = useState<Record<string, string[]>>({});
  const [photoPreviewMap, setPhotoPreviewMap] = useState<Record<string, string>>({});
  const [qtyMap, setQtyMap] = useState<Record<string, number>>({});

  const activeMeta = selectedCollectionSlug
    ? RELATIONSHIP_COLLECTIONS.find((c) => c.slug === selectedCollectionSlug)
    : null;

  const targetFilterSlug = activeMeta?.targetComboSlug || selectedCollectionSlug;

  const visibleCombos: ComboPackage[] = targetFilterSlug
    ? combos.filter((c) => c.active && c.collectionSlug === targetFilterSlug)
    : combos.filter((c) => c.active);

  const handleComboPhotoUpload = (comboId: string, files: FileList | null) => {
    if (!files || files.length === 0) return;
    const valid = Array.from(files).filter((f) => f.size <= 10 * 1024 * 1024);
    const names = valid.map((f) => f.name);
    setPhotoNamesMap((prev) => ({ ...prev, [comboId]: names }));
    if (valid[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setPhotoPreviewMap((prev) => ({ ...prev, [comboId]: reader.result as string }));
        }
      };
      reader.readAsDataURL(valid[0]);
    }
    pushToast("success", `${names.length} photo(s) uploaded and previewed inside package.`);
  };

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-12">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <CopperOrnament label="Relationship Collections" />
          <h1 className="font-serif-display text-3xl sm:text-5xl font-semibold text-[#EDE8E0] mt-2">
            {activeMeta ? activeMeta.title : "All Relationship Collections"}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#B7AFA4]">
            {activeMeta
              ? activeMeta.subtitle
              : "Every bond deserves a curated keepsake. Select a collection to customize photos, add upgrades, and order."}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => navigateTo("collections")}
            className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors ${
              !selectedCollectionSlug
                ? "bg-[#C8A96A] text-[#1C1B1C] font-semibold"
                : "bg-[#242224] text-[#EDE8E0] border border-[#C8A96A]/25 hover:border-[#C8A96A]"
            }`}
          >
            All Collections
          </button>
          {RELATIONSHIP_COLLECTIONS.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => navigateTo("collections", { collectionSlug: c.slug })}
              className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors ${
                selectedCollectionSlug === c.slug
                  ? "bg-[#C8A96A] text-[#1C1B1C] font-semibold"
                  : "bg-[#242224] text-[#EDE8E0] border border-[#C8A96A]/25 hover:border-[#C8A96A]"
              }`}
            >
              {c.title}
            </button>
          ))}
          <button
            type="button"
            onClick={() => navigateTo("gift-friend")}
            className="px-3.5 py-2 rounded-md text-xs font-semibold bg-[#2B282B] border border-[#C8A96A] text-[#C8A96A] hover:bg-[#C8A96A] hover:text-[#1C1B1C] transition-colors inline-flex items-center gap-1.5"
          >
            <Gift className="w-3.5 h-3.5" />
            <span>Gift to a Friend</span>
          </button>
        </div>

        {/* Active Collection Hero Banner */}
        {activeMeta && (
          <div className="mt-10 bg-[#151415] text-[#EDE8E0] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-[#C8A96A]/45 shadow-xl">
            <div className="lg:col-span-5 min-h-[240px]">
              <CollectionShowcaseVisual
                photoSrc={activeMeta.image}
                title={activeMeta.title}
                groupCount={activeMeta.groupCount}
              />
            </div>
            <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
              <span className="text-xs uppercase tracking-[0.2em] text-[#C8A96A] font-semibold">
                Curated Collection
              </span>
              <h2 className="mt-2 font-serif-display text-3xl font-semibold text-white">
                {activeMeta.title}
              </h2>
              <p className="mt-2 font-cormorant italic text-xl text-[#D9BE87]">
                {activeMeta.subtitle}
              </p>
              <p className="mt-3 text-sm text-[#B7AFA4] leading-relaxed">
                {activeMeta.description}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    navigateTo("slideshow", {
                      slideshowCategory: mapCollectionSlugToSlideshowCategory(activeMeta.slug),
                    })
                  }
                  className="px-5 py-2.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors inline-flex items-center gap-2"
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>Create {activeMeta.title} Slideshow</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo("gift-friend")}
                  className="px-5 py-2.5 rounded-md border border-[#C8A96A]/60 text-[#EDE8E0] text-xs font-semibold hover:bg-[#2B282B] transition-colors inline-flex items-center gap-2"
                >
                  <Gift className="w-3.5 h-3.5 text-[#C8A96A]" />
                  <span>Send as Gift to a Friend</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Combos Grid */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          {visibleCombos.map((combo) => {
            const upgradeOn = Boolean(upgradeMap[combo.id]);
            const qty = qtyMap[combo.id] || 1;
            const attached = photoNamesMap[combo.id] || [];
            const customPhoto = photoPreviewMap[combo.id];
            const basePrice = combo.price ?? 0;
            const upgradeExtra = upgradeOn && combo.upgradeOption ? combo.upgradeOption.extraPrice : 0;

            return (
              <div
                key={combo.id}
                className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 hover:border-[#C8A96A]/55 shadow-lg overflow-hidden flex flex-col sm:flex-row transition-all"
              >
                <div className="sm:w-2/5 min-h-[200px] bg-[#151415]">
                  <ComboMockupVisual
                    photoSrc={customPhoto || combo.image}
                    comboName={combo.name}
                    items={combo.items}
                    isCustomerUpload={Boolean(customPhoto)}
                  />
                </div>

                <div className="sm:w-3/5 p-5 sm:p-6 flex flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] uppercase tracking-wider text-[#C8A96A] font-semibold">
                      {combo.collectionName}
                    </span>
                    {combo.tierLabel && (
                      <span className="text-[11px] font-medium text-[#D9BE87]">
                        {combo.tierLabel}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-1 font-serif-display text-xl sm:text-2xl font-semibold text-[#EDE8E0]">
                    {combo.name}
                  </h3>

                  <ul className="mt-3 space-y-1.5 text-xs text-[#B7AFA4]">
                    {combo.items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#C8A96A] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {combo.upgradeOption && (
                    <label className="mt-4 flex items-center gap-2.5 p-2.5 rounded-md bg-[#2B282B] border border-[#C8A96A]/25 cursor-pointer text-xs text-[#EDE8E0]">
                      <input
                        type="checkbox"
                        checked={upgradeOn}
                        onChange={(e) =>
                          setUpgradeMap((prev) => ({ ...prev, [combo.id]: e.target.checked }))
                        }
                        className="accent-[#C8A96A]"
                      />
                      <span>
                        {combo.upgradeOption.label}{" "}
                        <strong className="tabular-nums text-[#C8A96A]">
                          (+₹{combo.upgradeOption.extraPrice.toLocaleString("en-IN")})
                        </strong>
                      </span>
                    </label>
                  )}

                  {combo.priceNote && (
                    <p className="mt-2 text-[11px] text-[#B7AFA4]">{combo.priceNote}</p>
                  )}

                  {combo.adminVerificationRequired && (
                    <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-[#D9BE87]">
                      <Sparkles className="w-3.5 h-3.5 text-[#C8A96A]" />
                      <span>
                        {combo.verificationReason || "Includes custom / Admin Verification item"}
                      </span>
                    </div>
                  )}

                  <label className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-[#EDE8E0] cursor-pointer hover:text-[#C8A96A] transition-colors">
                    <Upload className="w-3.5 h-3.5 text-[#C8A96A]" />
                    <span>
                      {attached.length > 0
                        ? `${attached.length} photo(s) uploaded for live preview`
                        : "Upload photos to preview in this combo"}
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) => handleComboPhotoUpload(combo.id, e.target.files)}
                      className="hidden"
                    />
                  </label>

                  <div className="mt-auto pt-4 border-t border-[#C8A96A]/15 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      {combo.price !== null ? (
                        <div>
                          <span className="text-xl font-semibold text-[#C8A96A] tabular-nums">
                            ₹{(basePrice + upgradeExtra).toLocaleString("en-IN")}
                          </span>
                          {upgradeOn && (
                            <span className="block text-[11px] text-[#D9BE87]">
                              Base ₹{basePrice.toLocaleString("en-IN")} + Upgrade ₹
                              {upgradeExtra.toLocaleString("en-IN")}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm font-semibold text-[#D9BE87]">
                          Price on Request
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {combo.price !== null ? (
                        <>
                          <div className="inline-flex items-center border border-[#C8A96A]/30 rounded bg-[#2B282B]">
                            <button
                              type="button"
                              onClick={() =>
                                setQtyMap((p) => ({ ...p, [combo.id]: Math.max(1, qty - 1) }))
                              }
                              className="px-2 py-1 text-xs font-semibold text-[#EDE8E0]"
                            >
                              −
                            </button>
                            <span className="px-2 text-xs font-semibold tabular-nums text-[#EDE8E0]">{qty}</span>
                            <button
                              type="button"
                              onClick={() => setQtyMap((p) => ({ ...p, [combo.id]: qty + 1 }))}
                              className="px-2 py-1 text-xs font-semibold text-[#EDE8E0]"
                            >
                              +
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              addToCart({
                                itemId: combo.id,
                                name: combo.name,
                                category: combo.collectionName,
                                unitPrice: combo.price!,
                                quantity: qty,
                                upgradeSelected: upgradeOn ? combo.upgradeOption?.label : undefined,
                                upgradePrice: upgradeExtra,
                                uploadedPhotoNames: attached,
                                previewDataUrl: customPhoto || undefined,
                                image: combo.image,
                              })
                            }
                            className="px-4 py-2 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
                          >
                            Add to Bag
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => navigateTo("contact")}
                          className="px-4 py-2 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87]"
                        >
                          Request Quote
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

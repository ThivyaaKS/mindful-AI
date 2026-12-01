import React, { useState } from "react";
import QRCode from "qrcode";
import {
  ArrowRight,
  Check,
  Gift,
  QrCode,
  Send,
  Sparkles,
  Tablet,
  Upload,
  Users,
} from "lucide-react";
import { CopperOrnament, SafeImage } from "../components/BrandLogo";
import { CollectionShowcaseVisual, ProductMockupPreview } from "../components/ProductMockups";
import { useApp } from "../context/AppContext";
import { IMAGES, RELATIONSHIP_COLLECTIONS } from "../data/catalogue";

export function MemoryBoxPage() {
  const { navigateTo, pushToast, submitContactMessage } = useApp();
  const [boxTheme, setBoxTheme] = useState("Birthday Celebration Box");
  const [ribbonTone, setRibbonTone] = useState("Champagne Gold Satin Ribbon");
  const [polaroidCount, setPolaroidCount] = useState(10);
  const [includeStrips, setIncludeStrips] = useState(true);
  const [includeMemoryCards, setIncludeMemoryCards] = useState(true);
  const [stickerPack, setStickerPack] = useState("Campaign Gold Hearts & Botanical");
  const [personalMessage, setPersonalMessage] = useState(
    "Every picture holds a laugh we shared. Keep this close forever."
  );
  const [customerPhotoUrl, setCustomerPhotoUrl] = useState<string | null>(null);
  const [inquiryEmail, setInquiryEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const previewImage = customerPhotoUrl || IMAGES.memoryBox;

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCustomerPhotoUrl(reader.result);
        pushToast("success", "Your uploaded photo is live inside the Surprise Memory Box preview.");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitContactMessage({
      type: "contact",
      email: inquiryEmail || "guest@mindfulaimemories.studio",
      message: `Surprise Memory Box Custom Order: ${boxTheme} | ${ribbonTone} | ${polaroidCount} Polaroids | Strips: ${includeStrips} | Cards: ${includeMemoryCards} | Stickers: ${stickerPack} | Custom Photo Uploaded: ${Boolean(customerPhotoUrl)} | Message: "${personalMessage}"`,
    });
    setSubmitted(true);
  };

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-12">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <CopperOrnament label="Bespoke Gifting Studio" />
          <h1 className="font-serif-display text-3xl sm:text-5xl font-semibold text-[#EDE8E0] mt-2">
            Surprise Memory Box
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#B7AFA4]">
            Curate a velvet-lined obsidian keepsake box trimmed with Campaign Gold ribbon, filled
            with Polaroids, photo strips, personalized memory cards, and handwritten notes.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Open Box Live Preview */}
          <div className="lg:col-span-6 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-xl space-y-4">
            <div className="relative rounded-xl overflow-hidden bg-[#151415] p-6 text-[#EDE8E0] border border-[#C8A96A]/45">
              <div className="flex items-center justify-between text-xs text-[#C8A96A] mb-4">
                <span className="uppercase tracking-[0.18em]">{boxTheme}</span>
                <span>{ribbonTone}</span>
              </div>

              <div className="bg-[#242224] text-[#EDE8E0] rounded-lg p-3 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center border border-[#C8A96A]/25">
                <div className="h-44 rounded overflow-hidden border border-[#C8A96A]/20">
                  <ProductMockupPreview
                    kind="memory-box"
                    photoSrc={previewImage}
                    title={boxTheme}
                    variationLabel={ribbonTone}
                    compact
                    isCustomerUpload={Boolean(customerPhotoUrl)}
                  />
                </div>
                <div className="space-y-2 text-xs px-1">
                  <div className="font-serif-display text-base font-semibold text-[#C8A96A]">
                    Box Contents
                  </div>
                  <div className="text-[#EDE8E0]">· {polaroidCount} Archival Polaroid Prints</div>
                  {includeStrips && <div className="text-[#EDE8E0]">· 4 Classic Photo Booth Strips</div>}
                  {includeMemoryCards && (
                    <div className="text-[#EDE8E0]">· Embossed Ivory Memory Cards</div>
                  )}
                  <div className="text-[#EDE8E0]">· {stickerPack} Stickers</div>
                </div>
              </div>

              <div className="mt-4 p-4 rounded-lg bg-[#2B282B] border border-[#C8A96A]/35 text-center">
                <div className="text-[11px] uppercase tracking-widest text-[#C8A96A]">
                  Gold-Sealed Dedication Card
                </div>
                <p className="mt-1.5 font-cormorant italic text-lg text-[#EDE8E0]">
                  &ldquo;{personalMessage}&rdquo;
                </p>
              </div>
            </div>
            <p className="text-xs text-[#B7AFA4]">
              Pricing note: Personalized Memory Box final pricing is marked Price on Request / Admin
              Verification Required. Polaroid add-on base pack is ₹99 for 10 prints.
            </p>
          </div>

          {/* Box Configurator */}
          <form
            onSubmit={handleSubmitQuote}
            className="lg:col-span-6 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 sm:p-8 shadow-xl space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#C8A96A] mb-1">
                  Occasion Edition
                </label>
                <select
                  value={boxTheme}
                  onChange={(e) => setBoxTheme(e.target.value)}
                  className="w-full px-3 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-xs text-[#EDE8E0]"
                >
                  <option>Birthday Celebration Box</option>
                  <option>Anniversary Keepsake Box</option>
                  <option>Wedding Heritage Box</option>
                  <option>Campus Farewell Box</option>
                  <option>Family Gratitude Box</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#C8A96A] mb-1">
                  Packaging Ribbon
                </label>
                <select
                  value={ribbonTone}
                  onChange={(e) => setRibbonTone(e.target.value)}
                  className="w-full px-3 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-xs text-[#EDE8E0]"
                >
                  <option>Champagne Gold Satin Ribbon</option>
                  <option>Warm Ivory Silk Tie</option>
                  <option>Obsidian Velvet Tie</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#C8A96A] mb-1.5">
                Polaroid Prints Inside ({polaroidCount})
              </label>
              <div className="flex flex-wrap gap-2">
                {[5, 10, 15, 20].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setPolaroidCount(cnt)}
                    className={`px-4 py-2 rounded text-xs font-medium border transition-colors ${
                      polaroidCount === cnt
                        ? "bg-[#C8A96A] text-[#1C1B1C] border-[#C8A96A] font-semibold"
                        : "bg-[#2B282B] text-[#EDE8E0] border-[#C8A96A]/25 hover:border-[#C8A96A]"
                    }`}
                  >
                    {cnt} Prints
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-[#EDE8E0]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeStrips}
                  onChange={(e) => setIncludeStrips(e.target.checked)}
                  className="accent-[#C8A96A]"
                />
                <span>Include Photo Strips</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeMemoryCards}
                  onChange={(e) => setIncludeMemoryCards(e.target.checked)}
                  className="accent-[#C8A96A]"
                />
                <span>Include Ivory Memory Cards</span>
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#C8A96A] mb-1">
                Sticker Pack
              </label>
              <select
                value={stickerPack}
                onChange={(e) => setStickerPack(e.target.value)}
                className="w-full px-3 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-xs text-[#EDE8E0]"
              >
                <option>Campaign Gold Hearts &amp; Botanical</option>
                <option>Campus &amp; Friends Doodles</option>
                <option>Festive &amp; Birthday Motifs</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#C8A96A] mb-1">
                Custom Card Message
              </label>
              <textarea
                rows={3}
                value={personalMessage}
                onChange={(e) => setPersonalMessage(e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-xs text-[#EDE8E0]"
              />
            </div>

            <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-dashed border-[#C8A96A]/60 bg-[#2B282B] text-xs font-medium text-[#EDE8E0] cursor-pointer hover:border-[#C8A96A] transition-colors">
              <Upload className="w-4 h-4 text-[#C8A96A]" />
              <span>
                {customerPhotoUrl ? "Change Uploaded Cover Photo" : "Upload Cover Photo for Live Preview"}
              </span>
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </label>

            <div>
              <label className="block text-xs font-semibold text-[#C8A96A] mb-1">
                Your Email for Custom Quote &amp; Order Confirmation
              </label>
              <input
                type="email"
                required
                value={inquiryEmail}
                onChange={(e) => setInquiryEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-xs text-[#EDE8E0] placeholder:text-[#B7AFA4]/60"
              />
            </div>

            {submitted ? (
              <div className="p-4 rounded-lg bg-[#151415] border border-[#C8A96A]/40 text-[#EDE8E0] text-xs flex items-center justify-between">
                <span>Box design submitted! Our concierge will confirm pricing shortly.</span>
                <button
                  type="button"
                  onClick={() => navigateTo("shop")}
                  className="underline text-[#C8A96A]"
                >
                  Back to Shop
                </button>
              </div>
            ) : (
              <button
                type="submit"
                className="w-full py-3.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors inline-flex items-center justify-center gap-2"
              >
                <Gift className="w-4 h-4" />
                <span>Request Surprise Memory Box</span>
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

export function KioskInterfacePage() {
  const { pushToast, user, createOrder, navigateTo } = useApp();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(null);
  const [qrInput, setQrInput] = useState("");
  const [printProduct, setPrintProduct] = useState({
    id: "prod-polaroid-10",
    name: "10 Polaroid Photos Pack",
    price: 99,
  });
  const [frameStyle, setFrameStyle] = useState("Classic Polaroid White");
  const [stampText, setStampText] = useState("Campus Kiosk · 2026");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [kioskTicket, setKioskTicket] = useState<{ orderRef: string; pickupCode: string; qrData: string } | null>(null);
  const [processing, setProcessing] = useState(false);

  const photoPreview = uploadedPhoto || IMAGES.campusFriends;

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setUploadedPhoto(reader.result);
        pushToast("success", "Photo loaded on Kiosk screen.");
        setStep(2);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleKioskCheckout = async () => {
    if (!customerName.trim() || !customerPhone.trim()) {
      pushToast("error", "Please enter your name and mobile number for pickup notification.");
      return;
    }
    setProcessing(true);
    try {
      const orderRef = `MMK-${Math.floor(100000 + Math.random() * 900000)}`;
      const pickupCode = `PK-${Math.floor(1000 + Math.random() * 9000)}`;

      const createRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountInr: printProduct.price, orderRef, method: "Kiosk UPI" }),
      });
      const createData = await createRes.json();
      const verifyRes = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: createData.mode,
          razorpayOrderId: createData.razorpayOrderId,
        }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok || !verifyData.verified) {
        pushToast("error", verifyData.error || "Payment verification failed.");
        return;
      }

      if (user) {
        await createOrder({
          orderRef,
          pickupCode,
          customerUid: user.uid,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerEmail: user.email || "",
          fulfillmentType: "kiosk_pickup",
          fulfillmentLocation: "Self-Service Studio Kiosk Counter",
          pickupSlot: "Immediate Print Queue",
          status: "Printing in Progress",
          paymentStatus: verifyData.paymentStatus,
          paymentRef: verifyData.paymentRef,
          subtotal: printProduct.price,
          discount: 0,
          deliveryFee: 0,
          total: printProduct.price,
          itemsCount: 1,
          itemsSummary: `${printProduct.name} (${frameStyle} · ${stampText})`,
          createdAt: new Date().toISOString(),
        });
      }

      const qrData = await QRCode.toDataURL(`${orderRef}|${pickupCode}`);
      setKioskTicket({ orderRef, pickupCode, qrData });
      setStep(4);
      pushToast("success", `Kiosk order ${orderRef} sent to print!`);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="bg-[#151415] min-h-screen py-10 text-[#EDE8E0]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#C8A96A]/35">
          <div className="flex items-center gap-3">
            <Tablet className="w-7 h-7 text-[#C8A96A]" />
            <div>
              <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-white">
                MindFulAI Memories Touch Kiosk
              </h1>
              <p className="text-xs text-[#B7AFA4]">
                Upload or scan QR · Customize · Pay · Collect at Kiosk Counter
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigateTo("home")}
            className="px-4 py-2 rounded-md border border-[#C8A96A]/60 text-xs font-medium text-[#C8A96A] hover:bg-[#242224]"
          >
            Exit Kiosk Mode
          </button>
        </div>

        {/* Stepper */}
        <div className="grid grid-cols-4 gap-2 my-6 text-center text-xs">
          {[
            { n: 1, label: "1. Photo / QR" },
            { n: 2, label: "2. Size & Stamp" },
            { n: 3, label: "3. Preview & Pay" },
            { n: 4, label: "4. Collect Ticket" },
          ].map((s) => (
            <button
              key={s.n}
              type="button"
              onClick={() => s.n < 4 && setStep(s.n as 1 | 2 | 3)}
              className={`py-3 rounded-lg font-medium transition-colors ${
                step === s.n
                  ? "bg-[#C8A96A] text-[#1C1B1C] font-semibold"
                  : "bg-[#242224] text-[#B7AFA4] border border-[#C8A96A]/20"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="bg-[#242224] text-[#EDE8E0] rounded-2xl p-6 sm:p-10 shadow-2xl border border-[#C8A96A]/35">
          {step === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <label className="flex flex-col items-center justify-center p-10 rounded-xl border-2 border-dashed border-[#C8A96A]/65 bg-[#1C1B1C] cursor-pointer hover:bg-[#2B282B] text-center transition-colors">
                <Upload className="w-10 h-10 text-[#C8A96A] mb-3" />
                <span className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                  Tap to Upload Photograph
                </span>
                <span className="text-xs text-[#B7AFA4] mt-1">JPG or PNG from your phone</span>
                <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              </label>

              <div className="p-8 rounded-xl bg-[#1C1B1C] border border-[#C8A96A]/25 flex flex-col justify-between">
                <div>
                  <QrCode className="w-10 h-10 text-[#C8A96A] mb-3" />
                  <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
                    Load from Event QR Code
                  </h2>
                  <p className="text-xs text-[#B7AFA4] mt-1">
                    Enter your Event Gallery code (e.g. MM-OPEN-2026) or continue with sample studio
                    portrait.
                  </p>
                  <input
                    type="text"
                    value={qrInput}
                    onChange={(e) => setQrInput(e.target.value)}
                    placeholder="Enter Event Code..."
                    className="mt-4 w-full px-4 py-3 rounded-lg border border-[#C8A96A]/30 bg-[#2B282B] text-[#EDE8E0] placeholder:text-[#B7AFA4]/60 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="mt-4 w-full py-3.5 rounded-lg bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors"
                >
                  Continue to Customize
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="bg-[#1C1B1C] p-4 rounded-xl border border-[#C8A96A]/25">
                <div className="aspect-[4/3] rounded overflow-hidden">
                  <ProductMockupPreview
                    kind={printProduct.id.includes("polaroid") ? "polaroid" : "frame"}
                    photoSrc={photoPreview}
                    title={printProduct.name}
                    variationLabel={frameStyle}
                    isCustomerUpload={Boolean(uploadedPhoto)}
                  />
                </div>
                <div className="mt-3 text-center text-xs font-medium text-[#C8A96A]">
                  {frameStyle} · {stampText}
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="font-serif-display text-2xl font-semibold text-[#EDE8E0]">
                  Choose Print Size &amp; Frame
                </h2>
                <div className="space-y-2">
                  {[
                    { id: "prod-polaroid-10", name: "10 Polaroid Photos Pack", price: 99 },
                    { id: "prod-frame-12x8", name: "12 × 8 Framed Print", price: 399 },
                    { id: "prod-frame-12x18", name: "12 × 18 Hero Frame Print", price: 599 },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPrintProduct(opt)}
                      className={`w-full p-4 rounded-lg border flex items-center justify-between text-sm font-medium transition-colors ${
                        printProduct.id === opt.id
                          ? "bg-[#C8A96A] text-[#1C1B1C] border-[#C8A96A] font-semibold"
                          : "bg-[#2B282B] text-[#EDE8E0] border-[#C8A96A]/25 hover:border-[#C8A96A]"
                      }`}
                    >
                      <span>{opt.name}</span>
                      <span className="tabular-nums font-semibold">₹{opt.price}</span>
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#C8A96A] mb-1">
                    Frame / Border
                  </label>
                  <select
                    value={frameStyle}
                    onChange={(e) => setFrameStyle(e.target.value)}
                    className="w-full px-3 py-3 rounded-lg border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-sm"
                  >
                    <option>Classic Polaroid White</option>
                    <option>Rich Walnut Frame</option>
                    <option>Obsidian &amp; Campaign Gold Border</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#C8A96A] mb-1">
                    Stamp Caption
                  </label>
                  <input
                    type="text"
                    value={stampText}
                    onChange={(e) => setStampText(e.target.value)}
                    className="w-full px-3 py-3 rounded-lg border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-sm"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="w-full py-4 rounded-lg bg-[#C8A96A] text-[#1C1B1C] text-sm font-bold hover:bg-[#D9BE87] transition-colors"
                >
                  Review &amp; Pay ₹{printProduct.price}
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="max-w-lg mx-auto space-y-5">
              <h2 className="font-serif-display text-2xl font-semibold text-[#EDE8E0] text-center">
                Confirm &amp; Pay at Kiosk
              </h2>
              <div className="p-4 rounded-lg bg-[#1C1B1C] border border-[#C8A96A]/30 flex justify-between text-sm">
                <span>{printProduct.name}</span>
                <span className="font-bold text-[#C8A96A] tabular-nums">₹{printProduct.price}</span>
              </div>
              <input
                type="text"
                placeholder="Your Full Name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-sm"
              />
              <input
                type="tel"
                placeholder="Registered Mobile Number (for Pickup Counter)"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-sm"
              />
              <p className="text-[11px] text-[#B7AFA4] text-center">
                Uses server-verified Razorpay Test Sandbox until live credentials are set.{" "}
                {!user && "Sign in with Google to save this ticket to your account history."}
              </p>
              <button
                type="button"
                disabled={processing}
                onClick={handleKioskCheckout}
                className="w-full py-4 rounded-lg bg-[#C8A96A] text-[#1C1B1C] text-base font-semibold hover:bg-[#D9BE87] transition-colors disabled:opacity-50"
              >
                {processing ? "Processing Print Order..." : `Pay ₹${printProduct.price} & Print`}
              </button>
            </div>
          )}

          {step === 4 && kioskTicket && (
            <div className="max-w-md mx-auto text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#C8A96A] text-[#1C1B1C] flex items-center justify-center mx-auto">
                <Check className="w-6 h-6" />
              </div>
              <h2 className="font-serif-display text-3xl font-semibold text-[#EDE8E0]">
                Order Sent to Kiosk Printer
              </h2>
              <p className="text-sm text-[#B7AFA4]">
                Show this QR reference or provide your mobile number at the Kiosk staff desk.
              </p>
              <img
                src={kioskTicket.qrData}
                alt="Kiosk Pickup QR"
                className="w-40 h-40 mx-auto rounded-lg border-2 border-[#C8A96A]"
              />
              <div className="p-4 rounded-lg bg-[#1C1B1C] border border-[#C8A96A]/30 tabular-nums">
                <div className="text-xs text-[#B7AFA4]">Order Reference</div>
                <div className="text-xl font-bold text-[#EDE8E0]">{kioskTicket.orderRef}</div>
                <div className="text-xs text-[#C8A96A] font-semibold mt-1">
                  Pickup Code: {kioskTicket.pickupCode}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setKioskTicket(null);
                  setStep(1);
                }}
                className="px-6 py-3 rounded-lg bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors"
              >
                Start New Kiosk Print
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function CampusCampaignPage() {
  const { navigateTo, campaigns } = useApp();

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen">
      {/* Hero Banner */}
      <section className="relative bg-[#151415] text-[#EDE8E0] py-16 lg:py-20 overflow-hidden border-b border-[#C8A96A]/20">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <span className="text-xs uppercase tracking-[0.22em] text-[#C8A96A] font-semibold">
              Exclusive Campus Campaign 2026
            </span>
            <h1 className="mt-2 font-serif-display text-4xl sm:text-5xl font-semibold text-white">
              CAMPUS MEMORY WEEK 2026
            </h1>
            <p className="mt-3 font-cormorant italic text-2xl text-[#D9BE87]">
              &ldquo;A Week to Celebrate Relationships Through Memories.&rdquo;
            </p>
            <p className="mt-4 text-sm sm:text-base text-[#B7AFA4] max-w-xl leading-relaxed">
              Make Your Loved Ones Feel Special. Bring together college friends, mentors, families,
              and graduating departments with our curated campus photography pavilion.
            </p>

            <div className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                "1. Create Smiles",
                "2. Preserve Memories",
                "3. Strengthen Relationships",
                "4. Build Campus Connections",
              ].map((p) => (
                <div
                  key={p}
                  className="bg-[#242224] border border-[#C8A96A]/35 rounded-lg p-3 text-xs font-medium text-[#C8A96A]"
                >
                  {p}
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigateTo("collections")}
                className="px-6 py-3 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors"
              >
                Explore All Relationship Collections
              </button>
              <button
                type="button"
                onClick={() => navigateTo("slideshow", { slideshowCategory: "campus" })}
                className="px-6 py-3 rounded-md bg-[#242224] border border-[#C8A96A]/60 text-[#EDE8E0] text-sm font-semibold hover:bg-[#C8A96A] hover:text-[#1C1B1C] transition-colors"
              >
                Create Campus Slideshow
              </button>
              <button
                type="button"
                onClick={() => navigateTo("institutional")}
                className="px-6 py-3 rounded-md border border-[#C8A96A]/45 text-[#EDE8E0] text-sm font-medium hover:bg-[#2B282B] transition-colors"
              >
                Host on Your Campus
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-[#242224] p-2.5 rounded-xl shadow-2xl border border-[#C8A96A]/50">
              <SafeImage
                src={IMAGES.campaignPoster}
                alt="Campus Memory Week 2026 Showcase"
                className="w-full h-auto rounded-lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Signature Campus & Relationship Collections */}
      <section className="py-16 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <CopperOrnament label="Signature Campus & Relationship Collections" />
          <h2 className="font-serif-display text-3xl font-semibold text-[#EDE8E0] mt-2">
            Every Campus Bond, Honoured
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {RELATIONSHIP_COLLECTIONS.map((col) => (
            <div
              key={col.slug}
              className="group bg-[#242224] rounded-xl border border-[#C8A96A]/25 hover:border-[#C8A96A] p-5 shadow-lg transition-all flex flex-col"
            >
              <div className="h-44 rounded-lg overflow-hidden mb-4 bg-[#151415]">
                <CollectionShowcaseVisual
                  photoSrc={col.image}
                  title={col.title}
                  groupCount={col.groupCount}
                />
              </div>
              <h3 className="font-serif-display text-xl font-semibold text-[#EDE8E0] group-hover:text-[#D9BE87]">
                {col.title}
              </h3>
              <p className="mt-1 text-xs italic text-[#C8A96A]">{col.subtitle}</p>
              <p className="mt-2 text-xs text-[#B7AFA4] leading-relaxed">{col.description}</p>
              <button
                type="button"
                onClick={() =>
                  navigateTo("collections", { collectionSlug: col.targetComboSlug || col.slug })
                }
                className="mt-auto pt-4 text-xs font-semibold text-[#C8A96A] hover:text-[#D9BE87] inline-flex items-center gap-1"
              >
                Customize &amp; Order <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* MBA Department Collaboration */}
        <div className="mt-14 bg-[#151415] text-[#EDE8E0] rounded-xl p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border border-[#C8A96A]/40">
          <div className="lg:col-span-7">
            <span className="text-xs uppercase tracking-[0.2em] text-[#C8A96A] font-semibold">
              Experiential Learning Track
            </span>
            <h3 className="mt-2 font-serif-display text-3xl font-semibold text-white">
              MBA Department Collaboration
            </h3>
            <p className="mt-3 text-sm text-[#B7AFA4] leading-relaxed">
              Students gain hands-on business execution experience during Campus Memory Week across
              five real-world management pillars:
            </p>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
              {[
                "Marketing & Campus Storytelling",
                "Customer Engagement & Consultation",
                "Sales & Event Management",
                "Branding & Visual Communication",
                "Entrepreneurship & Studio Operations",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2 text-[#C8A96A]">
                  <Check className="w-4 h-4 shrink-0" />
                  <span className="text-[#EDE8E0]">{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5">
            <SafeImage
              src={IMAGES.campusFriends}
              alt="MBA collaboration campus session"
              className="rounded-xl w-full h-64 object-cover border border-[#C8A96A]/45"
            />
          </div>
        </div>

        {/* Verification Governance Table */}
        <div className="mt-10 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 shadow-lg">
          <h3 className="font-serif-display text-xl font-semibold text-[#EDE8E0] mb-2">
            Campaign Promotional Claims Status
          </h3>
          <p className="text-xs text-[#B7AFA4] mb-4">
            Poster promotional badges remain flagged for business-owner verification until confirmed
            in the Admin Dashboard.
          </p>
          <div className="divide-y divide-[#C8A96A]/15 text-xs">
            {campaigns.map((c) => (
              <div key={c.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-semibold text-[#EDE8E0]">{c.title}</span>
                  <span className="text-[#B7AFA4] ml-2">— {c.tagline}</span>
                </div>
                <span
                  className={`font-semibold ${
                    c.verificationStatus === "Verified" ? "text-[#C8A96A]" : "text-[#D9BE87]"
                  }`}
                >
                  {c.verificationStatus} · {c.published ? "Published" : "Unpublished Draft"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function InstitutionalPage() {
  const { submitContactMessage } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [organization, setOrganization] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitContactMessage({
      type: "institutional",
      name,
      email,
      phone,
      organization,
      message,
    });
    setSent(true);
  };

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-12">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <CopperOrnament label="Colleges · Universities · Schools · Alumni" />
          <h1 className="font-serif-display text-3xl sm:text-5xl font-semibold text-[#EDE8E0] mt-2">
            Institutional Partnerships
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#B7AFA4]">
            Partner with MindFulAI Memories for Campus Memory Week, convocation albums, department
            chronicles, teacher appreciation collections, and MBA experiential initiatives.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-5">
            <div className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-7 shadow-lg">
              <h2 className="font-serif-display text-2xl font-semibold text-[#EDE8E0] mb-4">
                Institutional Services
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-[#EDE8E0]">
                {[
                  "Department Group Photographs",
                  "Class & Batch Portraits",
                  "Faculty Portraits & Retirements",
                  "Graduation Collections",
                  "Campus Memory Books",
                  "Student Friendship Albums",
                  "Teacher Appreciation Sets",
                  "Annual-Day & Cultural Photo Booths",
                ].map((srv) => (
                  <div key={srv} className="flex items-start gap-2">
                    <Users className="w-4 h-4 text-[#C8A96A] shrink-0 mt-0.5" />
                    <span>{srv}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#151415] text-[#EDE8E0] rounded-xl p-7 border border-[#C8A96A]/35">
              <Sparkles className="w-6 h-6 text-[#C8A96A] mb-2" />
              <h3 className="font-serif-display text-xl font-semibold text-white">
                MBA &amp; Student Ambassador Track
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#B7AFA4] leading-relaxed">
                Engage student leaders in real-world marketing, customer consultation, sales,
                event management, branding, and entrepreneurship right on campus.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-6 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-7 shadow-lg space-y-4"
          >
            <h2 className="font-serif-display text-2xl font-semibold text-[#EDE8E0]">
              Partnership &amp; Campus Proposal Request
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Coordinator / Faculty Name"
                className="px-3.5 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] placeholder:text-[#B7AFA4]/60 text-xs"
              />
              <input
                type="text"
                required
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="College / School / Department"
                className="px-3.5 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] placeholder:text-[#B7AFA4]/60 text-xs"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Official Email"
                className="px-3.5 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] placeholder:text-[#B7AFA4]/60 text-xs"
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Contact Phone"
                className="px-3.5 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] placeholder:text-[#B7AFA4]/60 text-xs"
              />
            </div>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us about expected student/faculty count, preferred dates, and whether you'd like Campus Memory Week or an Instant Photo Booth..."
              className="w-full px-3.5 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] placeholder:text-[#B7AFA4]/60 text-xs"
            />
            {sent ? (
              <div className="p-4 rounded bg-[#151415] border border-[#C8A96A]/40 text-[#C8A96A] text-xs font-medium">
                Partnership request received! Our Institutional Relations team will prepare a custom
                proposal.
              </div>
            ) : (
              <button
                type="submit"
                className="w-full py-3.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors inline-flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>Submit Partnership Enquiry</span>
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

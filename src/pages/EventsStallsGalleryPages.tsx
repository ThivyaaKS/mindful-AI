import React, { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import {
  Check,
  Clock,
  Download,
  Lock,
  MapPin,
  Phone,
  Search,
  Shield,
  ShoppingBag,
  Unlock,
} from "lucide-react";
import { CopperOrnament, SafeImage } from "../components/BrandLogo";
import { useApp } from "../context/AppContext";
import {
  EVENT_BOOTH_PACKAGES,
  IMAGES,
  ORDER_STATUS_STEPS,
} from "../data/catalogue";
import { EventGalleryRecord, OrderRecord } from "../types";

export function EventsAndBookingPage() {
  const { user, signInWithGoogle, createBooking, pushToast } = useApp();

  const [name, setName] = useState(user?.displayName || "");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(user?.email || "");
  const [eventCategory, setEventCategory] = useState("College Culturals");
  const [packageTier, setPackageTier] = useState<"Basic" | "Standard" | "Premium" | "Custom">("Standard");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [expectedCrowd, setExpectedCrowd] = useState(250);
  const [stallDurationHours, setStallDurationHours] = useState(5);
  const [photographerCount, setPhotographerCount] = useState(2);
  const [instantPrinting, setInstantPrinting] = useState(true);
  const [customizationNotes, setCustomizationNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const eventTypes = [
    "College Culturals",
    "College Symposiums",
    "School Annual Days",
    "Weddings",
    "Receptions",
    "Birthday Parties",
    "Corporate Events",
    "Exhibitions",
    "Music Concerts",
    "Celebrity Meet-and-Greet",
    "Festivals",
    "Private Parties",
    "Public Celebrations",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      pushToast("info", "Please sign in with Google to track and manage your event booking.");
      await signInWithGoogle();
      return;
    }
    setSubmitting(true);
    try {
      const bookingRef = `EV-${Math.floor(100000 + Math.random() * 900000)}`;
      await createBooking({
        bookingRef,
        customerUid: user.uid,
        name: name || user.displayName || "Event Host",
        phone,
        email: email || user.email || "",
        eventCategory,
        packageTier,
        eventDate,
        location,
        expectedCrowd: Number(expectedCrowd),
        stallDurationHours: Number(stallDurationHours),
        photographerCount: Number(photographerCount),
        instantPrinting,
        customizationNotes,
        status: "Requested",
        createdAt: new Date().toISOString(),
      });
      setConfirmedRef(bookingRef);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-12">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Banner */}
        <div className="bg-[#151415] text-[#EDE8E0] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-[#C8A96A]/40 shadow-xl">
          <div className="lg:col-span-6 min-h-[280px]">
            <SafeImage
              src={IMAGES.eventBooth}
              alt="MindFulAI Memories Event Photo Booth"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center">
            <span className="text-xs uppercase tracking-[0.2em] text-[#C8A96A] font-semibold">
              Event Photography &amp; Instant Photo Booths
            </span>
            <h1 className="mt-2 font-serif-display text-3xl sm:text-4xl font-semibold text-white">
              Bring a Luxury Photo Pavilion to Your Celebration
            </h1>
            <p className="mt-3 text-sm text-[#B7AFA4] leading-relaxed">
              From college fests and convocation galas to weddings, corporate summits, and private
              milestone parties — complete with instant Polaroid/strip prints and private QR
              galleries.
            </p>
          </div>
        </div>

        {/* Packages */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {EVENT_BOOTH_PACKAGES.map((pkg) => (
            <div
              key={pkg.tier}
              onClick={() => setPackageTier(pkg.tier)}
              className={`cursor-pointer rounded-xl p-6 border transition-all flex flex-col ${
                packageTier === pkg.tier
                  ? "bg-[#151415] text-[#EDE8E0] border-[#C8A96A] shadow-[0_12px_36px_rgba(200,169,106,0.16)]"
                  : "bg-[#242224] text-[#EDE8E0] border-[#C8A96A]/25 hover:border-[#C8A96A]/65"
              }`}
            >
              <div className="text-[11px] uppercase tracking-wider text-[#C8A96A] font-semibold">
                {pkg.tier} Package
              </div>
              <h2 className="mt-1 font-serif-display text-xl font-semibold text-white">
                {pkg.name}
              </h2>
              <div className="mt-2 text-xs text-[#B7AFA4]">
                {pkg.duration} · {pkg.staff}
              </div>
              <ul className="mt-4 space-y-1.5 text-xs flex-1 text-[#EDE8E0]/90">
                {pkg.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#C8A96A] shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 pt-3 border-t border-[#C8A96A]/25 text-xs font-semibold text-[#C8A96A]">
                {pkg.priceLabel}
              </div>
            </div>
          ))}
        </div>

        {/* Booking Form */}
        <div className="mt-12 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-7 sm:p-10 shadow-xl max-w-4xl mx-auto">
          <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#EDE8E0] mb-2">
            Book an Instant Photo Booth
          </h2>
          <p className="text-xs text-[#B7AFA4] mb-6">
            Selected Package: <strong className="text-[#C8A96A]">{packageTier}</strong> · Admin
            reviews schedule, assigns photographers, and confirms pricing.
          </p>

          {confirmedRef ? (
            <div className="p-6 rounded-xl bg-[#151415] border border-[#C8A96A]/45 text-[#EDE8E0] text-center space-y-3">
              <div className="text-xs uppercase tracking-widest text-[#C8A96A]">
                Booking Request Recorded
              </div>
              <div className="font-serif-display text-2xl font-semibold">
                Reference: {confirmedRef}
              </div>
              <p className="text-xs text-[#B7AFA4]">
                Track approval &amp; photographer assignment anytime from your Customer Dashboard.
              </p>
              <button
                type="button"
                onClick={() => setConfirmedRef(null)}
                className="px-5 py-2 rounded bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87]"
              >
                Submit Another Event
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Full Name"
                  className="px-3.5 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] placeholder:text-[#B7AFA4]/60 text-xs"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="px-3.5 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] placeholder:text-[#B7AFA4]/60 text-xs"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="px-3.5 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] placeholder:text-[#B7AFA4]/60 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-[#C8A96A] mb-1">
                    Event Category
                  </label>
                  <select
                    value={eventCategory}
                    onChange={(e) => setEventCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                  >
                    {eventTypes.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#C8A96A] mb-1">
                    Event Date
                  </label>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#C8A96A] mb-1">
                    Venue / City
                  </label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Auditorium / City"
                    className="w-full px-3.5 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] placeholder:text-[#B7AFA4]/60 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-[#C8A96A] mb-1">
                    Expected Crowd
                  </label>
                  <input
                    type="number"
                    min={20}
                    value={expectedCrowd}
                    onChange={(e) => setExpectedCrowd(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#C8A96A] mb-1">
                    Stall Duration (Hours)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={stallDurationHours}
                    onChange={(e) => setStallDurationHours(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#C8A96A] mb-1">
                    Photographers Needed
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={photographerCount}
                    onChange={(e) => setPhotographerCount(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs tabular-nums"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-[#EDE8E0] cursor-pointer">
                <input
                  type="checkbox"
                  checked={instantPrinting}
                  onChange={(e) => setInstantPrinting(e.target.checked)}
                  className="accent-[#C8A96A]"
                />
                <span>Include On-Site Instant Printing (Polaroids, Strips &amp; Frames)</span>
              </label>

              <textarea
                rows={3}
                value={customizationNotes}
                onChange={(e) => setCustomizationNotes(e.target.value)}
                placeholder="Custom backdrop themes, event logo stamp, or album requirements..."
                className="w-full px-3.5 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] placeholder:text-[#B7AFA4]/60 text-xs"
              />

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors disabled:opacity-50"
              >
                {submitting
                  ? "Submitting Booking..."
                  : user
                  ? "Submit Event Booth Booking"
                  : "Sign in with Google & Submit Booking"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function StallsLocatorPage() {
  const { stalls, navigateTo } = useApp();
  const [cityFilter, setCityFilter] = useState("All");
  const [venueFilter, setVenueFilter] = useState("All");
  const [queryText, setQueryText] = useState("");
  const [selectedStallId, setSelectedStallId] = useState(stalls[0]?.id || "");

  const cities = useMemo(
    () => ["All", ...Array.from(new Set(stalls.map((s) => s.city)))],
    [stalls]
  );
  const venues = useMemo(
    () => ["All", ...Array.from(new Set(stalls.map((s) => s.venueType)))],
    [stalls]
  );

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return stalls
      .filter((s) => s.active)
      .filter((s) => cityFilter === "All" || s.city === cityFilter)
      .filter((s) => venueFilter === "All" || s.venueType === venueFilter)
      .filter(
        (s) =>
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.area.toLowerCase().includes(q) ||
          s.city.toLowerCase().includes(q)
      );
  }, [stalls, cityFilter, venueFilter, queryText]);

  const activeStall = filtered.find((s) => s.id === selectedStallId) || filtered[0];

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-12">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <CopperOrnament label="Physical Photography Pavilions" />
          <h1 className="font-serif-display text-3xl sm:text-5xl font-semibold text-[#EDE8E0] mt-2">
            Find Our Stalls &amp; Pickup Studios
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#B7AFA4]">
            Visit a MindFulAI Memories pavilion across colleges, malls, exhibition centres, and
            flagship studios. Sample entries are clearly marked until live locations are updated by
            the business owner.
          </p>
        </div>

        {/* Search & Filter */}
        <div className="mt-8 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-4 flex flex-col md:flex-row gap-3 shadow-lg">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#C8A96A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Search by city, campus, mall, or area..."
              className="w-full pl-9 pr-3 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] placeholder:text-[#B7AFA4]/60 text-xs"
            />
          </div>
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="px-3 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                City: {c}
              </option>
            ))}
          </select>
          <select
            value={venueFilter}
            onChange={(e) => setVenueFilter(e.target.value)}
            className="px-3 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
          >
            {venues.map((v) => (
              <option key={v} value={v}>
                Venue: {v}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Map Canvas */}
          <div className="lg:col-span-5 bg-[#151415] text-[#EDE8E0] rounded-xl p-6 border border-[#C8A96A]/40 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <span className="font-serif-display text-lg font-semibold text-[#C8A96A]">
                Interactive Stall Map
              </span>
              <span className="text-[11px] text-[#B7AFA4]">
                {filtered.length} location(s) shown
              </span>
            </div>

            <div className="relative h-72 rounded-lg bg-[#242224] border border-[#C8A96A]/30 overflow-hidden">
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, #C8A96A 1px, transparent 1px), linear-gradient(to bottom, #C8A96A 1px, transparent 1px)",
                  backgroundSize: "36px 36px",
                }}
              />
              {filtered.map((st) => {
                const selected = activeStall?.id === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSelectedStallId(st.id)}
                    style={{ left: `${st.mapCoords.x}%`, top: `${st.mapCoords.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-md text-[11px] font-semibold flex items-center gap-1 shadow-lg transition-transform ${
                      selected
                        ? "bg-[#C8A96A] text-[#1C1B1C] scale-110 z-10"
                        : "bg-[#1C1B1C] text-[#EDE8E0] border border-[#C8A96A]/40 hover:scale-105"
                    }`}
                  >
                    <MapPin className="w-3 h-3" />
                    <span>{st.city}</span>
                  </button>
                );
              })}
            </div>

            {activeStall && (
              <div className="mt-5 p-4 rounded-lg bg-[#242224] border border-[#C8A96A]/30 space-y-2 text-xs">
                <div className="font-serif-display text-base font-semibold text-[#C8A96A]">
                  {activeStall.name}
                </div>
                <div className="text-[#EDE8E0]">{activeStall.address}</div>
                <div className="text-[#B7AFA4]">
                  Hours: {activeStall.hours} · {activeStall.phone}
                </div>
                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => navigateTo("tracking")}
                    className="px-3.5 py-2 rounded bg-[#C8A96A] text-[#1C1B1C] font-semibold hover:bg-[#D9BE87]"
                  >
                    Check Pickup Here
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Stall Directory Cards */}
          <div className="lg:col-span-7 space-y-4">
            {filtered.map((st) => (
              <div
                key={st.id}
                onClick={() => setSelectedStallId(st.id)}
                className={`cursor-pointer bg-[#242224] rounded-xl border p-5 shadow-lg flex flex-col sm:flex-row gap-5 transition-all ${
                  activeStall?.id === st.id
                    ? "border-[#C8A96A] ring-1 ring-[#C8A96A]"
                    : "border-[#C8A96A]/25 hover:border-[#C8A96A]/65"
                }`}
              >
                <div className="sm:w-44 aspect-[4/3] rounded-lg overflow-hidden bg-[#151415] shrink-0">
                  <SafeImage src={st.image} alt={st.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] uppercase tracking-wider text-[#C8A96A] font-semibold">
                      {st.venueType} · {st.city}
                    </span>
                    {st.isSample && (
                      <span className="text-[11px] font-medium text-[#B7AFA4]">
                        Sample Directory Entry
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 font-serif-display text-xl font-semibold text-[#EDE8E0]">
                    {st.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#B7AFA4]">{st.address}</p>
                  <p className="mt-2 text-xs text-[#EDE8E0]">
                    <strong className="text-[#C8A96A]">Services:</strong> {st.services}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#B7AFA4]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#C8A96A]" /> {st.hours}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-[#C8A96A]" /> {st.phone}
                    </span>
                    {st.pickupAvailable && (
                      <span className="text-[#C8A96A] font-semibold">✓ Pickup Counter Ready</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function QrGalleryPage() {
  const { galleries, addToCart, pushToast } = useApp();
  const [selectedGalleryId, setSelectedGalleryId] = useState(galleries[0]?.id || "");
  const [passcodeInput, setPasscodeInput] = useState("");
  const [unlockedMap, setUnlockedMap] = useState<Record<string, boolean>>({});
  const [consentChecked, setConsentChecked] = useState<Record<string, boolean>>({});
  const [qrMap, setQrMap] = useState<Record<string, string>>({});

  const activeGallery: EventGalleryRecord | undefined =
    galleries.find((g) => g.id === selectedGalleryId) || galleries[0];

  useEffect(() => {
    galleries.forEach(async (gal) => {
      if (!qrMap[gal.id]) {
        const url = await QRCode.toDataURL(
          `${window.location.origin}/#/qr-gallery?code=${gal.eventCode}`
        );
        setQrMap((prev) => ({ ...prev, [gal.id]: url }));
      }
    });
  }, [galleries, qrMap]);

  const isUnlocked =
    activeGallery &&
    (!activeGallery.isPrivate || Boolean(unlockedMap[activeGallery.id])) &&
    Boolean(consentChecked[activeGallery.id]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGallery) return;
    if (activeGallery.isPrivate && passcodeInput.trim() !== activeGallery.passcode) {
      pushToast("error", "Incorrect event passcode. Private event photos remain protected.");
      return;
    }
    setUnlockedMap((prev) => ({ ...prev, [activeGallery.id]: true }));
    setConsentChecked((prev) => ({ ...prev, [activeGallery.id]: true }));
    pushToast("success", `Unlocked "${activeGallery.eventName}" gallery.`);
  };

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-12">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <CopperOrnament label="Privacy-Controlled Event Access" />
          <h1 className="font-serif-display text-3xl sm:text-5xl font-semibold text-[#EDE8E0] mt-2">
            Event QR Photo Gallery
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#B7AFA4]">
            Scan your event QR code, verify private passcode &amp; consent, select your favourite
            moments, and order instant frames or Polaroid prints.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Event List + QR Codes */}
          <div className="lg:col-span-4 space-y-4">
            {galleries.map((gal) => (
              <div
                key={gal.id}
                onClick={() => setSelectedGalleryId(gal.id)}
                className={`cursor-pointer bg-[#242224] rounded-xl border p-5 shadow-lg transition-all ${
                  activeGallery?.id === gal.id
                    ? "border-[#C8A96A] ring-1 ring-[#C8A96A]"
                    : "border-[#C8A96A]/25 hover:border-[#C8A96A]/65"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#C8A96A]">
                      {gal.isPrivate ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                      <span>{gal.isPrivate ? "Private Passcode" : "Public Event"}</span>
                    </div>
                    <h2 className="mt-1 font-serif-display text-lg font-semibold text-[#EDE8E0]">
                      {gal.eventName}
                    </h2>
                    <p className="text-xs text-[#B7AFA4] mt-0.5">
                      Code: <strong className="tabular-nums text-[#EDE8E0]">{gal.eventCode}</strong> ·{" "}
                      {gal.eventDate}
                    </p>
                  </div>
                  {qrMap[gal.id] && (
                    <img
                      src={qrMap[gal.id]}
                      alt={`QR for ${gal.eventName}`}
                      className="w-16 h-16 rounded border border-[#C8A96A]/40 shrink-0 bg-white p-0.5"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Gallery Viewport */}
          <div className="lg:col-span-8 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 sm:p-8 shadow-xl">
            {activeGallery && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#C8A96A]/20">
                  <div>
                    <h2 className="font-serif-display text-2xl font-semibold text-[#EDE8E0]">
                      {activeGallery.eventName}
                    </h2>
                    <p className="text-xs text-[#B7AFA4]">
                      Venue: {activeGallery.venue} · Expires: {activeGallery.expiresAt}
                    </p>
                  </div>
                  <div className="text-xs font-medium text-[#C8A96A]">
                    {activeGallery.downloadAllowed ? "Downloads Enabled" : "View & Print Only"}
                  </div>
                </div>

                {!isUnlocked ? (
                  <form onSubmit={handleUnlock} className="max-w-md mx-auto py-12 space-y-4">
                    <div className="w-12 h-12 rounded-full bg-[#151415] border border-[#C8A96A]/50 text-[#C8A96A] flex items-center justify-center mx-auto">
                      <Shield className="w-6 h-6" />
                    </div>
                    <h3 className="font-serif-display text-xl font-semibold text-[#EDE8E0] text-center">
                      {activeGallery.isPrivate
                        ? "Private Event Verification Required"
                        : "Confirm Guest Gallery Consent"}
                    </h3>
                    {activeGallery.isPrivate && (
                      <>
                        <p className="text-xs text-center text-[#B7AFA4]">
                          Private event photos are never publicly exposed without verification.
                          (Sample demo passcode: <code className="font-semibold text-[#C8A96A]">MEMORIES26</code>)
                        </p>
                        <input
                          type="password"
                          required
                          value={passcodeInput}
                          onChange={(e) => setPasscodeInput(e.target.value)}
                          placeholder="Enter Event Passcode"
                          className="w-full px-4 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-sm"
                        />
                      </>
                    )}
                    <label className="flex items-start gap-2 text-xs text-[#B7AFA4] cursor-pointer">
                      <input
                        type="checkbox"
                        required
                        checked={Boolean(consentChecked[activeGallery.id])}
                        onChange={(e) =>
                          setConsentChecked((p) => ({
                            ...p,
                            [activeGallery.id]: e.target.checked,
                          }))
                        }
                        className="accent-[#C8A96A] mt-0.5"
                      />
                      <span>
                        I confirm I am an invited guest/participant of this event and respect
                        participant photo privacy.
                      </span>
                    </label>
                    <button
                      type="submit"
                      className="w-full py-3 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors"
                    >
                      Open Event Gallery
                    </button>
                  </form>
                ) : (
                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {activeGallery.samplePhotos.map((ph) => (
                      <div
                        key={ph.id}
                        className="rounded-xl border border-[#C8A96A]/25 overflow-hidden bg-[#2B282B]"
                      >
                        <div className="aspect-[4/3] overflow-hidden">
                          <SafeImage
                            src={ph.image}
                            alt={ph.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-4 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-serif-display text-base font-semibold text-[#EDE8E0]">
                              {ph.title}
                            </div>
                            <div className="text-[11px] text-[#B7AFA4]">
                              {ph.tags.join(" · ")}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {activeGallery.downloadAllowed && (
                              <a
                                href={ph.image}
                                download={`${ph.id}.jpg`}
                                className="p-2 rounded bg-[#1C1B1C] border border-[#C8A96A]/35 text-[#EDE8E0] hover:border-[#C8A96A]"
                                aria-label="Download photo"
                              >
                                <Download className="w-3.5 h-3.5 text-[#C8A96A]" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                addToCart({
                                  itemId: "prod-frame-12x8",
                                  name: `Event Print — ${ph.title} (12×8 Frame)`,
                                  category: "Event QR Gallery Print",
                                  unitPrice: 399,
                                  quantity: 1,
                                  selectedSize: "12 × 8 Frame",
                                  image: ph.image,
                                });
                              }}
                              className="px-3 py-2 rounded bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold inline-flex items-center gap-1 hover:bg-[#D9BE87] transition-colors"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" /> Order ₹399
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function OrderTrackingAndPickupPage({ mode = "tracking" }: { mode?: "tracking" | "studio" | "stall" }) {
  const { orders, user, signInWithGoogle, selectedOrderRefForTracking, stalls } = useApp();
  const [phoneInput, setPhoneInput] = useState("");
  const [refInput, setRefInput] = useState(selectedOrderRefForTracking || "");
  const [verifiedOrder, setVerifiedOrder] = useState<OrderRecord | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const handleVerifiedLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    if (!user) {
      setLookupError("Please sign in with Google first to securely verify and retrieve your order.");
      return;
    }
    const cleanPhone = phoneInput.replace(/\D/g, "");
    const cleanRef = refInput.trim().toUpperCase();
    const match = orders.find(
      (o) =>
        o.orderRef.toUpperCase() === cleanRef &&
        o.customerPhone.replace(/\D/g, "").endsWith(cleanPhone.slice(-8)) &&
        cleanPhone.length >= 6
    );
    if (!match) {
      setVerifiedOrder(null);
      setLookupError(
        "No matching order found for that Order Reference and registered phone number on your account."
      );
      return;
    }
    setVerifiedOrder(match);
  };

  const activeOrder = verifiedOrder || orders[0] || null;
  const activeStepIdx = activeOrder ? ORDER_STATUS_STEPS.indexOf(activeOrder.status) : -1;

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <CopperOrnament
            label={
              mode === "studio"
                ? "Studio Collection"
                : mode === "stall"
                ? "Event Stall Collection"
                : "Live Fulfilment & Pickup"
            }
          />
          <h1 className="font-serif-display text-3xl sm:text-5xl font-semibold text-[#EDE8E0] mt-2">
            {mode === "studio"
              ? "Studio Pickup Portal"
              : mode === "stall"
              ? "Event Stall Pickup"
              : "Order Tracking & Pickup Lookup"}
          </h1>
          <p className="mt-3 text-sm text-[#B7AFA4]">
            Verify your registered mobile number and Order Reference to access live production
            status and pickup codes. Other customers&apos; orders are never exposed.
          </p>
        </div>

        {/* Verified Phone + Order Reference Lookup */}
        <div className="mt-10 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 sm:p-8 shadow-xl">
          {!user ? (
            <div className="text-center py-6 space-y-3">
              <p className="text-sm text-[#B7AFA4]">
                Sign in with your account to verify your mobile number and view live order tracking.
              </p>
              <button
                type="button"
                onClick={signInWithGoogle}
                className="px-6 py-3 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors"
              >
                Sign in with Google
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleVerifiedLookup}
              className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
            >
              <div>
                <label className="block text-xs font-semibold text-[#C8A96A] mb-1">
                  Registered Mobile Number
                </label>
                <input
                  type="tel"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full px-3.5 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#C8A96A] mb-1">
                  Order Reference
                </label>
                <input
                  type="text"
                  required
                  value={refInput}
                  onChange={(e) => setRefInput(e.target.value)}
                  placeholder="e.g. MM-104829"
                  className="w-full px-3.5 py-2.5 rounded border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-xs"
                />
              </div>
              <button
                type="submit"
                className="py-2.5 px-5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
              >
                Verify &amp; Retrieve Order
              </button>
            </form>
          )}
          {lookupError && <p className="mt-3 text-xs text-red-400">{lookupError}</p>}
        </div>

        {/* Visual Tracking Timeline */}
        {activeOrder ? (
          <div className="mt-8 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-6 sm:p-8 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#C8A96A]/20">
              <div>
                <span className="text-xs uppercase tracking-wider text-[#C8A96A] font-semibold">
                  Order Reference · {activeOrder.orderRef}
                </span>
                <h2 className="font-serif-display text-2xl font-semibold text-[#EDE8E0] mt-1">
                  Status: {activeOrder.status}
                </h2>
                <p className="text-xs text-[#B7AFA4] mt-1">
                  Fulfilment: {activeOrder.fulfillmentLocation} ·{" "}
                  {activeOrder.pickupSlot || "Standard Schedule"}
                </p>
              </div>
              <div className="bg-[#151415] border border-[#C8A96A]/45 text-[#EDE8E0] px-5 py-3 rounded-lg text-right tabular-nums">
                <div className="text-[11px] text-[#C8A96A] uppercase">Pickup Code</div>
                <div className="text-xl font-bold">{activeOrder.pickupCode}</div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {ORDER_STATUS_STEPS.map((st, idx) => {
                const done = activeStepIdx >= idx;
                return (
                  <div
                    key={st}
                    className={`p-3 rounded-lg border text-xs ${
                      done
                        ? "bg-[#151415] text-[#EDE8E0] border-[#C8A96A]"
                        : "bg-[#2B282B] text-[#B7AFA4] border-[#C8A96A]/15"
                    }`}
                  >
                    <div className="font-semibold tabular-nums mb-1 text-[#C8A96A]">
                      {String(idx + 1).padStart(2, "0")}
                    </div>
                    <div>{st}</div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mt-8 bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-8 text-center text-sm text-[#B7AFA4]">
            No orders found on this account yet. Place an order in the Store or Studio to see live
            tracking here.
          </div>
        )}

        {/* Pickup Locations Reference */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
          {stalls.slice(0, 2).map((st) => (
            <div key={st.id} className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 p-5">
              <div className="text-xs font-semibold text-[#C8A96A]">{st.venueType}</div>
              <h3 className="font-serif-display text-lg font-semibold text-[#EDE8E0]">{st.name}</h3>
              <p className="text-xs text-[#B7AFA4] mt-1">{st.address}</p>
              <p className="text-xs text-[#EDE8E0] mt-2 font-medium">Hours: {st.hours}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

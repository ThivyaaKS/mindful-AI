import React, { useState } from "react";
import {
  Camera,
  CheckCircle2,
  ChevronDown,
  Clock,
  Heart,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { CopperOrnament, SafeImage } from "../components/BrandLogo";
import { useApp } from "../context/AppContext";
import { IMAGES } from "../data/catalogue";

export function AboutAndStoryPage() {
  const { navigateTo } = useApp();

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen">
      {/* Editorial Hero */}
      <section className="relative bg-[#151415] text-[#EDE8E0] overflow-hidden border-b border-[#C8A96A]/20">
        <div className="absolute inset-0 opacity-25">
          <SafeImage
            src={IMAGES.familyPortrait}
            alt="MindFulAI Memories studio family heirloom story"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#151415]/80 via-[#151415]/85 to-[#1C1B1C]" />
        <div className="relative max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <CopperOrnament label="Our Philosophy & Craft" />
          <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#EDE8E0] mt-4">
            Creating Smiles. Preserving Relationships.
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-base sm:text-lg text-[#B7AFA4] leading-relaxed">
            Every picture holds an irreplaceable chapter — a parent&apos;s quiet pride, a late-night
            campus laugh, a teacher&apos;s lasting guidance. MindFulAI Memories transforms fleeting
            phone captures into heirloom photography products crafted to endure for generations.
          </p>
        </div>
      </section>

      {/* Core Story & Pillars */}
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="rounded-xl overflow-hidden shadow-xl border border-[#C8A96A]/35 bg-[#242224]">
            <SafeImage
              src={IMAGES.albumsFrames}
              alt="Handcrafted MindFulAI Memories albums and frames"
              className="w-full h-[380px] object-cover"
            />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#C8A96A] font-semibold">
              Why MindFulAI Memories
            </p>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#EDE8E0] mt-2">
              Your phone stores photos. We preserve relationships.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#B7AFA4] leading-relaxed">
              Modern cameras capture thousands of moments every month, yet the ones that truly
              shape our lives rarely leave a crowded gallery folder. MindFulAI Memories bridges
              studio craftsmanship with thoughtful gifting — combining archival photo books,
              gold-accented wooden frames, instant Polaroid packs, cinematic slideshows, and guided
              Campus Memory Week experiences.
            </p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  title: "Archival Finish",
                  desc: "Color-calibrated studio printing with protective matte & moisture-resistant coats.",
                },
                {
                  title: "Relationship-First Curation",
                  desc: "Dedicated combos for Family, Dad, Mom, Teachers, Best Friends & Campus Gangs.",
                },
                {
                  title: "Studio, Campus & Home",
                  desc: "Order online, customize live on canvas, visit a campus stall, or collect at our studio.",
                },
                {
                  title: "Privacy & Trust",
                  desc: "Customer uploads stay tied exclusively to your order and private event galleries.",
                },
              ].map((pillar) => (
                <div
                  key={pillar.title}
                  className="bg-[#242224] p-4 rounded-lg border border-[#C8A96A]/25 shadow-sm"
                >
                  <h3 className="font-serif-display text-base font-semibold text-[#C8A96A]">
                    {pillar.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#B7AFA4] leading-relaxed">{pillar.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 4 Campaign Values */}
        <div className="mt-16 bg-[#151415] text-[#EDE8E0] rounded-2xl p-8 sm:p-12 border border-[#C8A96A]/35 shadow-2xl">
          <div className="text-center max-w-2xl mx-auto">
            <CopperOrnament label="The Four Memory Promises" />
            <h3 className="font-serif-display text-3xl font-semibold text-[#C8A96A] mt-2">
              Every Picture Has a Story. Let&apos;s Make It Last Forever.
            </h3>
          </div>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Sparkles, title: "Create Smiles", copy: "Joyful studio & campus experiences built around genuine emotion." },
              { icon: Camera, title: "Preserve Memories", copy: "Archival prints, frames, and albums engineered against fading." },
              { icon: Heart, title: "Strengthen Relationships", copy: "Thoughtful keepsakes crafted to honor the people who matter most." },
              { icon: ShieldCheck, title: "Build Campus Connections", copy: "Collaborative student showcases, MBA experiential booths & faculty legacies." },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-[#242224] border border-[#C8A96A]/25 rounded-xl p-5"
                >
                  <Icon className="w-6 h-6 text-[#C8A96A] mb-3" />
                  <h4 className="font-serif-display text-lg font-semibold text-[#EDE8E0]">
                    {item.title}
                  </h4>
                  <p className="mt-1.5 text-xs text-[#B7AFA4] leading-relaxed">{item.copy}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => navigateTo("shop")}
              className="px-6 py-3 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors"
            >
              Explore Memory Products
            </button>
            <button
              type="button"
              onClick={() => navigateTo("campus-campaign")}
              className="px-6 py-3 rounded-md border border-[#C8A96A]/60 text-[#EDE8E0] text-sm font-medium hover:bg-[#2B282B] transition-colors"
            >
              View Campus Memory Week
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export function ContactPage() {
  const { submitContactMessage, user, userProfile } = useApp();
  const [name, setName] = useState(userProfile?.displayName || user?.displayName || "");
  const [email, setEmail] = useState(userProfile?.email || user?.email || "");
  const [phone, setPhone] = useState(userProfile?.phone || "");
  const [topic, setTopic] = useState("Custom Order & Pricing Inquiry");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !message.trim()) return;
    setSubmitting(true);
    try {
      await submitContactMessage({
        type: "contact",
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        message: `[${topic}] ${message.trim()}`,
      });
      setSent(true);
      setMessage("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-14">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <CopperOrnament label="Studio Concierge" />
          <h1 className="font-serif-display text-4xl font-semibold text-[#EDE8E0] mt-3">
            Contact MindFulAI Memories
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#B7AFA4]">
            Reach out for Suitcase-Type Albums, Journey Book quotes, Campus Memory Week invitations,
            bulk institutional orders, or order assistance.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Studio Contact Cards */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-[#151415] text-[#EDE8E0] rounded-xl p-6 border border-[#C8A96A]/35 shadow-xl">
              <h2 className="font-serif-display text-2xl font-semibold text-[#C8A96A]">
                Studio Concierge Desk
              </h2>
              <p className="mt-2 text-xs text-[#B7AFA4] leading-relaxed">
                Available for custom mixing sheets, relationship combo guidance, event photo booths,
                and campus pavilion bookings.
              </p>
              <div className="mt-6 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#C8A96A] mt-1 shrink-0" />
                  <div>
                    <div className="font-medium text-[#EDE8E0]">Concierge Email</div>
                    <div className="text-xs text-[#B7AFA4]">concierge@mindfulaimemories.studio</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#C8A96A] mt-1 shrink-0" />
                  <div>
                    <div className="font-medium text-[#EDE8E0]">Studio &amp; Pickup Verification</div>
                    <div className="text-xs text-[#B7AFA4]">
                      Live order lookup &amp; pickup slot support via Tracking Portal
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#C8A96A] mt-1 shrink-0" />
                  <div>
                    <div className="font-medium text-[#EDE8E0]">Studios, Malls &amp; Campuses</div>
                    <div className="text-xs text-[#B7AFA4]">
                      Operational pickup desks and Campus Memory Week pop-up pavilions
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#C8A96A] mt-1 shrink-0" />
                  <div>
                    <div className="font-medium text-[#EDE8E0]">Estimated Studio Turnaround</div>
                    <div className="text-xs text-[#B7AFA4]">
                      Instant Polaroids &amp; Studio Kiosk prints same-day; framed albums &amp; keepsakes
                      24–72 hrs (subject to custom volume)
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Inquiry Form */}
          <div className="lg:col-span-3 bg-[#242224] rounded-xl p-6 sm:p-8 border border-[#C8A96A]/25 shadow-xl">
            {sent ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="w-12 h-12 text-[#C8A96A] mx-auto mb-3" />
                <h3 className="font-serif-display text-2xl font-semibold text-[#EDE8E0]">
                  Message Received
                </h3>
                <p className="mt-2 text-sm text-[#B7AFA4] max-w-md mx-auto">
                  Thank you for writing to MindFulAI Memories. Your inquiry has been logged in our
                  studio concierge queue.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-6 px-5 py-2.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h3 className="font-serif-display text-2xl font-semibold text-[#EDE8E0]">
                  Send a Studio Inquiry
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#C8A96A] mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-3.5 py-2.5 rounded-md border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-sm focus:outline-none focus:border-[#C8A96A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#C8A96A] mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-md border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-sm focus:outline-none focus:border-[#C8A96A]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#C8A96A] mb-1">
                      Phone / WhatsApp (Optional)
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-md border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-sm focus:outline-none focus:border-[#C8A96A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#C8A96A] mb-1">
                      Inquiry Topic
                    </label>
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-md border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-sm focus:outline-none focus:border-[#C8A96A]"
                    >
                      <option>Custom Order &amp; Pricing Inquiry</option>
                      <option>Suitcase-Type Album / Mixing Sheets Quote</option>
                      <option>Campus Memory Week / Institutional Partnership</option>
                      <option>Event Photo Booth Booking</option>
                      <option>Order Status or Pickup Verification</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#C8A96A] mb-1">
                    Message
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your photo count, album preference, campus/event date, or order reference..."
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-sm focus:outline-none focus:border-[#C8A96A]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-sm font-semibold hover:bg-[#D9BE87] transition-colors disabled:opacity-50"
                >
                  {submitting ? "Sending Inquiry..." : "Submit to Studio Concierge"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const FAQ_ITEMS = [
  {
    q: "How do I choose between A4, A3 Premium, and Signature albums?",
    a: "A4 albums (from ₹2,499 for 80 photos) offer a refined coffee-table footprint ideal for personal gifts and campus trips. A3 Premium (from ₹3,499) provides larger double-spread visibility for family reunions, while Signature (from ₹3,999) delivers flagship archival thickness, luxury presentation finishes, and extra spread depth.",
  },
  {
    q: "Are Suitcase-Type Albums, Journey Books, and Mixing Sheets customizable?",
    a: "Yes. Suitcase-Type Albums, Journey Book / Magazine Printing, and Mixing Sheets Printing require bespoke sheet count and cover specification, so they are listed as Contact for Price in our catalogue. Use the Inquiry form or Album Designer to request an exact studio quote.",
  },
  {
    q: "How does Free Delivery vs. Studio / Stall Pickup work?",
    a: "All verified orders include Order Reference + Pickup Code generation. You can choose Home Delivery, Free Delivery (on eligible combo/minimum thresholds), Studio Collection, or Campus/Mall Stall Pickup, and check readiness anytime inside the Order Tracking & Pickup portal.",
  },
  {
    q: "Are Campus Memory Week photo stalls open for MBA & Student collaborations?",
    a: "Yes! Our Campus Memory Week campaign includes experiential learning collaborations with college clubs and MBA departments covering Marketing, Customer Engagement, Sales & Event Management, Branding, and Entrepreneurship.",
  },
  {
    q: "Are event QR photo galleries private?",
    a: "Every Event QR Gallery supports private passcode access, download controls, and expiration dates configurable by the event organizer and admin team.",
  },
  {
    q: "What happens if I want to edit my photos before printing?",
    a: "Open our built-in Online Photo Studio before checkout to crop, rotate, apply luxury studio filters, add Polaroid or wooden frames, apply Campus stamps, and export high-resolution previews directly into your order.",
  },
];

export function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const { navigateTo } = useApp();

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-14">
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <CopperOrnament label="Help Center" />
          <h1 className="font-serif-display text-4xl font-semibold text-[#EDE8E0] mt-3">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#B7AFA4]">
            Clear answers about albums, relationship combos, studio pickups, event QR galleries,
            and custom printing.
          </p>
        </div>

        <div className="mt-10 space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className="bg-[#242224] rounded-xl border border-[#C8A96A]/25 overflow-hidden shadow-lg"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left"
                >
                  <span className="font-serif-display text-lg font-semibold text-[#EDE8E0]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#C8A96A] shrink-0 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-[#B7AFA4] leading-relaxed border-t border-[#C8A96A]/15 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-12 bg-[#242224] rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 border border-[#C8A96A]/35">
          <div>
            <h3 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
              Still have a custom photography question?
            </h3>
            <p className="text-xs sm:text-sm text-[#B7AFA4] mt-1">
              Consult our studio desk or explore the full pricing catalogue.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigateTo("pricing")}
              className="px-4 py-2.5 rounded-md border border-[#C8A96A]/55 text-[#EDE8E0] text-xs font-semibold hover:bg-[#2B282B] transition-colors"
            >
              View Pricing Catalogue
            </button>
            <button
              type="button"
              onClick={() => navigateTo("contact")}
              className="px-4 py-2.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] transition-colors"
            >
              Contact Concierge
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PrivacyPolicyPage() {
  const { submitContactMessage, user } = useApp();
  const [reqEmail, setReqEmail] = useState(user?.email || "");
  const [reqNotes, setReqNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleDeletionRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqEmail.trim()) return;
    await submitContactMessage({
      type: "deletion_request",
      email: reqEmail.trim(),
      message: reqNotes.trim() || "Requesting permanent deletion of stored customer photos and designs.",
    });
    setSubmitted(true);
    setReqNotes("");
  };

  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-14">
      <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8">
        <CopperOrnament label="Trust & Data Protection" />
        <h1 className="font-serif-display text-4xl font-semibold text-[#EDE8E0] text-center mt-3">
          Customer Photo Privacy &amp; Data Policy
        </h1>

        <div className="mt-10 bg-[#242224] rounded-xl p-6 sm:p-10 border border-[#C8A96A]/25 shadow-xl space-y-6 text-sm text-[#B7AFA4] leading-relaxed">
          <div>
            <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
              1. Respect for Personal &amp; Family Photographs
            </h2>
            <p className="mt-2">
              Photos uploaded to the Online Photo Studio, Album Designer, Memory Box Builder,
              Slideshow Studio, or Kiosk are used solely to preview, enhance, and fulfill your
              commissioned printing order. We never sell, publish, or repurpose private customer
              imagery for advertising without explicit written consent.
            </p>
          </div>

          <div>
            <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
              2. Private Event QR Galleries
            </h2>
            <p className="mt-2">
              Event QR galleries support passcode gating, time-limited expiration, and downloadable
              permission toggles managed directly by the event host and MindFulAI Memories studio
              administrators.
            </p>
          </div>

          <div>
            <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
              3. AI Photo Assistant Safeguards
            </h2>
            <p className="mt-2">
              When you choose to use our optional AI Photo Assistant for lighting guidance or caption
              suggestions, requests are transmitted securely through our server proxy without
              exposing credentials in the browser.
            </p>
          </div>

          <div className="pt-4 border-t border-[#C8A96A]/20">
            <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0] flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-[#C8A96A]" />
              <span>Request Photo or Account Deletion</span>
            </h2>
            {submitted ? (
              <p className="mt-3 text-xs font-medium text-[#C8A96A]">
                Your deletion request has been logged with our privacy team.
              </p>
            ) : (
              <form onSubmit={handleDeletionRequest} className="mt-3 flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  required
                  value={reqEmail}
                  onChange={(e) => setReqEmail(e.target.value)}
                  placeholder="Account email address"
                  className="flex-1 px-3.5 py-2.5 rounded-md border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-sm"
                />
                <input
                  type="text"
                  value={reqNotes}
                  onChange={(e) => setReqNotes(e.target.value)}
                  placeholder="Order Ref or design title (optional)"
                  className="flex-1 px-3.5 py-2.5 rounded-md border border-[#C8A96A]/30 bg-[#1C1B1C] text-[#EDE8E0] text-sm"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold hover:bg-[#D9BE87] whitespace-nowrap transition-colors"
                >
                  Submit Deletion Request
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="bg-[#1C1B1C] text-[#EDE8E0] min-h-screen py-14">
      <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8">
        <CopperOrnament label="Studio Terms" />
        <h1 className="font-serif-display text-4xl font-semibold text-[#EDE8E0] text-center mt-3">
          Terms &amp; Catalogue Governance
        </h1>

        <div className="mt-10 bg-[#242224] rounded-xl p-6 sm:p-10 border border-[#C8A96A]/25 shadow-xl space-y-6 text-sm text-[#B7AFA4] leading-relaxed">
          <div>
            <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
              1. Pricing &amp; Catalogue Integrity
            </h2>
            <p className="mt-2">
              All standard photo frames, Polaroid packs, wall calendars, photo books, albums, and
              relationship combos reflect the official MindFulAI Memories studio pricing catalogue.
              Items marked &ldquo;Contact for Price&rdquo; (including Suitcase-Type Albums, Journey
              Books, and Mixing Sheets) are quoted based on page specifications and finishes.
              Promotional claims and sample stall locations tagged for admin verification are
              reviewed before live publication.
            </p>
          </div>

          <div>
            <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
              2. Payments &amp; Sandbox Mode
            </h2>
            <p className="mt-2">
              Online payments use server-verified checkout sessions. When live payment keys are not
              configured in the environment, checkout operates safely in Test Sandbox mode with
              complete order tracking and pickup code generation.
            </p>
          </div>

          <div>
            <h2 className="font-serif-display text-xl font-semibold text-[#EDE8E0]">
              3. Custom Print Fulfillment &amp; Pickups
            </h2>
            <p className="mt-2">
              Because customized frames, Polaroids, and photo albums are crafted individually from
              your uploads, cancellations are accepted prior to &ldquo;Printing in Progress&rdquo;
              status. Studio and stall pickups require your Order Reference and Pickup Code or phone
              verification.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

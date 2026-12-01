import React, { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { useApp } from "../context/AppContext";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  const { navigateTo, submitContactMessage } = useApp();
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmitting(true);
    try {
      await submitContactMessage({
        type: "newsletter",
        email: newsletterEmail.trim(),
        message: "Newsletter subscription from footer",
      });
      setNewsletterEmail("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#151415] text-[#EDE8E0] border-t border-[#C8A96A]/30">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div>
            <BrandLogo light />
            <p className="mt-4 text-sm text-[#B7AFA4] leading-relaxed">
              Creating Smiles, Preserving Relationships. Every picture has a story — let us
              preserve yours in heirloom frames, archival albums, cinema slideshows, and thoughtful keepsakes.
            </p>
            <div className="mt-5 space-y-2 text-xs text-[#B7AFA4]">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#C8A96A]" />
                <span>concierge@mindfulaimemories.studio</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#C8A96A]" />
                <span>Studio Helpline · Verified via Pickup Portal</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#C8A96A]" />
                <span>Campus Pavilions, Mall Kiosks &amp; Studios</span>
              </div>
            </div>
          </div>

          {/* Store & Studios */}
          <div>
            <h4 className="font-serif-display text-base font-semibold text-[#C8A96A] mb-4">
              Memory Studio &amp; Store
            </h4>
            <ul className="space-y-2.5 text-sm text-[#EDE8E0]/80">
              <li>
                <button onClick={() => navigateTo("shop")} className="hover:text-[#C8A96A] transition-colors">
                  Shop All Memory Products
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo("albums")} className="hover:text-[#C8A96A] transition-colors">
                  Premium Album Collections
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo("collections")} className="hover:text-[#C8A96A] transition-colors">
                  Relationship Combo Collections
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo("gift-friend")} className="hover:text-[#C8A96A] transition-colors text-[#D9BE87]">
                  Gift to a Friend Studio
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo("pricing")} className="hover:text-[#C8A96A] transition-colors">
                  Complete Pricing Catalogue
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo("editor")} className="hover:text-[#C8A96A] transition-colors">
                  Online Photo Studio
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo("slideshow")} className="hover:text-[#C8A96A] transition-colors">
                  Category Slideshow Creator
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo("album-designer")} className="hover:text-[#C8A96A] transition-colors">
                  Interactive Album Designer
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo("memory-box")} className="hover:text-[#C8A96A] transition-colors">
                  Surprise Memory Box Builder
                </button>
              </li>
            </ul>
          </div>

          {/* Campus, Events & Pickups */}
          <div>
            <h4 className="font-serif-display text-base font-semibold text-[#C8A96A] mb-4">
              Campus, Events &amp; Portals
            </h4>
            <ul className="space-y-2.5 text-sm text-[#EDE8E0]/80">
              <li>
                <button onClick={() => navigateTo("campus-campaign")} className="hover:text-[#C8A96A] transition-colors">
                  Campus Memory Week 2026
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo("institutional")} className="hover:text-[#C8A96A] transition-colors">
                  Institutional &amp; MBA Collaboration
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo("book-booth")} className="hover:text-[#C8A96A] transition-colors">
                  Book an Event Photo Booth
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo("qr-gallery")} className="hover:text-[#C8A96A] transition-colors">
                  Event QR Photo Gallery
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo("stalls")} className="hover:text-[#C8A96A] transition-colors">
                  Find Our Stalls
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo("tracking")} className="hover:text-[#C8A96A] transition-colors">
                  Order Tracking &amp; Pickup Lookup
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo("kiosk")} className="hover:text-[#C8A96A] transition-colors">
                  Self-Service Photo Kiosk
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo("admin-login")} className="hover:text-[#C8A96A] transition-colors">
                  Admin, CEO &amp; Staff Console
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter & Policies */}
          <div>
            <h4 className="font-serif-display text-base font-semibold text-[#C8A96A] mb-4">
              Join Memory Dispatch
            </h4>
            <p className="text-xs text-[#B7AFA4] leading-relaxed mb-3">
              Receive Campus Memory Week dates, new heirloom frame releases, and festival gift ideas.
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col gap-2">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Your email address"
                className="px-3.5 py-2.5 rounded-md bg-[#242224] border border-[#C8A96A]/35 text-sm text-[#EDE8E0] placeholder:text-[#B7AFA4]/60 focus:outline-none focus:border-[#C8A96A]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2.5 rounded-md bg-[#C8A96A] text-[#1C1B1C] text-xs font-semibold tracking-wide hover:bg-[#D9BE87] transition-colors disabled:opacity-50"
              >
                {submitting ? "Subscribing..." : "Subscribe"}
              </button>
            </form>

            <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#B7AFA4]">
              <button onClick={() => navigateTo("story")} className="hover:text-[#C8A96A]">
                Our Story
              </button>
              <button onClick={() => navigateTo("faq")} className="hover:text-[#C8A96A]">
                FAQ
              </button>
              <button onClick={() => navigateTo("privacy")} className="hover:text-[#C8A96A]">
                Privacy Policy
              </button>
              <button onClick={() => navigateTo("terms")} className="hover:text-[#C8A96A]">
                Terms
              </button>
              <button onClick={() => navigateTo("contact")} className="hover:text-[#C8A96A]">
                Contact
              </button>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#C8A96A]/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#B7AFA4]">
          <p>© {new Date().getFullYear()} MindFulAI Memories. Creating Smiles, Preserving Relationships.</p>
          <p>Every Picture Has a Story. Let&apos;s Make It Last Forever.</p>
        </div>
      </div>
    </footer>
  );
}

import React from "react";
import { SafeImage } from "./BrandLogo";

export type MockupKind =
  | "calendar"
  | "frame"
  | "book"
  | "album"
  | "polaroid"
  | "memory-box"
  | "strips"
  | "keychain"
  | "magnet";

export function inferMockupKind(
  name: string,
  category?: string,
  explicit?: MockupKind
): MockupKind {
  if (explicit) return explicit;
  const low = `${name} ${category || ""}`.toLowerCase();
  if (low.includes("strip")) return "strips";
  if (low.includes("polaroid")) return "polaroid";
  if (low.includes("keychain")) return "keychain";
  if (low.includes("magnet")) return "magnet";
  if (low.includes("memory box")) return "memory-box";
  if (low.includes("calendar")) return "calendar";
  if (low.includes("journey") || low.includes("photo book")) return "book";
  if (low.includes("album")) return "album";
  if (low.includes("frame")) return "frame";
  return "frame";
}

/**
 * Compact Dark Luxury + Campaign Gold Product Mockup Preview.
 * Preserves customer-uploaded photoSrc when provided.
 */
export function ProductMockupPreview({
  kind,
  photoSrc,
  title,
  variationLabel,
  compact = false,
  isCustomerUpload = false,
}: {
  kind: MockupKind;
  photoSrc: string;
  title: string;
  variationLabel?: string;
  compact?: boolean;
  isCustomerUpload?: boolean;
}) {
  const aspectPad = compact ? "p-2.5 sm:p-3" : "p-4 sm:p-6";
  const minH = compact ? "min-h-[168px]" : "min-h-[210px]";

  if (kind === "calendar") {
    return (
      <div
        className={`relative w-full h-full ${minH} bg-gradient-to-br from-[#242224] via-[#1C1B1C] to-[#2B2729] flex items-center justify-center ${aspectPad}`}
      >
        <div
          className={`${
            compact ? "w-[58%] max-w-[175px]" : "w-[70%] max-w-[235px]"
          } bg-[#EDE8E0] rounded-md shadow-2xl border border-[#C8A96A]/45 overflow-hidden transition-transform duration-300 group-hover:scale-[1.03]`}
        >
          <div className="h-3 bg-[#1C1B1C] flex items-center justify-evenly px-2.5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <span
                key={idx}
                className="w-1.5 h-2.5 -mt-1 rounded-full bg-gradient-to-b from-[#D9BE87] to-[#C8A96A]"
              />
            ))}
          </div>
          <div className="p-2">
            <div className="aspect-[4/3] overflow-hidden rounded-xs border border-[#C8A96A]/35">
              <SafeImage src={photoSrc} alt={title} className="w-full h-full object-cover" />
            </div>
            <div className="mt-1.5 pt-1 border-t border-[#1C1B1C]/15">
              <div className="flex items-center justify-between text-[8px] font-semibold uppercase tracking-[0.14em] text-[#1C1B1C]">
                <span className="truncate">{variationLabel || "Wall Calendar"}</span>
                <span className="text-[#9D7E42]">2026</span>
              </div>
              <div className="grid grid-cols-7 gap-0.5 mt-0.5 text-[6px] text-[#4B4642] text-center tabular-nums">
                {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                  <span key={i} className="font-semibold text-[#1C1B1C]">
                    {d}
                  </span>
                ))}
                {Array.from({ length: 14 }).map((_, i) => (
                  <span key={i} className={i === 9 ? "bg-[#C8A96A] text-[#1C1B1C] rounded-xs font-bold" : ""}>
                    {i + 1}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
        {isCustomerUpload && <CustomerUploadCornerNote />}
      </div>
    );
  }

  if (kind === "frame") {
    const lowVar = (variationLabel || "").toLowerCase();
    const isGoldTrim = lowVar.includes("gold") || lowVar.includes("copper");
    const isBlackTrim = lowVar.includes("navy") || lowVar.includes("matte") || lowVar.includes("ebony");
    const outerFrameClass = isGoldTrim
      ? "bg-gradient-to-br from-[#D9BE87] via-[#C8A96A] to-[#8C6D32]"
      : isBlackTrim
      ? "bg-[#111011] border border-[#C8A96A]/55"
      : "bg-gradient-to-br from-[#4B3524] via-[#342317] to-[#1E140D] border border-[#C8A96A]/35";

    return (
      <div
        className={`relative w-full h-full ${minH} bg-gradient-to-br from-[#242224] via-[#1C1B1C] to-[#2B2729] flex items-center justify-center ${aspectPad}`}
      >
        <div
          className={`${
            compact ? "w-[68%] max-w-[205px] p-2" : "w-[78%] max-w-[265px] p-3"
          } rounded-sm shadow-2xl ${outerFrameClass} transition-transform duration-300 group-hover:scale-[1.03]`}
        >
          <div className="bg-[#EDE8E0] p-2 border border-[#C8A96A]/35 shadow-inner">
            <div className="aspect-[4/3] overflow-hidden border border-[#1C1B1C]/20">
              <SafeImage src={photoSrc} alt={title} className="w-full h-full object-cover" />
            </div>
            <div className="mt-1 text-center text-[7px] uppercase tracking-[0.18em] text-[#4B4642] font-semibold truncate">
              {variationLabel || "Heirloom Frame"}
            </div>
          </div>
        </div>
        {isCustomerUpload && <CustomerUploadCornerNote />}
      </div>
    );
  }

  if (kind === "book") {
    return (
      <div
        className={`relative w-full h-full ${minH} bg-gradient-to-br from-[#1C1B1C] via-[#262325] to-[#171617] flex items-center justify-center ${aspectPad}`}
      >
        <div
          className={`${
            compact ? "w-[76%] max-w-[220px]" : "w-[84%] max-w-[285px]"
          } grid grid-cols-2 bg-[#EDE8E0] rounded-sm shadow-2xl border border-[#C8A96A]/55 overflow-hidden transition-transform duration-300 group-hover:scale-[1.03]`}
        >
          <div className="p-2 bg-[#F5F1EA] border-r border-[#C8A96A]/30 flex flex-col justify-between">
            <div className="text-[7px] uppercase tracking-[0.18em] text-[#9D7E42] font-semibold">
              Our Journey
            </div>
            <div className="my-1.5 aspect-square overflow-hidden rounded-xs border border-[#C8A96A]/30">
              <SafeImage src={photoSrc} alt={title} className="w-full h-full object-cover" />
            </div>
            <div className="text-[7px] font-serif-display italic text-[#1C1B1C]">
              Chapter I · Forever
            </div>
          </div>
          <div className="p-2 bg-[#FFFFFF] flex flex-col justify-between">
            <div className="space-y-1">
              <div className="h-1 w-10 bg-[#1C1B1C]/20 rounded-full" />
              <div className="h-1 w-14 bg-[#C8A96A]/45 rounded-full" />
            </div>
            <div className="my-1.5 aspect-[4/3] overflow-hidden rounded-xs border border-[#C8A96A]/25">
              <SafeImage
                src={photoSrc}
                alt={`${title} spread`}
                className="w-full h-full object-cover scale-110"
              />
            </div>
            <div className="text-[6px] text-[#6B645C] text-right">Lay-Flat Spread</div>
          </div>
        </div>
        {isCustomerUpload && <CustomerUploadCornerNote />}
      </div>
    );
  }

  if (kind === "album") {
    return (
      <div
        className={`relative w-full h-full ${minH} bg-gradient-to-br from-[#242224] via-[#1C1B1C] to-[#2B2729] flex items-center justify-center ${aspectPad}`}
      >
        <div
          className={`relative ${
            compact ? "w-[66%] max-w-[195px]" : "w-[74%] max-w-[250px]"
          } aspect-[5/4] bg-[#141314] rounded-r-md rounded-l-xs shadow-2xl border-l-6 border-[#C8A96A] border-y border-r border-[#C8A96A]/40 p-2.5 flex flex-col justify-between overflow-hidden transition-transform duration-300 group-hover:scale-[1.03]`}
        >
          <div className="flex items-center justify-between text-[7px] uppercase tracking-[0.18em] text-[#C8A96A]">
            <span>MindFulAI</span>
            <span>Signature</span>
          </div>
          <div className="my-1 aspect-[16/10] overflow-hidden rounded-xs border border-[#C8A96A]/50 shadow-inner">
            <SafeImage src={photoSrc} alt={title} className="w-full h-full object-cover" />
          </div>
          <div className="flex items-center justify-between">
            <span className="font-serif-display text-[10px] text-[#EDE8E0] truncate pr-2">
              {variationLabel || title}
            </span>
            <span className="w-2 h-2 rotate-45 bg-[#C8A96A] shrink-0" />
          </div>
        </div>
        {isCustomerUpload && <CustomerUploadCornerNote />}
      </div>
    );
  }

  if (kind === "polaroid") {
    return (
      <div
        className={`relative w-full h-full ${minH} bg-gradient-to-br from-[#242224] via-[#1C1B1C] to-[#2A2729] flex items-center justify-center overflow-hidden ${aspectPad}`}
      >
        <div className="relative flex items-center justify-center transition-transform duration-300 group-hover:scale-[1.03]">
          <div
            className={`${
              compact ? "w-24 sm:w-28 p-1.5 pb-4" : "w-32 sm:w-36 p-2 pb-5"
            } bg-[#EDE8E0] shadow-lg border border-[#C8A96A]/40 -rotate-6 -translate-x-3 opacity-90`}
          >
            <div className="aspect-square overflow-hidden bg-[#1C1B1C]">
              <SafeImage src={photoSrc} alt={title} className="w-full h-full object-cover" />
            </div>
          </div>
          <div
            className={`${
              compact ? "w-24 sm:w-28 p-1.5 pb-4 -ml-16" : "w-32 sm:w-36 p-2 pb-5 -ml-20"
            } bg-[#FFFFFF] shadow-2xl border border-[#C8A96A]/55 rotate-3 z-10`}
          >
            <div className="aspect-square overflow-hidden bg-[#1C1B1C]">
              <SafeImage src={photoSrc} alt={title} className="w-full h-full object-cover" />
            </div>
            <div className="mt-1.5 text-center font-serif-display italic text-[9px] text-[#1C1B1C] truncate">
              {variationLabel || "Polaroid Pack"}
            </div>
          </div>
        </div>
        {isCustomerUpload && <CustomerUploadCornerNote />}
      </div>
    );
  }

  if (kind === "strips") {
    return (
      <div
        className={`relative w-full h-full ${minH} bg-gradient-to-br from-[#1C1B1C] via-[#252225] to-[#171617] flex items-center justify-center gap-2.5 ${aspectPad}`}
      >
        <div
          className={`${
            compact ? "w-16 sm:w-20" : "w-24"
          } bg-[#EDE8E0] p-1 rounded-xs shadow-2xl border border-[#C8A96A]/50 -rotate-2`}
        >
          <div className="space-y-1">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="aspect-[16/10] overflow-hidden bg-[#1C1B1C]">
                <SafeImage
                  src={photoSrc}
                  alt={`${title} frame ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
          <div className="mt-1 text-center text-[6px] uppercase tracking-[0.16em] font-semibold text-[#1C1B1C]">
            MindFulAI
          </div>
        </div>
        <div
          className={`hidden sm:block ${
            compact ? "w-16" : "w-22"
          } bg-[#2D2A2D] p-1 rounded-xs shadow-xl border border-[#C8A96A]/45 rotate-3`}
        >
          <div className="space-y-1">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="aspect-[16/10] overflow-hidden bg-[#1C1B1C]">
                <SafeImage
                  src={photoSrc}
                  alt={`${title} copy frame ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
          <div className="mt-1 text-center text-[6px] uppercase tracking-[0.16em] font-semibold text-[#C8A96A]">
            4-CUT STRIP
          </div>
        </div>
        {isCustomerUpload && <CustomerUploadCornerNote />}
      </div>
    );
  }

  if (kind === "memory-box") {
    return (
      <div
        className={`relative w-full h-full ${minH} bg-gradient-to-br from-[#242224] via-[#1C1B1C] to-[#2B2729] flex items-center justify-center ${aspectPad}`}
      >
        <div
          className={`relative ${
            compact ? "w-[74%] max-w-[215px] p-2.5" : "w-[82%] max-w-[270px] p-3.5"
          } bg-[#141314] rounded-lg shadow-2xl border border-[#C8A96A]/70 transition-transform duration-300 group-hover:scale-[1.03]`}
        >
          <div className="flex items-center justify-between text-[7px] uppercase tracking-[0.18em] text-[#C8A96A] mb-1.5">
            <span>Memory Box</span>
            <span>Gold Ribbon</span>
          </div>
          <div className="grid grid-cols-2 gap-2 bg-[#242224] p-2 rounded border border-[#C8A96A]/30">
            <div className="bg-[#EDE8E0] p-1 pb-2.5 shadow -rotate-2">
              <div className="aspect-square overflow-hidden">
                <SafeImage src={photoSrc} alt={title} className="w-full h-full object-cover" />
              </div>
            </div>
            <div className="flex flex-col justify-between text-[#EDE8E0]">
              <div className="bg-[#1C1B1C] text-[#EDE8E0] p-1 rounded-xs text-[7px] font-serif-display italic text-center border border-[#C8A96A]/45">
                &ldquo;Open &amp; Smile&rdquo;
              </div>
              <div className="h-4 bg-gradient-to-r from-[#9D7E42] via-[#C8A96A] to-[#9D7E42] rounded-xs flex items-center justify-center text-[7px] uppercase tracking-wider text-[#1C1B1C] font-bold">
                Keepsake
              </div>
            </div>
          </div>
        </div>
        {isCustomerUpload && <CustomerUploadCornerNote />}
      </div>
    );
  }

  if (kind === "keychain") {
    return (
      <div
        className={`relative w-full h-full ${minH} bg-gradient-to-br from-[#242224] via-[#1C1B1C] to-[#2B2729] flex items-center justify-center ${aspectPad}`}
      >
        <div className="flex flex-col items-center transition-transform duration-300 group-hover:scale-[1.04]">
          <div className="w-5 h-5 rounded-full border-2 border-[#C8A96A] shadow-sm -mb-0.5" />
          <div className="w-1 h-3 bg-[#C8A96A]" />
          <div
            className={`${
              compact ? "w-22 p-1.5" : "w-28 p-2"
            } bg-gradient-to-b from-[#3E2C1E] to-[#1E140D] rounded-lg shadow-2xl border border-[#C8A96A]/65`}
          >
            <div className="aspect-[3/4] overflow-hidden rounded-sm border border-[#C8A96A]/35 bg-[#1C1B1C]">
              <SafeImage src={photoSrc} alt={title} className="w-full h-full object-cover" />
            </div>
            <div className="mt-1 text-center text-[7px] tracking-[0.16em] uppercase text-[#C8A96A]">
              Walnut Charm
            </div>
          </div>
        </div>
        {isCustomerUpload && <CustomerUploadCornerNote />}
      </div>
    );
  }

  // Magnet
  return (
    <div
      className={`relative w-full h-full ${minH} bg-gradient-to-br from-[#242224] via-[#1C1B1C] to-[#2B2729] flex items-center justify-center ${aspectPad}`}
    >
      <div
        className={`${
          compact ? "w-28 sm:w-32 p-1.5" : "w-36 sm:w-44 p-2"
        } bg-[#141314] rounded-lg shadow-2xl border border-[#C8A96A]/70 transition-transform duration-300 group-hover:scale-[1.03]`}
      >
        <div className="aspect-square overflow-hidden rounded">
          <SafeImage src={photoSrc} alt={title} className="w-full h-full object-cover" />
        </div>
        <div className="mt-1 flex items-center justify-between text-[7px] uppercase tracking-[0.14em] text-[#EDE8E0] font-semibold px-0.5">
          <span>Magnet</span>
          <span className="text-[#C8A96A]">Gold Seal</span>
        </div>
      </div>
      {isCustomerUpload && <CustomerUploadCornerNote />}
    </div>
  );
}

function CustomerUploadCornerNote() {
  return (
    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-[#1C1B1C]/90 text-[#C8A96A] text-[10px] font-medium tracking-wide border border-[#C8A96A]/60 shadow">
      Your Uploaded Photo
    </span>
  );
}

/**
 * Compact Combo Package Multi-Product Mockup Visual in Dark Luxury + Campaign Gold.
 */
export function ComboMockupVisual({
  photoSrc,
  comboName,
  items,
  isCustomerUpload = false,
}: {
  photoSrc: string;
  comboName: string;
  items: string[];
  isCustomerUpload?: boolean;
}) {
  const joined = items.join(" ").toLowerCase();
  const hasCalendar = joined.includes("calendar");
  const hasAlbum = joined.includes("album") || joined.includes("journey");
  const hasPolaroid = joined.includes("polaroid");
  const hasFrame = joined.includes("frame") || joined.includes("portrait");

  return (
    <div className="relative w-full h-full min-h-[168px] bg-gradient-to-br from-[#242224] via-[#1C1B1C] to-[#2A2629] p-3.5 flex items-center justify-center overflow-hidden">
      <div className="flex items-end justify-center gap-2 sm:gap-2.5 w-full max-w-[245px]">
        {hasFrame && (
          <div className="w-[42%] bg-[#2D1F15] p-1 rounded-xs shadow-xl border border-[#C8A96A]/45 shrink-0">
            <div className="bg-[#EDE8E0] p-1">
              <div className="aspect-[4/3] overflow-hidden">
                <SafeImage src={photoSrc} alt={comboName} className="w-full h-full object-cover" />
              </div>
            </div>
            <div className="text-[6px] text-[#EDE8E0]/85 text-center uppercase tracking-wider mt-0.5">
              Frame
            </div>
          </div>
        )}

        {hasAlbum && (
          <div className="w-[34%] bg-[#141314] p-1 rounded-r-sm border-l-3 border-[#C8A96A] shadow-xl shrink-0">
            <div className="aspect-[3/4] overflow-hidden rounded-xs border border-[#C8A96A]/45">
              <SafeImage src={photoSrc} alt={`${comboName} album`} className="w-full h-full object-cover" />
            </div>
            <div className="text-[6px] text-[#C8A96A] text-center uppercase tracking-wider mt-0.5">
              Album
            </div>
          </div>
        )}

        {hasCalendar && (
          <div className="w-[29%] bg-[#EDE8E0] rounded-xs shadow-lg border border-[#C8A96A]/45 overflow-hidden shrink-0">
            <div className="h-1.5 bg-[#1C1B1C]" />
            <div className="p-0.5">
              <div className="aspect-square overflow-hidden">
                <SafeImage src={photoSrc} alt={`${comboName} calendar`} className="w-full h-full object-cover" />
              </div>
              <div className="mt-0.5 h-2 bg-[#F5F1EA] text-[5px] text-center text-[#1C1B1C] font-semibold">
                CALENDAR
              </div>
            </div>
          </div>
        )}

        {hasPolaroid && (
          <div className="w-[24%] bg-[#FFFFFF] p-0.5 pb-2 shadow-lg border border-[#C8A96A]/45 rotate-3 shrink-0">
            <div className="aspect-square overflow-hidden">
              <SafeImage src={photoSrc} alt={`${comboName} polaroid`} className="w-full h-full object-cover" />
            </div>
            <div className="text-[5px] text-center text-[#1C1B1C] mt-0.5 font-serif-display italic">
              Polaroids
            </div>
          </div>
        )}
      </div>
      {isCustomerUpload && <CustomerUploadCornerNote />}
    </div>
  );
}

/**
 * Compact Collection Showcase Visual in Dark Luxury + Campaign Gold.
 */
export function CollectionShowcaseVisual({
  photoSrc,
  title,
  groupCount,
  compact = false,
}: {
  photoSrc: string;
  title: string;
  groupCount?: number;
  compact?: boolean;
}) {
  if (groupCount && [3, 5, 6, 7].includes(groupCount)) {
    const slots = Array.from({ length: groupCount });
    const objectPositions = [
      "object-left-top",
      "object-center",
      "object-right-top",
      "object-left",
      "object-right",
      "object-bottom",
      "object-top",
    ];
    return (
      <div
        className={`relative w-full h-full bg-gradient-to-br from-[#1C1B1C] via-[#262326] to-[#171617] ${
          compact ? "p-2" : "p-2.5"
        } flex flex-col justify-between overflow-hidden`}
      >
        <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.18em] text-[#C8A96A]">
          <span>Crew Edition</span>
          <span className="tabular-nums font-semibold">{groupCount} Friends</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-1.5 my-auto py-1">
          {slots.map((_, idx) => (
            <div
              key={idx}
              className={`bg-[#EDE8E0] p-0.5 pb-2 shadow-md border border-[#C8A96A]/40 ${
                groupCount >= 6
                  ? compact
                    ? "w-[19%]"
                    : "w-[21%]"
                  : groupCount === 5
                  ? compact
                    ? "w-[24%]"
                    : "w-[26%]"
                  : compact
                  ? "w-[26%]"
                  : "w-[28%]"
              } ${idx % 2 === 0 ? "-rotate-2" : "rotate-2"}`}
            >
              <div className="aspect-square overflow-hidden bg-[#1C1B1C]">
                <SafeImage
                  src={photoSrc}
                  alt={`${title} member ${idx + 1}`}
                  className={`w-full h-full object-cover ${objectPositions[idx % objectPositions.length]}`}
                />
              </div>
              <div className="text-[6px] text-center text-[#1C1B1C] font-semibold mt-0.5 tabular-nums">
                #{idx + 1}
              </div>
            </div>
          ))}
        </div>
        <div className="text-[8px] text-[#B7AFA4] text-center tracking-wide">
          {groupCount} Identical Keepsake Prints
        </div>
      </div>
    );
  }

  return (
    <SafeImage
      src={photoSrc}
      alt={title}
      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
    />
  );
}

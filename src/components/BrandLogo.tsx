import React, { useState } from "react";
import { Camera } from "lucide-react";

export function BrandLogo({
  light = true,
  compact = false,
}: {
  light?: boolean;
  compact?: boolean;
}) {
  const size = compact ? 34 : 42;
  return (
    <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0 group">
      <svg
        width={size}
        height={size}
        viewBox="0 0 56 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-300 group-hover:scale-105"
      >
        <defs>
          <linearGradient id="mfaiGoldGrad" x1="6" y1="8" x2="50" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E4CB92" />
            <stop offset="50%" stopColor="#C8A96A" />
            <stop offset="100%" stopColor="#9D7E42" />
          </linearGradient>
        </defs>
        {/* Sleek camera viewfinder housing */}
        <rect
          x="4"
          y="13"
          width="48"
          height="34"
          rx="8"
          fill={light ? "#242224" : "#1C1B1C"}
          stroke="url(#mfaiGoldGrad)"
          strokeWidth="2.2"
        />
        {/* Camera top prism / shutter deck */}
        <path
          d="M17 13L20.5 7.5H35.5L39 13"
          stroke="url(#mfaiGoldGrad)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Aperture ring inside camera */}
        <circle cx="28" cy="30" r="12.2" stroke="rgba(200, 169, 106, 0.35)" strokeWidth="1.2" />
        {/* Creative geometric mosaic 'M' inspired by MindFulAI crest */}
        <path
          d="M17.5 37V22.5L22.2 26.8L28 32L33.8 26.8L38.5 22.5V37"
          stroke="url(#mfaiGoldGrad)"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Mosaic shard accents echoing MindFulAI tile mark */}
        <polygon points="11.5,19 14.5,18 13.5,21" fill="#C8A96A" />
        <polygon points="10.2,23 12.6,22.4 11.8,24.8" fill="#D9BE87" opacity="0.8" />
        <polygon points="13.2,24.5 15.2,23.8 14.5,26" fill="#9D7E42" />
        {/* Camera flash / shutter indicator */}
        <circle cx="44" cy="20" r="2" fill="#D9BE87" />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-serif-display font-semibold tracking-[0.12em] ${
            compact ? "text-[15px] sm:text-base" : "text-lg sm:text-xl"
          } ${light ? "text-[#EDE8E0]" : "text-[#1C1B1C]"}`}
        >
          MindFulAI{" "}
          <span className={light ? "text-[#C8A96A]" : "text-[#9D7E42]"}>Memories</span>
        </span>
        {!compact && (
          <span className="text-[9px] uppercase tracking-[0.26em] text-[#B7AFA4] mt-1">
            Luxury Photo &amp; Keepsake Studio
          </span>
        )}
      </span>
    </span>
  );
}

export function SafeImage({
  src,
  alt,
  className = "",
  fallbackTitle,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#1C1B1C] via-[#242224] to-[#141314] text-[#EDE8E0] p-6 text-center ${className}`}
      >
        <Camera className="w-8 h-8 text-[#C8A96A] mb-2" strokeWidth={1.5} />
        <span className="font-serif-display text-sm tracking-wide text-[#EDE8E0]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function CopperOrnament({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-4 my-3">
      <span className="h-px w-12 sm:w-20 bg-gradient-to-r from-transparent to-[#C8A96A]" />
      {label ? (
        <span className="text-[11px] sm:text-xs tracking-[0.24em] uppercase text-[#C8A96A] font-semibold whitespace-nowrap">
          {label}
        </span>
      ) : (
        <span className="w-2 h-2 rotate-45 bg-[#C8A96A]" aria-hidden="true" />
      )}
      <span className="h-px w-12 sm:w-20 bg-gradient-to-l from-transparent to-[#C8A96A]" />
    </div>
  );
}

export const GoldOrnament = CopperOrnament;

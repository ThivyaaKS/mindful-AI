import { getSlideshowCategory } from "../data/slideshowCategories";
import { SlideshowProjectRecord } from "../types";
import { SlideshowAudioEngine } from "./slideshowAudio";

export const INTRO_DURATION_SEC = 2.6;
export const OUTRO_DURATION_SEC = 2.8;
export const TRANSITION_DURATION_SEC = 0.75;

/**
 * Compress uploaded images safely so up to 24 slides + coverThumbnail stay well inside Firestore's 1MB doc limit.
 */
export async function compressImageForSlideshow(
  dataUrl: string,
  maxDim = 760,
  quality = 0.72
): Promise<string> {
  if (!dataUrl.startsWith("data:")) return dataUrl;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width <= maxDim && height <= maxDim && dataUrl.length < 180000) {
        resolve(dataUrl);
        return;
      }
      const scale = Math.min(1, maxDim / Math.max(width, height));
      width = Math.max(1, Math.round(width * scale));
      height = Math.max(1, Math.round(height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export function getDimensionsForAspect(
  aspectRatio: "16:9" | "9:16" | "1:1",
  highRes = false
): { width: number; height: number } {
  if (highRes) {
    if (aspectRatio === "9:16") return { width: 720, height: 1280 };
    if (aspectRatio === "1:1") return { width: 1080, height: 1080 };
    return { width: 1280, height: 720 };
  }
  if (aspectRatio === "9:16") return { width: 450, height: 800 };
  if (aspectRatio === "1:1") return { width: 640, height: 640 };
  return { width: 800, height: 450 };
}

export function getTotalDurationSec(project: SlideshowProjectRecord): number {
  const slidesTotal = project.slides.reduce((acc, s) => acc + Math.max(2, s.durationSec), 0);
  return INTRO_DURATION_SEC + slidesTotal + OUTRO_DURATION_SEC;
}

export async function preloadSlideshowImages(
  sources: string[]
): Promise<Map<string, HTMLImageElement>> {
  const map = new Map<string, HTMLImageElement>();
  const unique = Array.from(new Set(sources.filter(Boolean)));
  await Promise.all(
    unique.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          if (!src.startsWith("data:")) {
            img.crossOrigin = "anonymous";
          }
          img.onload = () => {
            map.set(src, img);
            resolve();
          };
          img.onerror = () => resolve();
          img.src = src;
        })
    )
  );
  return map;
}

function getFontForTextStyle(textStyle: string, role: "headline" | "body" | "caption"): string {
  if (textStyle.includes("Cormorant")) {
    if (role === "headline") return 'italic 600 44px "Cormorant Garamond", Georgia, serif';
    if (role === "caption") return 'italic 600 22px "Cormorant Garamond", Georgia, serif';
    return '500 16px "Cormorant Garamond", Georgia, serif';
  }
  if (textStyle.includes("Minimal")) {
    if (role === "headline") return '500 36px "Poppins", system-ui, sans-serif';
    if (role === "caption") return '500 18px "Poppins", system-ui, sans-serif';
    return '400 13px "Poppins", system-ui, sans-serif';
  }
  if (textStyle.includes("Bold Studio")) {
    if (role === "headline") return '700 38px "Poppins", system-ui, sans-serif';
    if (role === "caption") return '700 20px "Poppins", system-ui, sans-serif';
    return '500 14px "Poppins", system-ui, sans-serif';
  }
  if (textStyle.includes("Typewriter")) {
    if (role === "headline") return '600 32px ui-monospace, SFMono-Regular, monospace';
    if (role === "caption") return '600 17px ui-monospace, SFMono-Regular, monospace';
    return '400 13px ui-monospace, SFMono-Regular, monospace';
  }
  // Playfair Romantic Serif default
  if (role === "headline") return '600 40px "Playfair Display", Georgia, serif';
  if (role === "caption") return '600 21px "Playfair Display", Georgia, serif';
  return '400 14px "Poppins", system-ui, sans-serif';
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const next = `${current} ${words[i]}`;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length >= maxLines - 1) {
        const rest = words.slice(i + 1).join(" ");
        current = rest ? `${current} ${rest}` : current;
        break;
      }
    }
  }
  lines.push(current);
  return lines.slice(0, maxLines);
}

function drawVectorSticker(
  ctx: CanvasRenderingContext2D,
  stickerId: string,
  cx: number,
  cy: number,
  size: number,
  accentHex: string,
  timeSec: number
) {
  if (!stickerId || stickerId === "none") return;
  ctx.save();
  ctx.translate(cx, cy);
  const pulse = 1 + Math.sin(timeSec * 3.1) * 0.04;
  ctx.scale(pulse, pulse);
  ctx.strokeStyle = accentHex;
  ctx.fillStyle = accentHex;
  ctx.lineWidth = 2.2;

  switch (stickerId) {
    case "rings": {
      ctx.beginPath();
      ctx.arc(-size * 0.22, 0, size * 0.34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(size * 0.22, 0, size * 0.34, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case "heart-seal": {
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.52, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(200,169,106,0.22)";
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = accentHex;
      const r = size * 0.22;
      ctx.beginPath();
      ctx.moveTo(0, r * 1.1);
      ctx.bezierCurveTo(-r * 1.6, -r * 0.2, -r * 0.7, -r * 1.4, 0, -r * 0.45);
      ctx.bezierCurveTo(r * 0.7, -r * 1.4, r * 1.6, -r * 0.2, 0, r * 1.1);
      ctx.fill();
      break;
    }
    case "floral-crest":
    case "laurel": {
      for (let i = -3; i <= 3; i++) {
        if (i === 0) continue;
        const angle = i * 0.32;
        const lx = Math.sin(angle) * size * 0.48;
        const ly = Math.cos(angle) * size * 0.26;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(-angle);
        ctx.beginPath();
        ctx.ellipse(0, 0, size * 0.14, size * 0.07, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, -size * 0.28, size * 0.1, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "crown": {
      ctx.beginPath();
      ctx.moveTo(-size * 0.44, size * 0.28);
      ctx.lineTo(-size * 0.48, -size * 0.22);
      ctx.lineTo(-size * 0.18, size * 0.04);
      ctx.lineTo(0, -size * 0.36);
      ctx.lineTo(size * 0.18, size * 0.04);
      ctx.lineTo(size * 0.48, -size * 0.22);
      ctx.lineTo(size * 0.44, size * 0.28);
      ctx.closePath();
      ctx.fillStyle = "rgba(200,169,106,0.28)";
      ctx.fill();
      ctx.stroke();
      break;
    }
    case "cake": {
      ctx.strokeRect(-size * 0.38, -size * 0.05, size * 0.76, size * 0.36);
      ctx.strokeRect(-size * 0.26, -size * 0.28, size * 0.52, size * 0.23);
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.28);
      ctx.lineTo(0, -size * 0.46);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -size * 0.52, size * 0.07, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "campus-crest": {
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.36);
      ctx.lineTo(size * 0.5, -size * 0.12);
      ctx.lineTo(0, size * 0.12);
      ctx.lineTo(-size * 0.5, -size * 0.12);
      ctx.closePath();
      ctx.fillStyle = "rgba(200,169,106,0.26)";
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-size * 0.26, 0);
      ctx.lineTo(-size * 0.26, size * 0.26);
      ctx.quadraticCurveTo(0, size * 0.4, size * 0.26, size * 0.26);
      ctx.lineTo(size * 0.26, 0);
      ctx.stroke();
      break;
    }
    case "compass": {
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.45, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.36);
      ctx.lineTo(size * 0.12, 0);
      ctx.lineTo(0, size * 0.36);
      ctx.lineTo(-size * 0.12, 0);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case "passport-stamp": {
      ctx.rotate(-0.18);
      ctx.strokeRect(-size * 0.52, -size * 0.3, size * 1.04, size * 0.6);
      ctx.font = `600 ${Math.round(size * 0.22)}px "Poppins", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("JOURNAL", 0, 0);
      break;
    }
    case "confetti": {
      const dots = [
        [-0.38, -0.24],
        [0.35, -0.3],
        [-0.18, 0.25],
        [0.4, 0.18],
        [0, -0.05],
      ];
      dots.forEach(([dx, dy], idx) => {
        ctx.fillStyle = idx % 2 === 0 ? accentHex : "#EDE8E0";
        ctx.fillRect(dx * size, dy * size, size * 0.12, size * 0.08);
      });
      break;
    }
    case "polaroid-tape": {
      ctx.rotate(-0.22);
      ctx.fillStyle = "rgba(200,169,106,0.42)";
      ctx.fillRect(-size * 0.48, -size * 0.14, size * 0.96, size * 0.28);
      ctx.strokeRect(-size * 0.48, -size * 0.14, size * 0.96, size * 0.28);
      break;
    }
    case "film-clap": {
      ctx.strokeRect(-size * 0.42, -size * 0.18, size * 0.84, size * 0.52);
      ctx.beginPath();
      ctx.moveTo(-size * 0.42, -size * 0.18);
      ctx.lineTo(size * 0.38, -size * 0.42);
      ctx.stroke();
      break;
    }
    default: {
      // sparkle / starburst / spotlight / quill
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 4);
        ctx.beginPath();
        ctx.moveTo(0, -size * 0.46);
        ctx.lineTo(size * 0.08, 0);
        ctx.lineTo(0, size * 0.46);
        ctx.lineTo(-size * 0.08, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      break;
    }
  }

  ctx.restore();
}

function drawThemeOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  themeEffect: string,
  accentHex: string,
  timeSec: number
) {
  ctx.save();
  if (themeEffect.includes("Bokeh") || themeEffect.includes("Starburst")) {
    for (let i = 0; i < 12; i++) {
      const x = ((Math.sin(i * 41.3 + timeSec * 0.25) + 1) * 0.5) * width;
      const y = ((Math.cos(i * 27.9 + timeSec * 0.2) + 1) * 0.5) * height;
      const r = 10 + (i % 5) * 10;
      const alpha = 0.06 + 0.05 * Math.sin(timeSec * 1.4 + i);
      ctx.fillStyle = `rgba(200, 169, 106, ${Math.max(0.02, alpha)})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (themeEffect.includes("Confetti")) {
    for (let i = 0; i < 18; i++) {
      const x = ((i * 97 + timeSec * 28) % (width + 40)) - 20;
      const y = ((i * 63 + timeSec * (45 + (i % 4) * 14)) % (height + 40)) - 20;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(timeSec * 2 + i);
      ctx.fillStyle = i % 3 === 0 ? accentHex : "rgba(237, 232, 224, 0.48)";
      ctx.fillRect(-5, -2.5, 10, 5);
      ctx.restore();
    }
  } else if (themeEffect.includes("Sunlit") || themeEffect.includes("Spotlight")) {
    const grad = ctx.createRadialGradient(
      width * 0.78,
      height * 0.16,
      10,
      width * 0.78,
      height * 0.16,
      width * 0.65
    );
    grad.addColorStop(0, "rgba(200, 169, 106, 0.22)");
    grad.addColorStop(1, "rgba(200, 169, 106, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  } else if (themeEffect.includes("Film Grain")) {
    ctx.fillStyle = "rgba(237, 232, 224, 0.035)";
    for (let i = 0; i < 45; i++) {
      const gx = ((i * 173 + Math.floor(timeSec * 24) * 37) % width);
      const gy = ((i * 119 + Math.floor(timeSec * 24) * 53) % height);
      ctx.fillRect(gx, gy, 2, 2);
    }
  }

  // Always subtle dark luxury vignette for cinematic finish
  const vig = ctx.createRadialGradient(
    width / 2,
    height / 2,
    Math.min(width, height) * 0.3,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.75
  );
  vig.addColorStop(0, "rgba(28, 27, 28, 0)");
  vig.addColorStop(1, "rgba(10, 10, 11, 0.48)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function drawImageWithMotion(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  progress: number,
  motionEffect: string
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(boxX, boxY, boxW, boxH);
  ctx.clip();

  if (!img || !img.naturalWidth) {
    ctx.fillStyle = "#2A2829";
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.restore();
    return;
  }

  let scale = 1.04;
  let offsetX = 0;
  let offsetY = 0;

  if (motionEffect.includes("Zoom In")) {
    scale = 1.02 + progress * 0.1;
  } else if (motionEffect.includes("Zoom Out")) {
    scale = 1.12 - progress * 0.09;
  } else if (motionEffect.includes("Pan Left")) {
    scale = 1.1;
    offsetX = (0.5 - progress) * boxW * 0.07;
  } else if (motionEffect.includes("Pan Right")) {
    scale = 1.1;
    offsetX = (progress - 0.5) * boxW * 0.07;
  } else {
    // Floating Drift
    scale = 1.07 + Math.sin(progress * Math.PI) * 0.03;
    offsetY = Math.sin(progress * Math.PI) * boxH * 0.02;
  }

  const imgAspect = img.naturalWidth / img.naturalHeight;
  const boxAspect = boxW / boxH;
  let drawW = boxW;
  let drawH = boxH;
  if (imgAspect > boxAspect) {
    drawH = boxH * scale;
    drawW = drawH * imgAspect;
  } else {
    drawW = boxW * scale;
    drawH = drawW / imgAspect;
  }

  const dx = boxX + (boxW - drawW) / 2 + offsetX;
  const dy = boxY + (boxH - drawH) / 2 + offsetY;
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.restore();
}

function drawSlideCard(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  project: SlideshowProjectRecord,
  slideIdx: number,
  slideProgress: number,
  loadedImages: Map<string, HTMLImageElement>,
  timeSec: number,
  accentHex: string
) {
  const slide = project.slides[slideIdx];
  const img = loadedImages.get(slide.src);
  const frameStyle = project.frameStyle;

  const padX = Math.round(width * 0.09);
  const padTop = Math.round(height * 0.09);
  const captionSpace = Math.round(height * 0.2);
  let frameX = padX;
  let frameY = padTop;
  let frameW = width - padX * 2;
  let frameH = height - padTop - captionSpace;

  ctx.save();

  if (frameStyle.includes("Polaroid")) {
    const pPad = Math.round(Math.min(width, height) * 0.025);
    const pBottom = Math.round(pPad * 2.4);
    ctx.fillStyle = "#EDE8E0";
    ctx.shadowColor = "rgba(0,0,0,0.48)";
    ctx.shadowBlur = 24;
    ctx.fillRect(frameX - pPad, frameY - pPad, frameW + pPad * 2, frameH + pPad + pBottom);
    ctx.shadowBlur = 0;
    drawImageWithMotion(ctx, img, frameX, frameY, frameW, frameH, slideProgress, project.motionEffect);
  } else if (frameStyle.includes("Cinema Filmstrip")) {
    ctx.fillStyle = "#111011";
    ctx.fillRect(0, frameY - 22, width, frameH + 44);
    ctx.fillStyle = "#EDE8E0";
    const holes = Math.floor(width / 34);
    for (let i = 0; i < holes; i++) {
      ctx.fillRect(i * 34 + 10, frameY - 15, 14, 9);
      ctx.fillRect(i * 34 + 10, frameY + frameH + 6, 14, 9);
    }
    drawImageWithMotion(ctx, img, frameX, frameY, frameW, frameH, slideProgress, project.motionEffect);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(frameX, frameY, frameW, frameH);
  } else if (frameStyle.includes("Museum White")) {
    const mat = 14;
    ctx.fillStyle = "#EDE8E0";
    ctx.shadowColor = "rgba(0,0,0,0.4)";
    ctx.shadowBlur = 20;
    ctx.fillRect(frameX - mat, frameY - mat, frameW + mat * 2, frameH + mat * 2);
    ctx.shadowBlur = 0;
    drawImageWithMotion(ctx, img, frameX, frameY, frameW, frameH, slideProgress, project.motionEffect);
    ctx.strokeStyle = "rgba(28,27,28,0.22)";
    ctx.lineWidth = 1;
    ctx.strokeRect(frameX, frameY, frameW, frameH);
  } else if (frameStyle.includes("Brass")) {
    drawImageWithMotion(ctx, img, frameX, frameY, frameW, frameH, slideProgress, project.motionEffect);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 2;
    ctx.strokeRect(frameX, frameY, frameW, frameH);
    const c = 22;
    ctx.lineWidth = 4;
    const corners: [number, number, number, number][] = [
      [frameX - 4, frameY - 4, 1, 1],
      [frameX + frameW + 4, frameY - 4, -1, 1],
      [frameX - 4, frameY + frameH + 4, 1, -1],
      [frameX + frameW + 4, frameY + frameH + 4, -1, -1],
    ];
    corners.forEach(([cx, cy, sx, sy]) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy + sy * c);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + sx * c, cy);
      ctx.stroke();
    });
  } else {
    // Velvet Gold Double Mat
    const mat = 12;
    ctx.fillStyle = "#262324";
    ctx.fillRect(frameX - mat, frameY - mat, frameW + mat * 2, frameH + mat * 2);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 2;
    ctx.strokeRect(frameX - mat, frameY - mat, frameW + mat * 2, frameH + mat * 2);
    ctx.lineWidth = 1;
    ctx.strokeRect(frameX - 3, frameY - 3, frameW + 6, frameH + 6);
    drawImageWithMotion(ctx, img, frameX, frameY, frameW, frameH, slideProgress, project.motionEffect);
  }

  // Sticker on top-right of photo frame
  if (slide.sticker && slide.sticker !== "none") {
    drawVectorSticker(
      ctx,
      slide.sticker,
      frameX + frameW - 26,
      frameY + 26,
      Math.min(width, height) * 0.068,
      accentHex,
      timeSec
    );
  }

  // Slide caption & emotional quote below photo
  const textCenterY = frameY + frameH + Math.round(captionSpace * 0.42);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (slide.caption) {
    ctx.fillStyle = "#EDE8E0";
    ctx.font = getFontForTextStyle(project.textStyle, "caption");
    ctx.fillText(slide.caption.slice(0, 80), width / 2, textCenterY);
  }

  if (slide.quote) {
    ctx.fillStyle = accentHex;
    ctx.font = getFontForTextStyle(project.textStyle, "body");
    const lines = wrapTextLines(ctx, `"${slide.quote}"`, width * 0.78, 2);
    lines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, textCenterY + 24 + idx * 18);
    });
  }

  ctx.restore();
}

/**
 * Deterministic single-frame renderer used identically by both the Live Preview canvas and HD Video Export.
 */
export function renderSlideshowFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  project: SlideshowProjectRecord,
  timelineSec: number,
  loadedImages: Map<string, HTMLImageElement>
) {
  const cat = getSlideshowCategory(project.categoryId);
  const accentHex = cat.accentHex || "#C8A96A";
  const totalSec = getTotalDurationSec(project);
  const t = Math.max(0, Math.min(totalSec, timelineSec));

  // 1. Dark Luxury Obsidian + subtle category radial tone backdrop
  ctx.fillStyle = "#1C1B1C";
  ctx.fillRect(0, 0, width, height);

  const bgGrad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.35,
    20,
    width * 0.5,
    height * 0.45,
    Math.max(width, height) * 0.8
  );
  bgGrad.addColorStop(0, cat.bgTintHex || "#242122");
  bgGrad.addColorStop(1, "#141314");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle gold hairline border around theatre frame
  ctx.strokeStyle = "rgba(200, 169, 106, 0.25)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(12, 12, width - 24, height - 24);

  const slidesTotalSec = project.slides.reduce((acc, s) => acc + Math.max(2, s.durationSec), 0);

  // 2. INTRO CARD
  if (t < INTRO_DURATION_SEC) {
    const p = Math.min(1, t / INTRO_DURATION_SEC);
    const alpha = p < 0.25 ? p / 0.25 : p > 0.85 ? (1 - p) / 0.15 : 1;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

    if (project.introAnimation.includes("Curtain")) {
      const open = Math.min(1, p * 1.45);
      ctx.fillStyle = "#151415";
      ctx.fillRect(0, 0, (width / 2) * (1 - open), height);
      ctx.fillRect(width - (width / 2) * (1 - open), 0, (width / 2) * (1 - open), height);
    } else if (project.introAnimation.includes("Zoom")) {
      const s = 0.92 + p * 0.08;
      ctx.translate(width / 2, height / 2);
      ctx.scale(s, s);
      ctx.translate(-width / 2, -height / 2);
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = accentHex;
    ctx.font = '600 12px "Poppins", sans-serif';
    ctx.fillText(`MINDFULAI MEMORIES  ·  ${cat.name.toUpperCase()}`, width / 2, height * 0.36);

    ctx.fillStyle = "#EDE8E0";
    ctx.font = getFontForTextStyle(project.textStyle, "headline");
    const titleLines = wrapTextLines(ctx, project.namesHeadline || project.title, width * 0.8, 2);
    titleLines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, height * 0.47 + idx * 46);
    });

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(width * 0.36, height * 0.59);
    ctx.lineTo(width * 0.64, height * 0.59);
    ctx.stroke();

    ctx.fillStyle = "rgba(237, 232, 224, 0.8)";
    ctx.font = getFontForTextStyle(project.textStyle, "body");
    ctx.fillText(project.dateLabel || cat.tagline, width / 2, height * 0.65);

    if (project.introAnimation.includes("Celebration")) {
      drawThemeOverlay(ctx, width, height, "Confetti", accentHex, t);
    }
    ctx.restore();
  }
  // 3. SLIDES SEQUENCE
  else if (t < INTRO_DURATION_SEC + slidesTotalSec && project.slides.length > 0) {
    let cursor = INTRO_DURATION_SEC;
    let activeIdx = project.slides.length - 1;
    let localElapsed = 0;

    for (let i = 0; i < project.slides.length; i++) {
      const dur = Math.max(2, project.slides[i].durationSec);
      if (t < cursor + dur || i === project.slides.length - 1) {
        activeIdx = i;
        localElapsed = t - cursor;
        break;
      }
      cursor += dur;
    }

    const activeDur = Math.max(2, project.slides[activeIdx].durationSec);
    const slideProgress = Math.max(0, Math.min(1, localElapsed / activeDur));
    const prevIdx = activeIdx > 0 ? activeIdx - 1 : null;
    const inTrans = prevIdx !== null && localElapsed < TRANSITION_DURATION_SEC;

    if (inTrans && prevIdx !== null) {
      const tp = localElapsed / TRANSITION_DURATION_SEC;
      const trans = project.transitionStyle;

      if (trans.includes("Slide Push")) {
        ctx.save();
        ctx.translate(-tp * width, 0);
        drawSlideCard(ctx, width, height, project, prevIdx, 1, loadedImages, t, accentHex);
        ctx.restore();

        ctx.save();
        ctx.translate((1 - tp) * width, 0);
        drawSlideCard(ctx, width, height, project, activeIdx, slideProgress, loadedImages, t, accentHex);
        ctx.restore();
      } else if (trans.includes("Curtain Wipe")) {
        drawSlideCard(ctx, width, height, project, prevIdx, 1, loadedImages, t, accentHex);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, width * tp, height);
        ctx.clip();
        drawSlideCard(ctx, width, height, project, activeIdx, slideProgress, loadedImages, t, accentHex);
        ctx.restore();
      } else if (trans.includes("Iris")) {
        drawSlideCard(ctx, width, height, project, prevIdx, 1, loadedImages, t, accentHex);
        ctx.save();
        ctx.beginPath();
        ctx.arc(width / 2, height / 2, Math.max(width, height) * 0.78 * tp, 0, Math.PI * 2);
        ctx.clip();
        drawSlideCard(ctx, width, height, project, activeIdx, slideProgress, loadedImages, t, accentHex);
        ctx.restore();
      } else if (trans.includes("Shutter")) {
        drawSlideCard(ctx, width, height, project, activeIdx, slideProgress, loadedImages, t, accentHex);
        const flashAlpha = Math.max(0, (1 - tp) * 0.72);
        ctx.fillStyle = `rgba(237, 232, 224, ${flashAlpha})`;
        ctx.fillRect(0, 0, width, height);
      } else {
        // Silk Crossfade / Golden Dissolve
        ctx.save();
        ctx.globalAlpha = 1 - tp;
        drawSlideCard(ctx, width, height, project, prevIdx, 1, loadedImages, t, accentHex);
        ctx.restore();

        ctx.save();
        ctx.globalAlpha = tp;
        drawSlideCard(ctx, width, height, project, activeIdx, slideProgress, loadedImages, t, accentHex);
        ctx.restore();
      }
    } else {
      drawSlideCard(ctx, width, height, project, activeIdx, slideProgress, loadedImages, t, accentHex);
    }

    drawThemeOverlay(ctx, width, height, project.themeEffect, accentHex, t);
  }
  // 4. OUTRO CARD
  else {
    const outroElapsed = t - (INTRO_DURATION_SEC + slidesTotalSec);
    const p = Math.max(0, Math.min(1, outroElapsed / OUTRO_DURATION_SEC));
    const alpha = p < 0.25 ? p / 0.25 : project.outroAnimation.includes("Fade") && p > 0.82 ? (1 - p) / 0.18 : 1;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillStyle = accentHex;
    ctx.font = '600 12px "Poppins", sans-serif';
    ctx.fillText("MINDFULAI MEMORIES STUDIO", width / 2, height * 0.36);

    ctx.fillStyle = "#EDE8E0";
    ctx.font = getFontForTextStyle(project.textStyle, "headline");
    ctx.fillText(project.namesHeadline || project.title, width / 2, height * 0.47);

    ctx.fillStyle = "rgba(237, 232, 224, 0.85)";
    ctx.font = getFontForTextStyle(project.textStyle, "body");
    const lines = wrapTextLines(ctx, project.outroMessage || cat.defaultOutroMessage, width * 0.78, 2);
    lines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, height * 0.58 + idx * 22);
    });

    ctx.fillStyle = accentHex;
    ctx.font = '500 11px "Poppins", sans-serif';
    ctx.fillText("Creating Smiles · Preserving Relationships", width / 2, height * 0.72);
    ctx.restore();
  }

  // 5. WATERMARK / STUDIO CREST PLACEMENT
  if (project.watermarkEnabled) {
    const label = (project.watermarkText || "MindFulAI Memories").trim();
    ctx.save();
    ctx.font = '600 11px "Poppins", sans-serif';
    ctx.fillStyle = "rgba(237, 232, 224, 0.74)";
    const margin = 24;
    const pos = project.watermarkPosition || "bottom-right";
    if (pos === "top-left") {
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(label, margin, margin);
    } else if (pos === "top-right") {
      ctx.textAlign = "right";
      ctx.textBaseline = "top";
      ctx.fillText(label, width - margin, margin);
    } else if (pos === "bottom-left") {
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.fillText(label, margin, height - margin);
    } else {
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      ctx.fillText(label, width - margin, height - margin);
    }
    ctx.restore();
  }
}

export function pickSupportedVideoMime(): { mimeType: string; extension: "mp4" | "webm" } {
  const candidates: { mimeType: string; extension: "mp4" | "webm" }[] = [
    { mimeType: "video/mp4;codecs=avc1.42E01E,mp4a.40.2", extension: "mp4" },
    { mimeType: "video/mp4", extension: "mp4" },
    { mimeType: "video/webm;codecs=vp9,opus", extension: "webm" },
    { mimeType: "video/webm;codecs=vp8,opus", extension: "webm" },
    { mimeType: "video/webm", extension: "webm" },
  ];
  if (typeof MediaRecorder === "undefined") {
    return { mimeType: "video/webm", extension: "webm" };
  }
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mimeType)) {
      return c;
    }
  }
  return { mimeType: "", extension: "webm" };
}

export async function exportSlideshowVideo(
  project: SlideshowProjectRecord,
  audioEngine: SlideshowAudioEngine,
  onProgress: (pct: number) => void
): Promise<{ blob: Blob; mimeType: string; extension: "mp4" | "webm" }> {
  const { width, height } = getDimensionsForAspect(project.aspectRatio, true);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context is unavailable in this browser.");

  const loadedImages = await preloadSlideshowImages(project.slides.map((s) => s.src));
  const totalSec = getTotalDurationSec(project);

  const canvasStream = canvas.captureStream(30);
  const audioStream = audioEngine.getExportAudioStream();
  const combinedTracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];
  if (audioStream && project.musicVolume > 0) {
    audioStream.getAudioTracks().forEach((tr) => combinedTracks.push(tr));
  }
  const combinedStream = new MediaStream(combinedTracks);

  const chosen = pickSupportedVideoMime();
  const options: MediaRecorderOptions = chosen.mimeType
    ? { mimeType: chosen.mimeType, videoBitsPerSecond: 3_500_000 }
    : { videoBitsPerSecond: 3_500_000 };

  const recorder = new MediaRecorder(combinedStream, options);
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const stopPromise = new Promise<{ blob: Blob; mimeType: string; extension: "mp4" | "webm" }>(
    (resolve, reject) => {
      recorder.onstop = () => {
        const finalMime = recorder.mimeType || chosen.mimeType || "video/webm";
        const ext = finalMime.includes("mp4") ? "mp4" : "webm";
        resolve({
          blob: new Blob(chunks, { type: finalMime }),
          mimeType: finalMime,
          extension: ext,
        });
      };
      recorder.onerror = () => reject(new Error("Video recording failed."));
    }
  );

  // Start background music stream synced with recording
  if (project.musicVolume > 0) {
    audioEngine.start(project.musicTrackId, project.musicVolume);
  }
  recorder.start(250);

  const startMs = performance.now();
  await new Promise<void>((resolve) => {
    const tick = () => {
      const elapsedSec = (performance.now() - startMs) / 1000;
      renderSlideshowFrame(ctx, width, height, project, elapsedSec, loadedImages);
      onProgress(Math.min(99, Math.round((elapsedSec / totalSec) * 100)));

      if (elapsedSec >= totalSec) {
        onProgress(100);
        resolve();
        return;
      }
      requestAnimationFrame(tick);
    };
    tick();
  });

  recorder.stop();
  audioEngine.stop();
  return stopPromise;
}

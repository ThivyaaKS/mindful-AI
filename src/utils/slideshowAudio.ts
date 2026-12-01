import { SLIDESHOW_CATEGORIES, SlideshowMusicTrack } from "../data/slideshowCategories";

export function findMusicTrack(trackId: string): SlideshowMusicTrack {
  for (const cat of SLIDESHOW_CATEGORIES) {
    const found = cat.musicTracks.find((t) => t.id === trackId);
    if (found) return found;
  }
  return SLIDESHOW_CATEGORIES[0].musicTracks[0];
}

/**
 * Polyphonic Web Audio synthesizer + optional custom audio file router.
 * Supports both live studio preview playback and headless MediaStream export muxing.
 */
export class SlideshowAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private streamDest: MediaStreamAudioDestinationNode | null = null;
  private stepTimer: number | null = null;
  private isPlaying = false;
  private stepIndex = 0;
  private volume = 0.65;
  private currentTrack: SlideshowMusicTrack = SLIDESHOW_CATEGORIES[0].musicTracks[0];

  private customAudioEl: HTMLAudioElement | null = null;
  private customMediaSource: MediaElementAudioSourceNode | null = null;
  private customAudioUrl: string | null = null;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
      this.streamDest = this.ctx.createMediaStreamDestination();
      this.masterGain.connect(this.streamDest);
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setCustomAudioUrl(url: string | null) {
    if (this.customAudioEl) {
      this.customAudioEl.pause();
      this.customAudioEl.src = "";
    }
    this.customMediaSource = null;
    this.customAudioEl = null;
    this.customAudioUrl = url;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
    }
    if (this.customAudioEl) {
      this.customAudioEl.volume = this.volume;
    }
  }

  public setTrack(trackId: string) {
    const found = findMusicTrack(trackId);
    const changed = found.id !== this.currentTrack.id;
    this.currentTrack = found;
    if (changed && this.isPlaying && !this.customAudioUrl) {
      this.stop();
      this.start(trackId, this.volume);
    }
  }

  public getExportAudioStream(): MediaStream | null {
    this.ensureContext();
    return this.streamDest ? this.streamDest.stream : null;
  }

  public start(trackId: string, volume: number) {
    this.stop();
    this.volume = Math.max(0, Math.min(1, volume));
    this.currentTrack = findMusicTrack(trackId);
    const ctx = this.ensureContext();
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(this.volume, ctx.currentTime);
    }
    this.isPlaying = true;
    this.stepIndex = 0;

    if (this.customAudioUrl) {
      const el = new Audio(this.customAudioUrl);
      el.loop = true;
      el.crossOrigin = "anonymous";
      el.volume = 1;
      try {
        this.customMediaSource = ctx.createMediaElementSource(el);
        if (this.masterGain) {
          this.customMediaSource.connect(this.masterGain);
        }
      } catch {
        // Fallback if already attached
      }
      this.customAudioEl = el;
      void el.play().catch(() => {});
      return;
    }

    const beatMs = Math.max(260, Math.round((60 / this.currentTrack.bpm) * 500));
    this.triggerStep();
    this.stepTimer = window.setInterval(() => {
      if (this.isPlaying) {
        this.triggerStep();
      }
    }, beatMs);
  }

  public stop() {
    this.isPlaying = false;
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    if (this.customAudioEl) {
      this.customAudioEl.pause();
      this.customAudioEl.currentTime = 0;
    }
  }

  public dispose() {
    this.stop();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.streamDest = null;
    }
  }

  private triggerStep() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const track = this.currentTrack;
    const chordIdx = Math.floor(this.stepIndex / 4) % track.progression.length;
    const notePos = this.stepIndex % 4;
    const chord = track.progression[chordIdx];

    // Warm root pad at start of each bar
    if (notePos === 0) {
      const rootFreq = chord[0] / 2;
      this.playTone(rootFreq, now, 1.9, "sine", 0.22, 0.14);
      if (track.timbre === "pad" || track.timbre === "lounge") {
        chord.forEach((f) => {
          this.playTone(f, now, 1.85, "triangle", 0.08, 0.28);
        });
      }
    }

    // Arpeggio / melody voice
    const melodyFreq = chord[notePos % chord.length];
    if (track.timbre === "harp") {
      this.playTone(melodyFreq, now, 1.1, "sine", 0.18, 0.02);
      this.playTone(melodyFreq * 2, now + 0.03, 0.65, "triangle", 0.05, 0.01);
    } else if (track.timbre === "piano") {
      this.playTone(melodyFreq, now, 0.95, "triangle", 0.17, 0.015);
      this.playTone(melodyFreq * 0.5, now, 1.2, "sine", 0.09, 0.02);
    } else if (track.timbre === "acoustic") {
      this.playTone(melodyFreq, now, 0.52, "triangle", 0.16, 0.008);
      if (notePos === 2) {
        this.playTone(chord[1] * 2, now, 0.35, "sine", 0.07, 0.008);
      }
    } else if (track.timbre === "chime") {
      this.playTone(melodyFreq * 2, now, 0.8, "sine", 0.14, 0.006);
      this.playTone(melodyFreq, now, 0.55, "triangle", 0.1, 0.01);
    } else {
      // lounge / pad
      this.playTone(melodyFreq, now, 0.85, "sine", 0.13, 0.03);
    }

    this.stepIndex += 1;
  }

  private playTone(
    freq: number,
    startTime: number,
    durationSec: number,
    type: OscillatorType,
    peakGain: number,
    attackSec: number
  ) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + attackSec);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.05);
  }
}

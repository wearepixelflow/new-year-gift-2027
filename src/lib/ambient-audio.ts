import type { AmbientTrackId } from "./types";

interface TrackMeta {
  id: AmbientTrackId;
  name: string;
  subtitle: string;
  notes: number[];
  tempoMs: number;
  wave: OscillatorType;
  baseGain: number;
}

/**
 * Royalty-free generative ambient loops synthesized via Web Audio API.
 * Zero copyrighted MP3 bundling, zero broken mobile embeds, instant playback!
 */
export const AMBIENT_TRACKS: Record<AmbientTrackId, TrackMeta> = {
  "warm-piano": {
    id: "warm-piano",
    name: "Midnight Velvet",
    subtitle: "Warm slow electric piano chords",
    notes: [
      174.61, 220.0, 261.63, 329.63, 392.0, 329.63, 261.63, 220.0,
      146.83, 220.0, 261.63, 349.23, 392.0, 349.23, 261.63, 220.0,
      233.08, 293.66, 349.23, 440.0, 523.25, 440.0, 349.23, 293.66,
      196.0, 261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 261.63,
    ],
    tempoMs: 560,
    wave: "sine",
    baseGain: 0.052,
  },
  musicbox: {
    id: "musicbox",
    name: "Paper Stars",
    subtitle: "Soft nostalgic music box lullaby",
    notes: [
      523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46,
      523.25, 659.25, 987.77, 783.99, 659.25, 587.33, 523.25, 493.88,
    ],
    tempoMs: 620,
    wave: "triangle",
    baseGain: 0.03,
  },
  starlight: {
    id: "starlight",
    name: "Quiet Toast",
    subtitle: "Dreamy floating New Year chimes",
    notes: [
      261.63, 329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 329.63,
      220.0, 261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 261.63,
    ],
    tempoMs: 740,
    wave: "sine",
    baseGain: 0.045,
  },
};

export const AMBIENT_TRACK_LIST = Object.values(AMBIENT_TRACKS);

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private currentTrack: AmbientTrackId = "warm-piano";
  private playing = false;

  private ensureContext() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /** Delicate tactile wax-seal / paper-slide chime cue */
  playSealCue() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Soft airy paper brush
    const bufferSize = Math.floor(ctx.sampleRate * 0.14);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize) * 0.3;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1100, now);
    filter.Q.setValueAtTime(0.8, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.06, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
  }

  private playNote(freq: number, track: TrackMeta) {
    const ctx = this.ctx;
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1350, now);

    osc.type = track.wave;
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = "sine";
    harmonic.frequency.setValueAtTime(freq * 2, now);

    const hGain = ctx.createGain();
    hGain.gain.setValueAtTime(0.12, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(track.baseGain, now + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

    osc.connect(filter);
    harmonic.connect(hGain);
    hGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 2.3);
    harmonic.stop(now + 2.3);
  }

  start(trackId: AmbientTrackId = "warm-piano") {
    this.currentTrack = trackId;
    const ctx = this.ensureContext();
    if (!ctx) return false;

    this.stopTimer();
    this.playing = true;
    const track = AMBIENT_TRACKS[trackId] ?? AMBIENT_TRACKS["warm-piano"];
    this.playNote(track.notes[this.step % track.notes.length], track);
    this.step += 1;

    this.timer = setInterval(() => {
      if (!this.playing) return;
      this.playNote(track.notes[this.step % track.notes.length], track);
      this.step += 1;
    }, track.tempoMs);

    return true;
  }

  stop() {
    this.playing = false;
    this.stopTimer();
  }

  toggle(trackId: AmbientTrackId = this.currentTrack) {
    if (this.playing) {
      this.stop();
      return false;
    }
    return this.start(trackId);
  }

  isPlaying() {
    return this.playing;
  }

  private stopTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}

export const ambientEngine = new AmbientAudioEngine();

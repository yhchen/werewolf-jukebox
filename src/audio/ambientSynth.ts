import type { MusicTrack } from '../data/jukeboxData';

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Zero-dependency Web Audio API ambient soundtrack synthesizer.
 * Generates bespoke atmospheric gothic/tavern/suspense progressions per track
 * plus subtle UI chimes for token deduction, errors, and automatic queue transitions.
 */
class AmbientSynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private loopTimer: number | null = null;
  private stepIndex = 0;
  private activeTrack: MusicTrack | null = null;
  private isMuted = false;
  private volume = 0.42;
  private speedMultiplier = 1;
  private isRunning = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlockAndStart(track: MusicTrack | null): void {
    this.ensureContext();
    if (track) {
      this.playTrack(track);
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.06);
    }
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && !this.isMuted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  public setSpeedMultiplier(multiplier: number): void {
    if (this.speedMultiplier === multiplier) return;
    this.speedMultiplier = multiplier;
    if (this.isRunning && this.activeTrack) {
      this.restartScheduler();
    }
  }

  public playTrack(track: MusicTrack | null): void {
    if (!track) {
      this.stop();
      return;
    }
    const isSameTrack = this.activeTrack?.id === track.id && this.isRunning;
    this.activeTrack = track;
    if (isSameTrack) return;

    this.stepIndex = 0;
    this.isRunning = true;
    this.restartScheduler();
  }

  public stop(): void {
    this.isRunning = false;
    this.activeTrack = null;
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  private restartScheduler(): void {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (!this.activeTrack) return;

    const effectiveBpm = this.activeTrack.synthPreset.bpm * (this.speedMultiplier > 1 ? 1.35 : 1);
    const stepMs = Math.max(220, Math.round((60 / effectiveBpm) * 500)); // eighth-note pulse

    this.triggerStep();
    this.loopTimer = window.setInterval(() => {
      this.triggerStep();
    }, stepMs);
  }

  private triggerStep(): void {
    if (!this.activeTrack || !this.ctx || !this.masterGain || this.ctx.state !== 'running' || this.isMuted) {
      this.stepIndex += 1;
      return;
    }

    const now = this.ctx.currentTime;
    const preset = this.activeTrack.synthPreset;
    const chordIdx = Math.floor(this.stepIndex / 8) % preset.chordProgressions.length;
    const stepInBar = this.stepIndex % 8;
    const chord = preset.chordProgressions[chordIdx];

    // 1. Warm atmospheric chord pad on beat 0 of every bar
    if (stepInBar === 0) {
      const barDuration = Math.min(3.4, (60 / preset.bpm) * 3.8);
      chord.forEach((interval, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = preset.padWaveform;
        osc.frequency.setValueAtTime(midiToFreq(preset.rootMidi + interval), now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(preset.filterCutoff, now);

        const peak = (0.095 / chord.length) * (idx === 0 ? 1.2 : 0.85);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.35);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + barDuration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start(now);
        osc.stop(now + barDuration + 0.05);
      });
    }

    // 2. Melodic bell / lute / piano arpeggio motif on selected eighth-note steps
    if (stepInBar === 0 || stepInBar === 2 || stepInBar === 3 || stepInBar === 5 || stepInBar === 6) {
      const notePick = (this.stepIndex + chordIdx * 2) % preset.scaleOffsets.length;
      const octaveBoost = stepInBar === 5 ? 24 : 12;
      const midi = preset.rootMidi + preset.scaleOffsets[notePick] + octaveBoost;

      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = preset.leadWaveform;
      osc.frequency.setValueAtTime(midiToFreq(midi), now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(2600, preset.filterCutoff * 1.9), now);
      filter.frequency.exponentialRampToValueAtTime(420, now + 0.65);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.72);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.78);
    }

    // 3. Subtle low heartbeat / percussion pulse on beats 0 & 4
    if ((stepInBar === 0 || stepInBar === 4) && preset.pulseStrength > 0.15) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      const startFreq = stepInBar === 0 ? 92 : 76;
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.16);

      const amp = 0.14 * preset.pulseStrength * (stepInBar === 0 ? 1 : 0.7);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(amp, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.25);
    }

    this.stepIndex += 1;
  }

  public playCoinDeductSound(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;
    const now = ctx.currentTime;
    const freqs = [880, 1318.5, 1760];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.065);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.065);
      gain.gain.linearRampToValueAtTime(0.11, now + idx * 0.065 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.065 + 0.34);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 0.38);
    });
  }

  public playErrorChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;
    const now = ctx.currentTime;
    [220, 196].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.09);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.09);
      gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.09 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.09 + 0.28);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.32);
    });
  }

  public playTrackTransitionChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.11);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.11);
      gain.gain.linearRampToValueAtTime(0.08, now + idx * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.11 + 0.5);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.55);
    });
  }
}

export const ambientSynth = new AmbientSynthEngine();

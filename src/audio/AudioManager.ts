import { saveManager } from '../storage/SaveManager';

export class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted: boolean;
  private systemPaused = false;

  constructor() {
    this.muted = saveManager.getData().muted;
  }

  public unlock(): void {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.masterGain = this.ctx.createGain();
        this.masterGain.connect(this.ctx.destination);
        this.applyGain();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
    } catch {
      // Safe fallback
    }
  }

  private applyGain(): void {
    if (!this.ctx || !this.masterGain) return;
    const silent = this.muted || this.systemPaused;
    this.masterGain.gain.setTargetAtTime(silent ? 0 : 0.65, this.ctx.currentTime, 0.02);
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    saveManager.setMuted(this.muted);
    this.applyGain();
    if (!this.muted) this.playClick();
    return this.muted;
  }

  public setSystemPaused(paused: boolean): void {
    this.systemPaused = paused;
    this.applyGain();
  }

  private tone(freq: number, endFreq: number, dur: number, type: OscillatorType, peak: number, delay = 0): void {
    if (!this.ctx || !this.masterGain || this.muted || this.systemPaused) return;
    if (this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freq), now);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  public playClick(): void {
    this.tone(520, 680, 0.055, 'triangle', 0.16);
  }

  public playFlip(toRight: boolean): void {
    const base = toRight ? 380 : 440;
    this.tone(base, base * 1.48, 0.08, 'triangle', 0.2);
    this.tone(base * 1.9, base * 1.2, 0.045, 'sine', 0.08, 0.02);
  }

  public playBlock(): void {
    this.tone(660, 990, 0.09, 'sine', 0.2);
    this.tone(880, 1240, 0.12, 'triangle', 0.14, 0.04);
  }

  public playCrash(): void {
    this.tone(180, 62, 0.28, 'sawtooth', 0.22);
    this.tone(110, 48, 0.34, 'square', 0.12, 0.04);
  }
}

export const audioManager = new AudioManager();

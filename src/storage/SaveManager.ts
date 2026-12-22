import { GAME_CONSTANTS } from '../config/constants';

export interface SaveData {
  bestScore: number;
  bestDistance: number;
  totalBlocked: number;
  muted: boolean;
}

const DEFAULTS: SaveData = {
  bestScore: 0,
  bestDistance: 0,
  totalBlocked: 0,
  muted: false,
};

export class SaveManager {
  private data: SaveData;
  private ok: boolean;

  constructor(private readonly key = GAME_CONSTANTS.STORAGE_KEY) {
    this.ok = this.probe();
    this.data = this.load();
  }

  private probe(): boolean {
    try {
      const k = `${this.key}__t`;
      window.localStorage.setItem(k, '1');
      window.localStorage.removeItem(k);
      return true;
    } catch {
      return false;
    }
  }

  private load(): SaveData {
    if (!this.ok) return { ...DEFAULTS };
    try {
      const raw = JSON.parse(window.localStorage.getItem(this.key) || 'null');
      if (!raw || typeof raw !== 'object') return { ...DEFAULTS };
      return {
        bestScore: Number.isFinite(raw.bestScore) ? Math.max(0, Math.floor(raw.bestScore)) : 0,
        bestDistance: Number.isFinite(raw.bestDistance) ? Math.max(0, Math.floor(raw.bestDistance)) : 0,
        totalBlocked: Number.isFinite(raw.totalBlocked) ? Math.max(0, Math.floor(raw.totalBlocked)) : 0,
        muted: typeof raw.muted === 'boolean' ? raw.muted : false,
      };
    } catch {
      return { ...DEFAULTS };
    }
  }

  private save(): void {
    if (!this.ok) return;
    try {
      window.localStorage.setItem(this.key, JSON.stringify(this.data));
    } catch {
      // Ignore storage errors cleanly
    }
  }

  public getData(): Readonly<SaveData> {
    return this.data;
  }

  public getBestScore(): number {
    return this.data.bestScore;
  }

  public recordRun(score: number, distance: number, blocked: number): boolean {
    const cleanScore = Math.max(0, Math.floor(score));
    const isNewBest = cleanScore > this.data.bestScore;
    if (isNewBest) this.data.bestScore = cleanScore;
    this.data.bestDistance = Math.max(this.data.bestDistance, Math.floor(distance));
    this.data.totalBlocked += Math.max(0, Math.floor(blocked));
    this.save();
    return isNewBest;
  }

  public setMuted(muted: boolean): void {
    this.data.muted = muted;
    this.save();
  }
}

export const saveManager = new SaveManager();

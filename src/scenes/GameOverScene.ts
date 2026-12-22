import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import { GAME_CONSTANTS, PALETTE, SCENES } from '../config/constants';
import { platformAdapter } from '../platform';
import { createButton } from '../ui/Theme';
import { formatScore, getTextResolution } from '../utils/helpers';
export class GameOverScene extends Phaser.Scene {
  private busy = false;
  constructor() { super(SCENES.GAME_OVER); }
  public create(data: { score: number; bestScore: number; isNewBest: boolean }): void {
    this.busy = false; const { width, height } = this.scale; const res = getTextResolution();
    const go = (k: string) => { if (this.busy) return; this.busy = true; audioManager.playClick(); void platformAdapter.showInterstitial().finally(() => { this.scene.stop(); this.scene.stop(SCENES.GAME); this.scene.start(k); }); };
    this.add.rectangle(width / 2, height / 2, width, height, 0x050a08, 0.74).setInteractive();
    const bg = this.add.graphics(); bg.fillStyle(PALETTE.panel, 0.98).fillRoundedRect(width / 2 - 155, height / 2 - 170, 310, 340, 22).lineStyle(2, data.isNewBest ? PALETTE.accent : 0x35594f, 0.95).strokeRoundedRect(width / 2 - 155, height / 2 - 170, 310, 340, 22);
    this.add.text(width / 2, height / 2 - 124, 'TOO HEAVY', { fontFamily: GAME_CONSTANTS.FONT_FAMILY, fontSize: '22px', fontStyle: 'bold', color: PALETTE.textPrimary, letterSpacing: 2 }).setOrigin(0.5).setResolution(res);
    this.add.text(width / 2, height / 2 - 64, formatScore(data.score), { fontFamily: GAME_CONSTANTS.FONT_FAMILY, fontSize: '52px', fontStyle: 'bold', color: data.isNewBest ? PALETTE.accentCss : PALETTE.textPrimary }).setOrigin(0.5).setResolution(res);
    this.add.text(width / 2, height / 2 - 8, `BEST ${formatScore(data.bestScore)}`, { fontFamily: GAME_CONSTANTS.MONO_FAMILY, fontSize: '13px', color: PALETTE.accentCss }).setOrigin(0.5).setResolution(res);
    createButton(this, width / 2, height / 2 + 60, { w: 230, h: 48, label: 'PLAY AGAIN', primary: true, onClick: () => go(SCENES.GAME) });
    createButton(this, width / 2, height / 2 + 118, { w: 230, h: 42, label: 'MENU', primary: false, onClick: () => go(SCENES.MENU) });
    const onKey = (e: KeyboardEvent) => { if (e.code === 'Space' || e.code === 'Enter') go(SCENES.GAME); };
    window.addEventListener('keydown', onKey); this.events.once('shutdown', () => window.removeEventListener('keydown', onKey));
  }
}

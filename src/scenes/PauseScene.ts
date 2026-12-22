import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import { GAME_CONSTANTS, PALETTE, SCENES } from '../config/constants';
import { createButton } from '../ui/Theme';
import { getTextResolution } from '../utils/helpers';
import type { GameScene } from './GameScene';
export class PauseScene extends Phaser.Scene {
  constructor() { super(SCENES.PAUSE); }
  public create(): void {
    const { width, height } = this.scale; const res = getTextResolution();
    this.add.rectangle(width / 2, height / 2, width, height, 0x050a08, 0.72).setInteractive();
    const bg = this.add.graphics(); bg.fillStyle(PALETTE.panel, 0.98).fillRoundedRect(width / 2 - 140, height / 2 - 135, 280, 270, 20).lineStyle(2, 0x35594f, 0.95).strokeRoundedRect(width / 2 - 140, height / 2 - 135, 280, 270, 20);
    this.add.text(width / 2, height / 2 - 92, 'PAUSED', { fontFamily: GAME_CONSTANTS.FONT_FAMILY, fontSize: '26px', fontStyle: 'bold', color: PALETTE.textPrimary, letterSpacing: 3 }).setOrigin(0.5).setResolution(res);
    createButton(this, width / 2, height / 2 - 28, { w: 200, h: 46, label: 'RESUME', primary: true, onClick: () => { audioManager.playClick(); const gs = this.scene.get(SCENES.GAME) as GameScene; this.scene.stop(); gs.resumeFromPause(); } });
    createButton(this, width / 2, height / 2 + 28, { w: 200, h: 42, label: 'RESTART', primary: false, onClick: () => { audioManager.playClick(); this.scene.stop(); this.scene.stop(SCENES.GAME); this.scene.start(SCENES.GAME); } });
    createButton(this, width / 2, height / 2 + 80, { w: 200, h: 42, label: 'MENU', primary: false, onClick: () => { audioManager.playClick(); this.scene.stop(); this.scene.stop(SCENES.GAME); this.scene.start(SCENES.MENU); } });
    const onKey = (e: KeyboardEvent) => { if (e.code === 'Escape' || e.code === 'KeyP') { const gs = this.scene.get(SCENES.GAME) as GameScene; this.scene.stop(); gs.resumeFromPause(); } };
    window.addEventListener('keydown', onKey); this.events.once('shutdown', () => window.removeEventListener('keydown', onKey));
  }
}

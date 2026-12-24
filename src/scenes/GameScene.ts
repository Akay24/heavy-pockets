import { addAmbientBackdrop, burstFX } from '../ui/GameFX';
import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import { GAME_CONSTANTS, GameState, PALETTE, SCENES } from '../config/constants';
import { platformAdapter } from '../platform';
import { saveManager } from '../storage/SaveManager';
import { formatScore, getTextResolution } from '../utils/helpers';

interface Item { kind: 'coin' | 'bank' | 'spike'; x: number; y: number; r: number; }

export class GameScene extends Phaser.Scene {
  private gameState: GameState = 'PLAYING';
  private gfx!: Phaser.GameObjects.Graphics;
  private scoreText!: Phaser.GameObjects.Text;
  private bagText!: Phaser.GameObjects.Text;
  private py = 0;
  private vy = 0;
  private holding = false;
  private carrying = 0;
  private banked = 0;
  private items: Item[] = [];
  private spawnT = 0;
  private speed = 230;

  constructor() { super(SCENES.GAME); }

  public create(): void {
    this.cameras.main.setBackgroundColor(PALETTE.bgDeep);
    addAmbientBackdrop(this, PALETTE.accent, 14);
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => { if (this.gameState === 'PLAYING') burstFX(this, p.x, p.y, PALETTE.accent, 12); });
    this.gameState = 'PLAYING';
    this.py = this.scale.height * 0.45; this.vy = 0; this.holding = false;
    this.carrying = 0; this.banked = 0; this.items = []; this.spawnT = 0; this.speed = 230;
    this.gfx = this.add.graphics().setDepth(5);
    const res = getTextResolution();
    this.scoreText = this.add.text(this.scale.width / 2, 28, '0', { fontFamily: GAME_CONSTANTS.FONT_FAMILY, fontSize: '38px', fontStyle: 'bold', color: PALETTE.textPrimary }).setOrigin(0.5, 0).setResolution(res).setDepth(20);
    this.bagText = this.add.text(this.scale.width / 2, 72, 'BAG: 0', { fontFamily: GAME_CONSTANTS.MONO_FAMILY, fontSize: '12px', fontStyle: 'bold', color: PALETTE.accentCss }).setOrigin(0.5, 0).setResolution(res).setDepth(20);

    const down = () => { audioManager.unlock(); this.holding = true; };
    const up = () => { this.holding = false; };
    this.input.on('pointerdown', down); this.input.on('pointerup', up);
    const onKD = (e: KeyboardEvent) => { if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); down(); } else if (e.code === 'Escape' || e.code === 'KeyP') this.togglePause(); };
    const onKU = (e: KeyboardEvent) => { if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') up(); };
    window.addEventListener('keydown', onKD, { passive: false }); window.addEventListener('keyup', onKU);
    this.events.once('shutdown', () => { this.input.off('pointerdown', down); this.input.off('pointerup', up); window.removeEventListener('keydown', onKD); window.removeEventListener('keyup', onKU); });
    audioManager.unlock();     const pBtn = this.add.text(this.scale.width - 22, 22, '❚❚', {
      fontFamily: GAME_CONSTANTS.FONT_FAMILY, fontSize: '18px', fontStyle: 'bold',
      color: '#f8fafc', backgroundColor: '#00000066', padding: { x: 10, y: 6 },
    }).setOrigin(1, 0).setResolution(getTextResolution()).setDepth(35).setInteractive({ useHandCursor: true });
    pBtn.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => {
      e.stopPropagation();
      this.togglePause();
    });
    platformAdapter.reportGameStart(); this.publish();
  }

  private togglePause(): void { if (this.gameState !== 'PLAYING') return; this.gameState = 'PAUSED'; this.scene.pause(); this.scene.launch(SCENES.PAUSE); }
  public resumeFromPause(): void { if (this.gameState !== 'PAUSED') return; this.gameState = 'PLAYING'; this.scene.resume(); }
  private fail(): void {
    if (this.gameState === 'GAME_OVER') return;
    this.gameState = 'GAME_OVER'; audioManager.playCrash(); this.cameras.main.shake(180, 0.012);
    const isNewBest = saveManager.recordRun(this.banked, this.banked, this.carrying);
    platformAdapter.reportScore(this.banked);
    this.time.delayedCall(250, () => this.scene.launch(SCENES.GAME_OVER, { score: this.banked, bestScore: saveManager.getBestScore(), isNewBest }));
    this.publish();
  }
  private publish(): void { (window as unknown as Record<string, unknown>).__HEAVY_POCKETS__ = { state: this.gameState, score: this.banked, carrying: this.carrying }; }

  public update(_t: number, delta: number): void {
    if (this.gameState !== 'PLAYING') return;
    const dt = Math.min(0.05, delta / 1000);
    const { width, height } = this.scale;
    const px = Math.min(220, width * 0.25);

    this.speed = Math.min(430, this.speed + dt * 4);
    const gravity = 760 + this.carrying * 95;
    const lift = this.holding ? -1360 : 0;
    this.vy += (gravity + lift) * dt;
    this.vy = Phaser.Math.Clamp(this.vy, -460, 560);
    this.py += this.vy * dt;
    if (this.py < 24 || this.py > height - 24) { this.fail(); return; }

    this.spawnT += dt;
    if (this.spawnT >= 1.05) {
      this.spawnT = 0;
      const roll = Math.random();
      if (roll < 0.56) this.items.push({ kind: 'coin', x: width + 40, y: 90 + Math.random() * (height - 180), r: 13 });
      else if (roll < 0.78) this.items.push({ kind: 'bank', x: width + 40, y: 120 + Math.random() * (height - 240), r: 28 });
      else this.items.push({ kind: 'spike', x: width + 40, y: 100 + Math.random() * (height - 200), r: 16 });
    }

    const alive: Item[] = [];
    for (const it of this.items) {
      it.x -= this.speed * dt;
      if (Math.hypot(it.x - px, it.y - this.py) < it.r + 16) {
        if (it.kind === 'coin') { this.carrying += 1; audioManager.playFlip(true); continue; }
        if (it.kind === 'bank') { if (this.carrying > 0) { this.banked += this.carrying * 10; this.carrying = 0; audioManager.playBlock(); } continue; }
        this.fail(); return;
      }
      if (it.x > -60) alive.push(it);
    }
    this.items = alive;

    const g = this.gfx; g.clear();
    
    g.fillStyle(PALETTE.danger, 0.25).fillRect(0, 0, width, 16).fillRect(0, height - 16, width, 16);
    for (const it of this.items) {
      if (it.kind === 'coin') { g.fillStyle(PALETTE.accent, 1).fillCircle(it.x, it.y, it.r); g.fillStyle(PALETTE.accentLight, 0.7).fillCircle(it.x - 3, it.y - 3, 4); }
      else if (it.kind === 'bank') { g.fillStyle(PALETTE.bank, 0.26).fillRoundedRect(it.x - 16, it.y - 36, 32, 72, 8); g.lineStyle(3, PALETTE.bank, 1).strokeRoundedRect(it.x - 16, it.y - 36, 32, 72, 8); }
      else { g.fillStyle(PALETTE.danger, 1).fillTriangle(it.x - 16, it.y, it.x + 12, it.y - 16, it.x + 12, it.y + 16); }
    }
    const sz = 14 + Math.min(10, this.carrying * 1.2);
    g.fillStyle(PALETTE.accent, 0.3).fillCircle(px, this.py, sz + 6);
    g.fillStyle(0xf8fafc, 1).fillRoundedRect(px - sz, this.py - sz, sz * 2, sz * 2, 8);
    this.scoreText.setText(formatScore(this.banked));
    this.bagText.setText(`BAG: ${this.carrying}  (WEIGHT +${this.carrying})`);
    this.publish();
  }
}

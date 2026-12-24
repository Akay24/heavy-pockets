import { addAmbientBackdrop, burstFX, showInstructionsModal } from '../ui/GameFX';
import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import { GAME_CONSTANTS, PALETTE, SCENES } from '../config/constants';
import { saveManager } from '../storage/SaveManager';
import { createButton } from '../ui/Theme';
import { formatScore, getTextResolution } from '../utils/helpers';
export class MenuScene extends Phaser.Scene {
  constructor() { super(SCENES.MENU); }
  public create(): void {
    this.cameras.main.setBackgroundColor(PALETTE.bgDeep);
    addAmbientBackdrop(this, PALETTE.accent, 22);
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => burstFX(this, p.x, p.y, PALETTE.accent, 10));
    const { width, height } = this.scale; const res = getTextResolution();
    const g = this.add.graphics(); 
    g.fillStyle(PALETTE.accent, 0.14).fillCircle(width * 0.25, height * 0.35, 36).fillCircle(width * 0.78, height * 0.62, 46);
    this.add.text(width / 2, Math.max(48, height * 0.12), `BEST  ${formatScore(saveManager.getBestScore())}`, { fontFamily: GAME_CONSTANTS.MONO_FAMILY, fontSize: '13px', fontStyle: 'bold', color: PALETTE.accentCss, backgroundColor: '#12221e', padding: { x: 14, y: 6 } }).setOrigin(0.5).setResolution(res);
    this.add.text(width / 2, height * 0.3, 'HEAVY\nPOCKETS', { fontFamily: GAME_CONSTANTS.FONT_FAMILY, fontSize: `${width < 480 ? 48 : 64}px`, fontStyle: 'bold', color: PALETTE.textPrimary, align: 'center', lineSpacing: -4 }).setOrigin(0.5).setResolution(res);
    this.add.text(width / 2, height * 0.45, 'Hold to rise, collect coins, bank them before weight drags you down.', { fontFamily: GAME_CONSTANTS.FONT_FAMILY, fontSize: `${width < 480 ? 13 : 15}px`, color: PALETTE.textSecondary, align: 'center', wordWrap: { width: Math.min(360, width - 36) } }).setOrigin(0.5).setResolution(res);
    const bw = Math.min(240, width - 64);
    createButton(this, width / 2, height * 0.58, { w: bw, h: 54, label: 'PLAY', primary: true, onClick: () => { audioManager.unlock(); audioManager.playClick(); this.scene.start(SCENES.GAME); } });
    createButton(this, width / 2, height * 0.68, { w: Math.min(180, bw), h: 40, label: audioManager.isMuted() ? 'SOUND: OFF' : 'SOUND: ON', primary: false, onClick: () => { audioManager.unlock(); audioManager.toggleMute(); this.scene.restart(); } });
    createButton(this, width / 2, Math.min(height - 64, height * 0.77), {
      w: Math.min(180, bw),
      h: 40,
      label: 'HOW TO PLAY',
      primary: false,
      onClick: () => {
        audioManager.unlock();
        audioManager.playClick();
        showInstructionsModal(this, {"title":"HEAVY POCKETS","goal":"Collect gold coins and pass through green bank gates to cash them in. More coins make you heavier!","desktop":"Hold Mouse / Space / W / Up to rise · Release to drop · Esc/P to pause","mobile":"Hold anywhere to rise · Release to drop · Top-right ❚❚ to pause","tip":"Bank small bags often so gravity does not drag you into spikes."});
      },
    });

    const onKey = (e: KeyboardEvent) => { if (e.code === 'Space' || e.code === 'Enter') { audioManager.unlock(); audioManager.playClick(); this.scene.start(SCENES.GAME); } };
    window.addEventListener('keydown', onKey); const onR = () => this.scene.restart(); this.scale.on('resize', onR);
    this.events.once('shutdown', () => { window.removeEventListener('keydown', onKey); this.scale.off('resize', onR); });
    (window as unknown as Record<string, unknown>).__HEAVY_POCKETS__ = { state: 'MENU', bestScore: saveManager.getBestScore() };
  }
}

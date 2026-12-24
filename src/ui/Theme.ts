import Phaser from 'phaser';
import { GAME_CONSTANTS, PALETTE } from '../config/constants';
import { getTextResolution } from '../utils/helpers';

export function createButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  opts: { w: number; h: number; label: string; primary?: boolean; onClick: () => void }
): Phaser.GameObjects.Container {
  const { w, h, label, primary = true, onClick } = opts;
  const c = scene.add.container(x, y);
  const bg = scene.add.graphics();
  const r = Math.min(14, h * 0.3);

  const draw = (hv = false, pressed = false) => {
    const oy = pressed ? 3 : 0;
    bg.clear();
    // Soft outer glow on primary hover
    if (primary && hv) {
      bg.fillStyle(PALETTE.accent, 0.2);
      bg.fillRoundedRect(-w / 2 - 5, -h / 2 - 4 + oy, w + 10, h + 10, r + 4);
    }
    // Grounded drop shadow
    bg.fillStyle(0x000000, pressed ? 0.25 : 0.45);
    bg.fillRoundedRect(-w / 2, -h / 2 + (pressed ? 2 : 5), w, h, r);
    // Main bevel body
    bg.fillStyle(primary ? (hv ? PALETTE.accentLight : PALETTE.accent) : (hv ? 0x334155 : PALETTE.panel), 1);
    bg.fillRoundedRect(-w / 2, -h / 2 + oy, w, h, r);
    // Top specular highlight band
    bg.fillStyle(0xffffff, primary ? 0.24 : 0.08);
    bg.fillRoundedRect(-w / 2 + 4, -h / 2 + 3 + oy, w - 8, h * 0.42, Math.max(4, r - 3));
    // Crisp border
    bg.lineStyle(2, primary ? PALETTE.accentLight : 0x64748b, hv ? 1 : 0.8);
    bg.strokeRoundedRect(-w / 2, -h / 2 + oy, w, h, r);
  };

  draw(false, false);

  const t = scene.add.text(0, 0, label, {
    fontFamily: GAME_CONSTANTS.FONT_FAMILY,
    fontSize: `${primary ? 17 : 14}px`,
    fontStyle: 'bold',
    color: primary ? '#090d14' : '#f8fafc',
    letterSpacing: 1.5,
  }).setOrigin(0.5).setResolution(getTextResolution());

  const z = scene.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
  z.on('pointerover', () => {
    draw(true, false);
    scene.tweens.add({ targets: c, scale: 1.03, duration: 90, ease: 'Quad.easeOut' });
  });
  z.on('pointerout', () => {
    draw(false, false);
    scene.tweens.add({ targets: c, scale: 1.0, duration: 110, ease: 'Quad.easeOut' });
  });
  z.on('pointerdown', () => {
    draw(true, true);
    scene.tweens.add({ targets: c, scale: 0.96, duration: 60, yoyo: true, ease: 'Quad.easeOut' });
    onClick();
  });

  c.add([bg, t, z]);
  return c;
}

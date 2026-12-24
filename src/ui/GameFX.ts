import Phaser from 'phaser';
import { getTextResolution } from '../utils/helpers';

/**
 * Shared procedural FX & juice layer (inspired by Effekseer + modern bloom/depth cues).
 * Adds ambient parallax bokeh halos, shockwave rings, radial particle bursts,
 * floating score/feedback popups, and subtle flash pulses with zero external assets.
 */
export function addAmbientBackdrop(scene: Phaser.Scene, accentColor: number, count = 18): void {
  const { width, height } = scene.scale;

  // Layered subtle radial glow halos for depth
  const halo1 = scene.add.circle(width * 0.25, height * 0.28, Math.min(width, height) * 0.34, accentColor, 0.055).setDepth(-8);
  const halo2 = scene.add.circle(width * 0.78, height * 0.72, Math.min(width, height) * 0.38, accentColor, 0.045).setDepth(-8);
  scene.tweens.add({ targets: halo1, scale: 1.18, alpha: 0.09, duration: 3600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  scene.tweens.add({ targets: halo2, scale: 1.14, alpha: 0.08, duration: 4200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

  // Drifting ambient bokeh / dust motes
  for (let i = 0; i < count; i++) {
    const r = 1.5 + Math.random() * 3.5;
    const x = Math.random() * width;
    const y = Math.random() * height;
    const mote = scene.add.circle(x, y, r, accentColor, 0.14 + Math.random() * 0.22).setDepth(-6);
    scene.tweens.add({
      targets: mote,
      y: y - 40 - Math.random() * 70,
      x: x + (Math.random() - 0.5) * 40,
      alpha: { from: mote.alpha, to: 0.04 },
      duration: 4500 + Math.random() * 4500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }
}

export function burstFX(scene: Phaser.Scene, x: number, y: number, color: number, count = 12): void {
  // Expanding shockwave ring
  const ring = scene.add.circle(x, y, 7).setStrokeStyle(2.5, color, 0.92).setDepth(40);
  scene.tweens.add({
    targets: ring,
    scale: 3.6,
    alpha: 0,
    duration: 380,
    ease: 'Cubic.easeOut',
    onComplete: () => ring.destroy(),
  });

  // Soft center glow flash
  const flash = scene.add.circle(x, y, 10, 0xffffff, 0.45).setDepth(41);
  scene.tweens.add({
    targets: flash,
    scale: 2.2,
    alpha: 0,
    duration: 180,
    ease: 'Quad.easeOut',
    onComplete: () => flash.destroy(),
  });

  // Radial spark particles
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.28;
    const dist = 30 + Math.random() * 46;
    const p = scene.add.circle(x, y, 2.2 + Math.random() * 2.2, i % 3 === 0 ? 0xffffff : color, 0.95).setDepth(42);
    scene.tweens.add({
      targets: p,
      x: x + Math.cos(angle) * dist,
      y: y + Math.sin(angle) * dist,
      alpha: 0,
      scale: 0.15,
      duration: 320 + Math.random() * 190,
      ease: 'Cubic.easeOut',
      onComplete: () => p.destroy(),
    });
  }
}

export function floatPopup(scene: Phaser.Scene, x: number, y: number, text: string, color = '#f8fafc'): void {
  const t = scene.add.text(x, y, text, {
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif",
    fontSize: '18px',
    fontStyle: 'bold',
    color,
  }).setOrigin(0.5).setResolution(getTextResolution()).setDepth(50);

  scene.tweens.add({
    targets: t,
    y: y - 44,
    alpha: 0,
    scale: 1.12,
    duration: 620,
    ease: 'Cubic.easeOut',
    onComplete: () => t.destroy(),
  });
}

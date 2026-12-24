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


export interface InstructionsConfig {
  title: string;
  goal: string;
  desktop: string;
  mobile: string;
  tip?: string;
}

export function showInstructionsModal(scene: Phaser.Scene, info: InstructionsConfig): () => void {
  const { width, height } = scene.scale;
  const res = getTextResolution();
  const cardW = Math.min(430, width - 36);
  const cardH = Math.min(390, height - 60);
  const cx = width / 2;
  const cy = height / 2;

  const container = scene.add.container(0, 0).setDepth(120);

  const backdrop = scene.add.rectangle(cx, cy, width, height, 0x020617, 0.84)
    .setInteractive({ useHandCursor: false });
  container.add(backdrop);

  const panel = scene.add.graphics();
  panel.fillStyle(0x000000, 0.45).fillRoundedRect(cx - cardW / 2, cy - cardH / 2 + 8, cardW, cardH, 20);
  panel.fillStyle(0x0f172a, 0.98).fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 20);
  panel.lineStyle(2, 0x38bdf8, 0.65).strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 20);
  container.add(panel);

  const padX = cx - cardW / 2 + 24;
  const wrapW = cardW - 48;

  const header = scene.add.text(cx, cy - cardH / 2 + 30, 'HOW TO PLAY', {
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif",
    fontSize: '12px',
    fontStyle: 'bold',
    color: '#38bdf8',
    letterSpacing: 2,
  }).setOrigin(0.5).setResolution(res);
  container.add(header);

  const title = scene.add.text(cx, cy - cardH / 2 + 56, info.title, {
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif",
    fontSize: '22px',
    fontStyle: 'bold',
    color: '#f8fafc',
  }).setOrigin(0.5).setResolution(res);
  container.add(title);

  let y = cy - cardH / 2 + 88;
  const addSection = (label: string, body: string, color = '#94a3b8') => {
    const lbl = scene.add.text(padX, y, label, {
      fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#38bdf8',
    }).setResolution(res);
    container.add(lbl);
    y += 17;
    const txt = scene.add.text(padX, y, body, {
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif",
      fontSize: '13.5px',
      color,
      wordWrap: { width: wrapW },
      lineSpacing: 3,
    }).setResolution(res);
    container.add(txt);
    y += txt.height + 16;
  };

  addSection('GOAL', info.goal, '#e2e8f0');
  addSection('DESKTOP', info.desktop, '#cbd5e1');
  addSection('MOBILE', info.mobile, '#cbd5e1');
  if (info.tip) addSection('TIP', info.tip, '#fde68a');

  const btnW = 156;
  const btnH = 42;
  const btnY = cy + cardH / 2 - 38;
  const btnGfx = scene.add.graphics();
  btnGfx.fillStyle(0x38bdf8, 1).fillRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
  btnGfx.fillStyle(0xffffff, 0.25).fillRoundedRect(cx - btnW / 2 + 6, btnY - btnH / 2 + 4, btnW - 12, btnH * 0.34, 8);
  container.add(btnGfx);

  const btnLabel = scene.add.text(cx, btnY, 'GOT IT', {
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif",
    fontSize: '14px',
    fontStyle: 'bold',
    color: '#020617',
  }).setOrigin(0.5).setResolution(res);
  container.add(btnLabel);

  const btnHit = scene.add.rectangle(cx, btnY, btnW, btnH, 0x000000, 0).setInteractive({ useHandCursor: true });
  container.add(btnHit);

  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    window.removeEventListener('keydown', onKey, true);
    container.destroy();
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      e.stopImmediatePropagation();
      close();
    }
  };
  window.addEventListener('keydown', onKey, true);
  btnHit.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => {
    e.stopPropagation();
    close();
  });
  backdrop.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => {
    e.stopPropagation();
    close();
  });
  scene.events.once('shutdown', close);
  return close;
}

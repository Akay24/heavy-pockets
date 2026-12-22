import Phaser from 'phaser';
import { PALETTE } from './constants';
export function createPhaserConfig(parent: string, scenes: Phaser.Types.Scenes.SceneType[]): Phaser.Types.Core.GameConfig {
  return { type: Phaser.AUTO, parent, backgroundColor: PALETTE.bgDeep, scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH, width: window.innerWidth, height: window.innerHeight }, render: { antialias: true, powerPreference: 'high-performance' }, input: { activePointers: 2, touch: { capture: true } }, fps: { target: 60, smoothStep: true }, scene: scenes };
}

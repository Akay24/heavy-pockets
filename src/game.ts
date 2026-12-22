import Phaser from 'phaser';
import { audioManager } from './audio/AudioManager';
import { SCENES } from './config/constants';
import { createPhaserConfig } from './config/gameConfig';
import { platformAdapter } from './platform';
import { BootScene } from './scenes/BootScene';
import { GameOverScene } from './scenes/GameOverScene';
import { GameScene } from './scenes/GameScene';
import { MenuScene } from './scenes/MenuScene';
import { PauseScene } from './scenes/PauseScene';
import { PreloadScene } from './scenes/PreloadScene';
export function startGame(parent = 'game-container'): Phaser.Game {
  const game = new Phaser.Game(createPhaserConfig(parent, [BootScene, PreloadScene, MenuScene, GameScene, PauseScene, GameOverScene]));
  const pause = () => { audioManager.setSystemPaused(true); if (game.scene.isActive(SCENES.GAME)) game.scene.pause(SCENES.GAME); };
  const resume = () => { audioManager.setSystemPaused(false); if (game.scene.isPaused(SCENES.GAME) && !game.scene.isActive(SCENES.PAUSE)) game.scene.resume(SCENES.GAME); };
  platformAdapter.init({ onPause: pause, onResume: resume });
  const onVis = () => (document.hidden ? pause() : resume());
  document.addEventListener('visibilitychange', onVis);
  game.events.once('destroy', () => { document.removeEventListener('visibilitychange', onVis); platformAdapter.destroy(); });
  return game;
}

import Phaser from 'phaser';
import { SCENES } from '../config/constants';
import { platformAdapter } from '../platform';

export class PreloadScene extends Phaser.Scene {
  constructor() { super(SCENES.PRELOAD); }

  public create(): void {
    if (!this.textures.exists('spark')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillCircle(5, 5, 5);
      g.generateTexture('spark', 10, 10);
      g.destroy();
    }
    void platformAdapter.reportLoaded().finally(() => {
      this.scene.start(SCENES.MENU);
    });
  }
}

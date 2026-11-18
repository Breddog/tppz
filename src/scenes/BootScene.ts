import Phaser from 'phaser';
import { WorldGenerationSystem } from '@/systems/WorldGenerationSystem';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload(): void {
    // Show loading screen
    const graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(0x1a1a2e, 1);
    graphics.fillRect(0, 0, this.cameras.main.width, this.cameras.main.height);
    graphics.generateTexture('loadingBg', this.cameras.main.width, this.cameras.main.height);
    graphics.destroy();

    this.add.image(0, 0, 'loadingBg').setOrigin(0);

    const loadingText = this.add.text(
      this.cameras.main.width / 2,
      this.cameras.main.height / 2 - 40,
      'WORLD RISE',
      { font: 'bold 48px Arial', color: '#7ec8c2', align: 'center' }
    );
    loadingText.setOrigin(0.5);

    const subText = this.add.text(
      this.cameras.main.width / 2,
      this.cameras.main.height / 2 + 20,
      'Loading...',
      { font: '16px Arial', color: '#a0d995', align: 'center' }
    );
    subText.setOrigin(0.5);
  }

  create(): void {
    // Create placeholder textures for all entities
    WorldGenerationSystem.createPlaceholderTextures(this);

    // Go to main menu
    this.scene.start('MainMenu');
  }
}

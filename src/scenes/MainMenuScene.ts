import Phaser from 'phaser';
import { SaveManager } from '@/persistence/SaveManager';

export class MainMenuScene extends Phaser.Scene {
  constructor() {
    super('MainMenu');
  }

  create(): void {
    const { width, height } = this.cameras.main;

    // Background
    const graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(0x1a1a2e, 1);
    graphics.fillRect(0, 0, width, height);
    graphics.generateTexture('menuBg', width, height);
    graphics.destroy();

    this.add.image(0, 0, 'menuBg').setOrigin(0);

    // Add gradient effect
    const gradGraphics = this.add.graphics();
    gradGraphics.fillStyle(0x667eea, 1);
    gradGraphics.fillRect(0, 0, width, height);
    gradGraphics.setAlpha(0.1);

    // Title
    const title = this.add.text(width / 2, height / 2 - 100, 'WORLD RISE', {
      font: 'bold 64px Arial',
      color: '#7ec8c2',
      align: 'center',
      stroke: '#000000',
      strokeThickness: 4,
    });
    title.setOrigin(0.5);
    title.setDepth(10);

    // Subtitle
    const subtitle = this.add.text(width / 2, height / 2 - 20, 'Build the World, Compete for Glory', {
      font: 'italic 20px Arial',
      color: '#a0d995',
      align: 'center',
    });
    subtitle.setOrigin(0.5);
    subtitle.setDepth(10);

    // Check for existing save
    const hasSave = SaveManager.hasSave();

    // Buttons
    const buttonY = height / 2 + 60;
    const buttonSpacing = 60;

    if (hasSave) {
      this.createButton(width / 2, buttonY, 'Continue Game', 200, 50, () => {
        this.scene.start('WorldScene');
      });

      this.createButton(width / 2, buttonY + buttonSpacing, 'New Game', 200, 50, () => {
        this.scene.start('CharacterCreation');
      });

      this.createButton(width / 2, buttonY + buttonSpacing * 2, 'Settings', 200, 50, () => {
        this.scene.start('Settings');
      });
    } else {
      this.createButton(width / 2, buttonY, 'New Game', 200, 50, () => {
        this.scene.start('CharacterCreation');
      });

      this.createButton(width / 2, buttonY + buttonSpacing, 'Settings', 200, 50, () => {
        this.scene.start('Settings');
      });
    }
  }

  private createButton(
    x: number,
    y: number,
    label: string,
    width: number,
    height: number,
    callback: () => void
  ): void {
    const container = this.add.container(x, y);

    const bg = this.make.graphics({ x: 0, y: 0 });
    bg.fillStyle(0x667eea, 1);
    bg.fillRoundedRect(-width / 2, -height / 2, width, height, 10);
    bg.generateTexture('btnBg', width, height);
    bg.destroy();

    const bgSprite = this.add.sprite(0, 0, 'btnBg');

    const text = this.add.text(0, 0, label, {
      font: 'bold 18px Arial',
      color: '#ffffff',
      align: 'center',
    });
    text.setOrigin(0.5);

    container.add([bgSprite, text]);
    container.setInteractive(new Phaser.Geom.Rectangle(-width / 2, -height / 2, width, height), Phaser.Geom.Rectangle.Contains);

    container.on('pointerover', () => {
      bgSprite.setTint(0x764ba2);
      text.setScale(1.1);
    });

    container.on('pointerout', () => {
      bgSprite.clearTint();
      text.setScale(1);
    });

    container.on('pointerdown', callback);
  }
}

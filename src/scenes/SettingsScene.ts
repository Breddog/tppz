import Phaser from 'phaser';
import { SaveManager } from '@/persistence/SaveManager';

export class SettingsScene extends Phaser.Scene {
  constructor() {
    super('Settings');
  }

  create(): void {
    const { width, height } = this.cameras.main;

    // Background
    const graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(0x1a1a2e, 1);
    graphics.fillRect(0, 0, width, height);
    graphics.generateTexture('settingsBg', width, height);
    graphics.destroy();

    this.add.image(0, 0, 'settingsBg').setOrigin(0);

    // Title
    const title = this.add.text(width / 2, 60, 'Settings', {
      font: 'bold 48px Arial',
      color: '#7ec8c2',
      align: 'center',
    });
    title.setOrigin(0.5);

    // Options
    const optionsY = 150;
    const spacing = 70;

    // Sound option
    this.add.text(width / 2 - 200, optionsY, 'Sound Effects:', {
      font: 'bold 18px Arial',
      color: '#a0d995',
    });
    this.createToggleButton(width / 2 + 100, optionsY, true, (value) => {
      // Sound toggle
    });

    // Reset progress
    this.add.text(width / 2 - 200, optionsY + spacing, 'Reset Progress:', {
      font: 'bold 18px Arial',
      color: '#a0d995',
    });
    this.createDangerButton(width / 2 + 100, optionsY + spacing, 'Reset', () => {
      if (confirm('Are you sure? This will delete all progress.')) {
        SaveManager.reset();
        this.scene.start('MainMenu');
      }
    });

    // Back button
    this.createBackButton(width / 2, height - 80);
  }

  private createToggleButton(x: number, y: number, initialValue: boolean, callback: (value: boolean) => void): void {
    const container = this.add.container(x, y);
    let currentValue = initialValue;

    const bg = this.make.graphics({ x: 0, y: 0 });
    bg.fillStyle(currentValue ? 0x667eea : 0x444444, 1);
    bg.fillRoundedRect(-40, -20, 80, 40, 10);
    bg.generateTexture('toggleBg', 80, 40);
    bg.destroy();

    const bgSprite = this.add.sprite(0, 0, 'toggleBg');

    const text = this.add.text(0, 0, currentValue ? 'ON' : 'OFF', {
      font: 'bold 14px Arial',
      color: '#ffffff',
      align: 'center',
    });
    text.setOrigin(0.5);

    container.add([bgSprite, text]);
    container.setInteractive(new Phaser.Geom.Rectangle(-40, -20, 80, 40), Phaser.Geom.Rectangle.Contains);

    container.on('pointerdown', () => {
      currentValue = !currentValue;
      bgSprite.setTint(currentValue ? 0x667eea : 0x444444);
      text.setText(currentValue ? 'ON' : 'OFF');
      callback(currentValue);
    });
  }

  private createDangerButton(x: number, y: number, label: string, callback: () => void): void {
    const btn = this.add.text(x, y, label, {
      font: 'bold 16px Arial',
      color: '#ffffff',
      backgroundColor: '#e74c3c',
      padding: { x: 20, y: 10 },
      align: 'center',
    });
    btn.setOrigin(0.5);
    btn.setInteractive({ useHandCursor: true });
    btn.on('pointerover', () => {
      btn.setBackgroundColor('#c0392b');
    });
    btn.on('pointerout', () => {
      btn.setBackgroundColor('#e74c3c');
    });
    btn.on('pointerdown', callback);
  }

  private createBackButton(x: number, y: number): void {
    const backBtn = this.add.text(x, y, '← Back to Menu', {
      font: 'bold 18px Arial',
      color: '#ffffff',
      backgroundColor: '#4a90a4',
      padding: { x: 30, y: 12 },
      align: 'center',
    });
    backBtn.setOrigin(0.5);
    backBtn.setInteractive({ useHandCursor: true });
    backBtn.on('pointerover', () => {
      backBtn.setBackgroundColor('#667eea');
    });
    backBtn.on('pointerout', () => {
      backBtn.setBackgroundColor('#4a90a4');
    });
    backBtn.on('pointerdown', () => {
      this.scene.start('MainMenu');
    });
  }
}

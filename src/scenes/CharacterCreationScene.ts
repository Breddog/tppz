import Phaser from 'phaser';
import { SaveManager, createDefaultGameSave } from '@/persistence/SaveManager';

export class CharacterCreationScene extends Phaser.Scene {
  private playerName: string = '';
  private selectedCountry: string = 'ukraine';
  private inputField: HTMLInputElement | null = null;

  constructor() {
    super('CharacterCreation');
  }

  create(): void {
    const { width, height } = this.cameras.main;

    // Background
    const graphics = this.make.graphics({ x: 0, y: 0 });
    graphics.fillStyle(0x1a1a2e, 1);
    graphics.fillRect(0, 0, width, height);
    graphics.generateTexture('menuBg2', width, height);
    graphics.destroy();

    this.add.image(0, 0, 'menuBg2').setOrigin(0);

    // Title
    const title = this.add.text(width / 2, 60, 'Create Your Character', {
      font: 'bold 48px Arial',
      color: '#7ec8c2',
      align: 'center',
    });
    title.setOrigin(0.5);

    // Name input
    this.add.text(width / 2 - 150, 150, 'Character Name:', {
      font: 'bold 18px Arial',
      color: '#a0d995',
    });

    this.inputField = document.createElement('input');
    this.inputField.type = 'text';
    this.inputField.placeholder = 'Enter your name';
    this.inputField.style.cssText = `
      position: absolute;
      left: ${(width / 2 - 100).toString()}px;
      top: 180px;
      width: 300px;
      padding: 10px;
      font-size: 16px;
      background: rgba(74, 144, 164, 0.1);
      border: 2px solid #4a90a4;
      border-radius: 8px;
      color: white;
      font-family: Arial, sans-serif;
      z-index: 100;
    `;
    this.inputField.maxLength = 20;
    document.body.appendChild(this.inputField);
    this.inputField.focus();

    // Country selection
    this.add.text(width / 2 - 150, 260, 'Select Country:', {
      font: 'bold 18px Arial',
      color: '#a0d995',
    });

    const countries = [
      { name: 'Ukraine', flag: '🇺🇦', id: 'ukraine' },
      { name: 'Japan', flag: '🇯🇵', id: 'japan', disabled: true },
      { name: 'Germany', flag: '🇩🇪', id: 'germany', disabled: true },
    ];

    countries.forEach((country, index) => {
      const x = width / 2 - 150 + index * 120;
      this.createCountryButton(x, 310, country, () => {
        if (!country.disabled) {
          this.selectedCountry = country.id;
        }
      });
    });

    // Start button
    this.createStartButton(width / 2, height - 100);

    // Back button
    this.createBackButton(50, height - 50);
  }

  private createCountryButton(
    x: number,
    y: number,
    country: any,
    callback: () => void
  ): void {
    const container = this.add.container(x, y);

    const bg = this.make.graphics({ x: 0, y: 0 });
    bg.fillStyle(country.disabled ? 0x444444 : 0x4a90a4, 1);
    bg.fillRoundedRect(-50, -40, 100, 80, 8);
    bg.generateTexture('countryBtn', 100, 80);
    bg.destroy();

    const bgSprite = this.add.sprite(0, 0, 'countryBtn');

    const flagText = this.add.text(-10, -10, country.flag, { font: '32px Arial' });
    flagText.setOrigin(0.5);

    const nameText = this.add.text(-10, 15, country.name, {
      font: 'bold 12px Arial',
      color: '#ffffff',
      align: 'center',
    });
    nameText.setOrigin(0.5);

    if (country.disabled) {
      nameText.setColor('#888888');
      nameText.setText('Soon');
    }

    container.add([bgSprite, flagText, nameText]);

    if (!country.disabled) {
      container.setInteractive(new Phaser.Geom.Rectangle(-50, -40, 100, 80), Phaser.Geom.Rectangle.Contains);
      container.on('pointerover', () => {
        bgSprite.setTint(0x667eea);
      });
      container.on('pointerout', () => {
        bgSprite.clearTint();
      });
      container.on('pointerdown', callback);
    }
  }

  private createStartButton(x: number, y: number): void {
    const startBtn = this.add.text(x, y, 'Start Game', {
      font: 'bold 20px Arial',
      color: '#ffffff',
      backgroundColor: '#667eea',
      padding: { x: 30, y: 15 },
      align: 'center',
    });
    startBtn.setOrigin(0.5);
    startBtn.setInteractive({ useHandCursor: true });
    startBtn.on('pointerover', () => {
      startBtn.setBackgroundColor('#764ba2');
    });
    startBtn.on('pointerout', () => {
      startBtn.setBackgroundColor('#667eea');
    });
    startBtn.on('pointerdown', () => {
      this.startGame();
    });
  }

  private createBackButton(x: number, y: number): void {
    const backBtn = this.add.text(x, y, '← Back', {
      font: 'bold 16px Arial',
      color: '#ffffff',
      backgroundColor: '#4a90a4',
      padding: { x: 15, y: 8 },
      align: 'center',
    });
    backBtn.setInteractive({ useHandCursor: true });
    backBtn.on('pointerover', () => {
      backBtn.setBackgroundColor('#667eea');
    });
    backBtn.on('pointerout', () => {
      backBtn.setBackgroundColor('#4a90a4');
    });
    backBtn.on('pointerdown', () => {
      this.cleanup();
      this.scene.start('MainMenu');
    });
  }

  private startGame(): void {
    const name = this.inputField?.value?.trim();

    if (!name || name.length === 0) {
      alert('Please enter a character name');
      return;
    }

    // Create new game save
    const gameSave = createDefaultGameSave(name, this.selectedCountry);
    SaveManager.save(gameSave);

    this.cleanup();
    this.scene.start('WorldScene');
  }

  private cleanup(): void {
    if (this.inputField && this.inputField.parentElement) {
      this.inputField.parentElement.removeChild(this.inputField);
    }
  }

  shutdown(): void {
    this.cleanup();
  }
}

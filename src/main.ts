import Phaser from 'phaser';
import { GAME_CONFIG } from '@/game/GameConfig';
import { BootScene } from '@/scenes/BootScene';
import { MainMenuScene } from '@/scenes/MainMenuScene';
import { CharacterCreationScene } from '@/scenes/CharacterCreationScene';
import { SettingsScene } from '@/scenes/SettingsScene';
import { WorldScene } from '@/scenes/WorldScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: GAME_CONFIG.width,
  height: GAME_CONFIG.height,
  physics: {
    default: 'arcade',
    arcade: GAME_CONFIG.physics.arcade,
  },
  render: GAME_CONFIG.render,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    min: {
      width: 800,
      height: 600,
    },
    max: {
      width: 1920,
      height: 1440,
    },
  },
  scene: [BootScene, MainMenuScene, CharacterCreationScene, SettingsScene, WorldScene],
};

const game = new Phaser.Game(config);

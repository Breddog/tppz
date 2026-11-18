import Phaser from 'phaser';
import { getAllResources } from '@/data/resources';

export interface WorldConfig {
  width: number;
  height: number;
  seed?: number;
}

export class WorldGenerationSystem {
  private scene: Phaser.Scene;
  private worldWidth: number;
  private worldHeight: number;

  constructor(scene: Phaser.Scene, config: WorldConfig) {
    this.scene = scene;
    this.worldWidth = config.width;
    this.worldHeight = config.height;
  }

  generateWorld(): Map<string, { x: number; y: number; type: string }[]> {
    const resourceLocations: Map<string, { x: number; y: number; type: string }[]> =
      new Map();

    // Forest areas with trees
    this.generateForestAreas();

    // Field areas
    this.generateFieldAreas();

    // Rocky areas
    this.generateRockyAreas();

    // River and water
    this.generateWaterFeatures();

    // Distribute resources
    this.distributeResources(resourceLocations);

    return resourceLocations;
  }

  private generateForestAreas(): void {
    // Create visual forest areas
    for (let i = 0; i < 15; i++) {
      const x = Phaser.Math.Between(100, this.worldWidth - 100);
      const y = Phaser.Math.Between(100, this.worldHeight - 100);
      const radius = Phaser.Math.Between(80, 150);

      this.createTreeCluster(x, y, radius);
    }
  }

  private generateFieldAreas(): void {
    // Create visual field areas
    for (let i = 0; i < 8; i++) {
      const x = Phaser.Math.Between(100, this.worldWidth - 100);
      const y = Phaser.Math.Between(100, this.worldHeight - 100);
      const radius = Phaser.Math.Between(100, 200);

      this.createFieldCluster(x, y, radius);
    }
  }

  private generateRockyAreas(): void {
    // Create visual rocky areas
    for (let i = 0; i < 6; i++) {
      const x = Phaser.Math.Between(100, this.worldWidth - 100);
      const y = Phaser.Math.Between(100, this.worldHeight - 100);
      const radius = Phaser.Math.Between(80, 120);

      this.createRockyCluster(x, y, radius);
    }
  }

  private generateWaterFeatures(): void {
    // Create a winding river
    const startX = this.worldWidth / 2;
    let currentX = startX;
    let currentY = 0;

    while (currentY < this.worldHeight) {
      currentX += Phaser.Math.Between(-50, 50);
      currentX = Phaser.Math.Clamp(currentX, 100, this.worldWidth - 100);

      this.createWaterStrip(currentX, currentY, 60);
      currentY += 50;
    }
  }

  private createTreeCluster(centerX: number, centerY: number, radius: number): void {
    const treeCount = Phaser.Math.Between(10, 20);

    for (let i = 0; i < treeCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * radius;
      const x = centerX + Math.cos(angle) * distance;
      const y = centerY + Math.sin(angle) * distance;

      this.createTree(x, y);
    }
  }

  private createFieldCluster(centerX: number, centerY: number, radius: number): void {
    const grassCount = Phaser.Math.Between(5, 15);

    for (let i = 0; i < grassCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * radius;
      const x = centerX + Math.cos(angle) * distance;
      const y = centerY + Math.sin(angle) * distance;

      this.createGrass(x, y);
    }
  }

  private createRockyCluster(centerX: number, centerY: number, radius: number): void {
    const rockCount = Phaser.Math.Between(5, 15);

    for (let i = 0; i < rockCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * radius;
      const x = centerX + Math.cos(angle) * distance;
      const y = centerY + Math.sin(angle) * distance;

      this.createRock(x, y);
    }
  }

  private createWaterStrip(centerX: number, centerY: number, radius: number): void {
    const waterCount = Phaser.Math.Between(3, 8);

    for (let i = 0; i < waterCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * radius;
      const x = centerX + Math.cos(angle) * distance;
      const y = centerY + Math.sin(angle) * distance;

      this.createWater(x, y);
    }
  }

  private createTree(x: number, y: number): void {
    const graphics = this.scene.make.graphics({ x, y });
    graphics.fillStyle(0x228b22, 1);
    graphics.fillCircle(0, 0, 25);
    graphics.fillStyle(0x654321, 1);
    graphics.fillRect(-8, 20, 16, 30);
    graphics.generateTexture('tree', 50, 60);
    graphics.destroy();

    const sprite = this.scene.add.sprite(x, y, 'tree');
    sprite.setDepth(10);
  }

  private createGrass(x: number, y: number): void {
    const graphics = this.scene.make.graphics({ x, y });
    graphics.fillStyle(0x90ee90, 1);
    graphics.fillCircle(0, 0, 15);
    graphics.generateTexture('grass', 40, 40);
    graphics.destroy();

    const sprite = this.scene.add.sprite(x, y, 'grass');
    sprite.setDepth(5);
  }

  private createRock(x: number, y: number): void {
    const graphics = this.scene.make.graphics({ x, y });
    graphics.fillStyle(0x808080, 1);
    graphics.fillPoints([
      { x: -15, y: -15 },
      { x: 15, y: -10 },
      { x: 20, y: 10 },
      { x: 5, y: 20 },
      { x: -10, y: 15 },
    ], true);
    graphics.generateTexture('rock', 50, 50);
    graphics.destroy();

    const sprite = this.scene.add.sprite(x, y, 'rock');
    sprite.setDepth(8);
  }

  private createWater(x: number, y: number): void {
    const graphics = this.scene.make.graphics({ x, y });
    graphics.fillStyle(0x4fa3d1, 0.7);
    graphics.fillCircle(0, 0, 20);
    graphics.generateTexture('water', 50, 50);
    graphics.destroy();

    const sprite = this.scene.add.sprite(x, y, 'water');
    sprite.setDepth(2);
  }

  private distributeResources(
    locations: Map<string, { x: number; y: number; type: string }[]>
  ): void {
    // Resources will be placed through the resource manager
    // This system just sets up the terrain
  }

  static createPlaceholderTextures(scene: Phaser.Scene): void {
    // Create placeholder textures for all entity types

    // Player sprite
    const playerGraphics = scene.make.graphics({ x: 0, y: 0 });
    playerGraphics.fillStyle(0x667eea, 1);
    playerGraphics.fillCircle(12, 12, 10);
    playerGraphics.fillStyle(0xffd700, 1);
    playerGraphics.fillCircle(10, 8, 3);
    playerGraphics.fillCircle(14, 8, 3);
    playerGraphics.fillStyle(0x000000, 1);
    playerGraphics.fillRect(10, 15, 4, 8);
    playerGraphics.fillRect(14, 15, 4, 8);
    playerGraphics.generateTexture('player', 24, 24);
    playerGraphics.destroy();

    // Resource sprite
    const resourceGraphics = scene.make.graphics({ x: 0, y: 0 });
    resourceGraphics.fillStyle(0xffd700, 1);
    resourceGraphics.fillPoints([
      { x: 12, y: 2 },
      { x: 20, y: 8 },
      { x: 20, y: 16 },
      { x: 12, y: 22 },
      { x: 4, y: 16 },
      { x: 4, y: 8 },
    ], true);
    resourceGraphics.generateTexture('resource', 24, 24);
    resourceGraphics.destroy();

    // Building sprite
    const buildingGraphics = scene.make.graphics({ x: 0, y: 0 });
    buildingGraphics.fillStyle(0xa0522d, 1);
    buildingGraphics.fillRect(0, 0, 32, 32);
    buildingGraphics.fillStyle(0xdaa520, 1);
    buildingGraphics.fillRect(4, 4, 8, 8);
    buildingGraphics.fillRect(20, 4, 8, 8);
    buildingGraphics.fillRect(4, 20, 8, 8);
    buildingGraphics.fillRect(20, 20, 8, 8);
    buildingGraphics.fillStyle(0x654321, 1);
    buildingGraphics.fillPoints([
      { x: 16, y: 0 },
      { x: 32, y: 10 },
      { x: 16, y: 16 },
      { x: 0, y: 10 },
    ], true);
    buildingGraphics.generateTexture('building', 32, 32);
    buildingGraphics.destroy();
  }
}

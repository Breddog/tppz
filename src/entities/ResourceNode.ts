import Phaser from 'phaser';
import { RESOURCES, ResourceType } from '@/data/resources';

export class ResourceNode extends Phaser.Physics.Arcade.Sprite {
  public resourceId: string;
  public resourceType: ResourceType;
  public quantity: number = 1;
  public available: boolean = true;
  public respawnTimer: number = 0;
  private respawnDuration: number;
  private spawnX: number;
  private spawnY: number;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    resourceId: string,
    respawnDuration: number = 10000
  ) {
    const resourceType = RESOURCES[resourceId];
    if (!resourceType) {
      throw new Error(`Unknown resource: ${resourceId}`);
    }

    super(scene, x, y, 'resource');
    this.resourceId = resourceId;
    this.resourceType = resourceType;
    this.respawnDuration = respawnDuration;
    this.spawnX = x;
    this.spawnY = y;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(1.2);
    this.setImmovable(true);
    this.setTint(this.hexToNumber(resourceType.color));

    // Create glow effect
    this.createGlowEffect();
  }

  private hexToNumber(hex: string): number {
    return parseInt(hex.replace('#', ''), 16);
  }

  private createGlowEffect(): void {
    if (this.scene.anims.exists(`glow-${this.resourceId}`)) return;

    this.scene.anims.create({
      key: `glow-${this.resourceId}`,
      frames: this.scene.anims.generateFrameNumbers('resource', { start: 0, end: 1 }),
      frameRate: 2,
      repeat: -1,
    });

    this.play(`glow-${this.resourceId}`);
  }

  gather(): boolean {
    if (!this.available || this.quantity <= 0) return false;

    this.quantity--;

    if (this.quantity <= 0) {
      this.deplete();
    }

    return true;
  }

  private deplete(): void {
    this.available = false;
    this.respawnTimer = 0;
    this.setAlpha(0.3);
    this.stop();
  }

  update(delta: number): void {
    if (this.available) return;

    this.respawnTimer += delta;

    if (this.respawnTimer >= this.respawnDuration) {
      this.respawn();
    } else {
      const progress = this.respawnTimer / this.respawnDuration;
      this.setAlpha(0.3 + progress * 0.7);
    }
  }

  private respawn(): void {
    this.quantity = 1;
    this.available = true;
    this.respawnTimer = 0;
    this.setAlpha(1);
    this.createGlowEffect();
  }

  reset(): void {
    this.quantity = 1;
    this.available = true;
    this.respawnTimer = 0;
    this.setAlpha(1);
    this.x = this.spawnX;
    this.y = this.spawnY;
    this.createGlowEffect();
  }

  getDistanceTo(x: number, y: number): number {
    const dx = this.x - x;
    const dy = this.y - y;
    return Math.sqrt(dx * dx + dy * dy);
  }
}

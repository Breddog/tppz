import Phaser from 'phaser';
import { GAME_CONFIG } from '@/game/GameConfig';

export class Player extends Phaser.Physics.Arcade.Sprite {
  public scene: Phaser.Scene;
  private keys: any;
  public inventory: Map<string, number> = new Map();
  public level: number = 1;
  public experience: number = 0;
  public maxCapacity: number = 5;
  public isGathering: boolean = false;
  public currentGatherTime: number = 0;
  public gatherTarget: any = null;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'player');
    this.scene = scene;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(1.5);
    this.setCollideWorldBounds(true);
    this.setBounce(0.1);
    this.setDrag(0.95);

    this.createAnimations();
    this.play('idle');
  }

  private createAnimations(): void {
    if (!this.scene.anims.exists('idle')) {
      this.scene.anims.create({
        key: 'idle',
        frames: this.scene.anims.generateFrameNumbers('player', { start: 0, end: 3 }),
        frameRate: 4,
        repeat: -1,
      });
    }

    if (!this.scene.anims.exists('walk')) {
      this.scene.anims.create({
        key: 'walk',
        frames: this.scene.anims.generateFrameNumbers('player', { start: 4, end: 7 }),
        frameRate: 8,
        repeat: -1,
      });
    }

    if (!this.scene.anims.exists('gather')) {
      this.scene.anims.create({
        key: 'gather',
        frames: this.scene.anims.generateFrameNumbers('player', { start: 8, end: 11 }),
        frameRate: 6,
        repeat: 0,
      });
    }
  }

  update(cursors: any): void {
    if (!cursors) return;

    const speed = cursors.shift?.isDown ? GAME_CONFIG.player.sprintSpeed : GAME_CONFIG.player.moveSpeed;
    let velocityX = 0;
    let velocityY = 0;

    if (cursors.w?.isDown || cursors.up?.isDown) velocityY = -speed;
    if (cursors.s?.isDown || cursors.down?.isDown) velocityY = speed;
    if (cursors.a?.isDown || cursors.left?.isDown) velocityX = -speed;
    if (cursors.d?.isDown || cursors.right?.isDown) velocityX = speed;

    this.setVelocity(velocityX, velocityY);

    if (velocityX !== 0 || velocityY !== 0) {
      if (this.anims.currentAnim?.key !== 'walk') {
        this.play('walk');
      }
      if (velocityX < 0) this.setFlipX(true);
      else if (velocityX > 0) this.setFlipX(false);
    } else {
      if (this.anims.currentAnim?.key !== 'idle') {
        this.play('idle');
      }
    }
  }

  addToInventory(resourceId: string, amount: number): number {
    const current = this.inventory.get(resourceId) || 0;
    const space = this.maxCapacity - this.getCurrentCapacity();
    const canAdd = Math.min(amount, space);

    if (canAdd > 0) {
      this.inventory.set(resourceId, current + canAdd);
    }

    return canAdd;
  }

  removeFromInventory(resourceId: string, amount: number): boolean {
    const current = this.inventory.get(resourceId) || 0;
    if (current >= amount) {
      if (current - amount === 0) {
        this.inventory.delete(resourceId);
      } else {
        this.inventory.set(resourceId, current - amount);
      }
      return true;
    }
    return false;
  }

  getCurrentCapacity(): number {
    let total = 0;
    this.inventory.forEach((amount) => {
      total += amount;
    });
    return total;
  }

  isFull(): boolean {
    return this.getCurrentCapacity() >= this.maxCapacity;
  }

  clearInventory(): void {
    this.inventory.clear();
  }

  addExperience(amount: number): void {
    this.experience += amount;
  }

  setLevel(level: number): void {
    this.level = Math.max(1, Math.min(10, level));
    this.maxCapacity = GAME_CONFIG.player.levels[this.level]?.capacity || 5;
  }

  startGather(): void {
    this.isGathering = true;
    this.currentGatherTime = 0;
    this.play('gather');
  }

  stopGather(): void {
    this.isGathering = false;
    this.currentGatherTime = 0;
  }

  updateGather(delta: number): number {
    if (!this.isGathering) return 0;

    this.currentGatherTime += delta;
    return this.currentGatherTime;
  }

  getInventoryData(): Record<string, number> {
    const data: Record<string, number> = {};
    this.inventory.forEach((amount, resourceId) => {
      data[resourceId] = amount;
    });
    return data;
  }

  loadInventoryData(data: Record<string, number>): void {
    this.inventory.clear();
    Object.entries(data).forEach(([resourceId, amount]) => {
      if (amount > 0) {
        this.inventory.set(resourceId, amount);
      }
    });
  }
}

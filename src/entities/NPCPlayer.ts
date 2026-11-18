import Phaser from 'phaser';
import { GAME_CONFIG } from '@/game/GameConfig';

export class NPCPlayer extends Phaser.Physics.Arcade.Sprite {
  public scene: Phaser.Scene;
  public playerName: string;
  public level: number;
  public targetX: number;
  public targetY: number;
  private moveTimer: number = 0;
  private currentTask: 'idle' | 'moving' | 'gathering' | 'delivering' = 'idle';
  private taskTimer: number = 0;
  private spawnAreaX: number;
  private spawnAreaY: number;
  private moveRadius: number;
  private haveResources: boolean = false;

  constructor(scene: Phaser.Scene, x: number, y: number, name: string, level: number) {
    super(scene, x, y, 'player');
    this.scene = scene;
    this.playerName = name;
    this.level = Math.max(1, Math.min(10, level));
    this.targetX = x;
    this.targetY = y;
    this.spawnAreaX = x;
    this.spawnAreaY = y;
    this.moveRadius = GAME_CONFIG.npc.moveRadius;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(1.5);
    this.setBounce(0.1);
    this.setDrag(0.95);

    this.createAnimations();
    this.play('idle');
    this.setTint(Phaser.Display.Color.RandomRGB().color);
  }

  private createAnimations(): void {
    if (!this.scene.anims.exists('npc-idle')) {
      this.scene.anims.create({
        key: 'npc-idle',
        frames: this.scene.anims.generateFrameNumbers('player', { start: 0, end: 3 }),
        frameRate: 4,
        repeat: -1,
      });
    }

    if (!this.scene.anims.exists('npc-walk')) {
      this.scene.anims.create({
        key: 'npc-walk',
        frames: this.scene.anims.generateFrameNumbers('player', { start: 4, end: 7 }),
        frameRate: 8,
        repeat: -1,
      });
    }

    if (!this.scene.anims.exists('npc-gather')) {
      this.scene.anims.create({
        key: 'npc-gather',
        frames: this.scene.anims.generateFrameNumbers('player', { start: 8, end: 11 }),
        frameRate: 6,
        repeat: 0,
      });
    }
  }

  update(delta: number, hubX: number, hubY: number): void {
    this.taskTimer += delta;
    this.moveTimer += delta;

    // Decide on new task
    if (this.moveTimer > 5000) {
      this.moveTimer = 0;
      this.decideTask(hubX, hubY);
    }

    // Execute current task
    switch (this.currentTask) {
      case 'moving':
        this.updateMovement();
        break;
      case 'gathering':
        this.updateGathering();
        break;
      case 'delivering':
        this.updateDelivering(hubX, hubY);
        break;
      case 'idle':
        this.setVelocity(0, 0);
        if (this.anims.currentAnim?.key !== 'npc-idle') {
          this.play('npc-idle');
        }
        break;
    }
  }

  private decideTask(hubX: number, hubY: number): void {
    if (this.haveResources) {
      this.currentTask = 'delivering';
      this.targetX = hubX;
      this.targetY = hubY;
    } else {
      const rand = Math.random();
      if (rand < GAME_CONFIG.npc.gatherChance) {
        this.currentTask = 'gathering';
        this.taskTimer = 0;
      } else if (rand < GAME_CONFIG.npc.gatherChance + 0.3) {
        this.currentTask = 'moving';
        this.targetX =
          this.spawnAreaX + (Math.random() - 0.5) * this.moveRadius * 2;
        this.targetY =
          this.spawnAreaY + (Math.random() - 0.5) * this.moveRadius * 2;
      } else {
        this.currentTask = 'idle';
      }
    }
  }

  private updateMovement(): void {
    const dx = this.targetX - this.x;
    const dy = this.targetY - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 10) {
      this.currentTask = 'idle';
      this.setVelocity(0, 0);
      return;
    }

    const speed = GAME_CONFIG.player.moveSpeed;
    this.setVelocity((dx / distance) * speed, (dy / distance) * speed);

    if (this.anims.currentAnim?.key !== 'npc-walk') {
      this.play('npc-walk');
    }

    if (dx < 0) this.setFlipX(true);
    else if (dx > 0) this.setFlipX(false);
  }

  private updateGathering(): void {
    if (this.taskTimer > 2000) {
      this.haveResources = true;
      this.currentTask = 'idle';
      this.taskTimer = 0;
    } else {
      this.play('npc-gather');
    }
  }

  private updateDelivering(hubX: number, hubY: number): void {
    const dx = hubX - this.x;
    const dy = hubY - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 80) {
      this.currentTask = 'idle';
      this.haveResources = false;
      this.setVelocity(0, 0);
      this.taskTimer = 0;
      return;
    }

    const speed = GAME_CONFIG.player.moveSpeed * 0.8;
    this.setVelocity((dx / distance) * speed, (dy / distance) * speed);

    if (this.anims.currentAnim?.key !== 'npc-walk') {
      this.play('npc-walk');
    }

    if (dx < 0) this.setFlipX(true);
    else if (dx > 0) this.setFlipX(false);
  }

  getName(): string {
    return this.playerName;
  }

  getLevel(): number {
    return this.level;
  }

  hasResources(): boolean {
    return this.haveResources;
  }

  deliverResources(): void {
    this.haveResources = false;
  }
}

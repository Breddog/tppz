import Phaser from 'phaser';
import { BUILDINGS, BuildingType } from '@/data/buildings';

export class Building extends Phaser.Physics.Arcade.Sprite {
  public scene: Phaser.Scene;
  public buildingId: string;
  public buildingType: BuildingType;
  public progress: number = 0; // 0 to 100
  public isCompleted: boolean = false;
  private progressText: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, x: number, y: number, buildingId: string) {
    const buildingType = BUILDINGS[buildingId];
    if (!buildingType) {
      throw new Error(`Unknown building: ${buildingId}`);
    }

    super(scene, x, y, 'building');
    this.buildingId = buildingId;
    this.buildingType = buildingType;
    this.scene = scene;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(2);
    this.setImmovable(true);
    this.setDrag(0.95);

    // Add tint based on completion
    this.updateVisuals();

    // Add progress text
    this.progressText = scene.add.text(x, y - 40, '', {
      font: 'bold 14px Arial',
      color: '#ffd700',
      align: 'center',
    });
    this.progressText.setOrigin(0.5);
  }

  contribute(resourceId: string, amount: number): number {
    if (this.isCompleted) return 0;

    const requirement = this.buildingType.requirements.find(
      (r) => r.resourceId === resourceId
    );
    if (!requirement) return 0;

    const totalRequired = requirement.amount;
    const currentProgress = (this.progress * totalRequired) / 100;
    const availableSpace = totalRequired - currentProgress;
    const contributeAmount = Math.min(amount, availableSpace);

    this.progress += (contributeAmount / totalRequired) * 100;

    if (this.progress >= 100) {
      this.progress = 100;
      this.isCompleted = true;
      this.updateVisuals();
    }

    this.updateProgressDisplay();
    return contributeAmount;
  }

  private updateVisuals(): void {
    if (this.isCompleted) {
      this.setAlpha(1);
      this.setTint(0x00ff00);
    } else {
      const alpha = 0.5 + (this.progress / 100) * 0.5;
      this.setAlpha(alpha);
      const r = Math.floor(255 * (1 - this.progress / 100));
      const g = Math.floor(200 * (this.progress / 100));
      const b = 100;
      const color = (r << 16) | (g << 8) | b;
      this.setTint(color);
    }
  }

  private updateProgressDisplay(): void {
    if (this.isCompleted) {
      this.progressText.setText('✓ Complete');
      this.progressText.setColor('#00ff00');
    } else {
      this.progressText.setText(`${Math.floor(this.progress)}%`);
      this.progressText.setColor('#ffd700');
    }
  }

  getProgress(): number {
    return Math.min(100, this.progress);
  }

  getRequirements(): { resourceId: string; amount: number; current: number }[] {
    return this.buildingType.requirements.map((req) => ({
      resourceId: req.resourceId,
      amount: req.amount,
      current: Math.floor((this.progress / 100) * req.amount),
    }));
  }

  reset(): void {
    this.progress = 0;
    this.isCompleted = false;
    this.updateVisuals();
    this.updateProgressDisplay();
  }

  getDistanceTo(x: number, y: number): number {
    const dx = this.x - x;
    const dy = this.y - y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  destroy(): void {
    this.progressText?.destroy();
    super.destroy();
  }
}

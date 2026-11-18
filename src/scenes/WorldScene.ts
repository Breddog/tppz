import Phaser from 'phaser';
import { Player } from '@/entities/Player';
import { ResourceNode } from '@/entities/ResourceNode';
import { NPCPlayer } from '@/entities/NPCPlayer';
import { Building } from '@/entities/Building';
import { SaveManager, GameSaveData, createDefaultGameSave } from '@/persistence/SaveManager';
import { GAME_CONFIG, getLevelFromExperience } from '@/game/GameConfig';
import { getAllResources, RESOURCES } from '@/data/resources';
import { getAllBuildings } from '@/data/buildings';
import { DAILY_QUESTS } from '@/data/quests';
import { WorldGenerationSystem } from '@/systems/WorldGenerationSystem';

export class WorldScene extends Phaser.Scene {
  private player!: Player;
  private resources: Phaser.Physics.Arcade.Group | null = null;
  private npcPlayers: NPCPlayer[] = [];
  private buildings: Building[] = [];
  private gameData!: GameSaveData;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private saveTick: number = 0;
  private hud: HUDManager | null = null;
  private devHub: Phaser.Physics.Arcade.Sprite | null = null;
  private resourceCycleTick: number = 0;
  private quests: Map<string, QuestProgress> = new Map();

  constructor() {
    super('WorldScene');
  }

  create(): void {
    // Load game data
    const saved = SaveManager.load();
    if (!saved) {
      this.scene.start('MainMenu');
      return;
    }
    this.gameData = saved;

    // Create world
    const worldWidth = 2400;
    const worldHeight = 2400;
    this.physics.world.setBounds(0, 0, worldWidth, worldHeight);

    // Generate world visuals
    new WorldGenerationSystem(this, { width: worldWidth, height: worldHeight }).generateWorld();

    // Create development hub
    this.createDevHub(GAME_CONFIG.map.chunkSize / 2, GAME_CONFIG.map.chunkSize / 2);

    // Create player
    this.player = new Player(this, this.gameData.player.x, this.gameData.player.y);
    this.player.setLevel(this.gameData.player.level);
    this.player.loadInventoryData(this.gameData.player.inventory);
    this.player.experience = this.gameData.player.experience;

    // Create collision groups
    this.resources = this.physics.add.group();
    this.createResources(worldWidth, worldHeight);

    // Create NPC players
    this.createNPCPlayers();

    // Create buildings
    this.createBuildings();

    // Initialize quests
    this.initializeQuests();

    // Set up camera
    this.cameras.main.startFollow(this.player);
    this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);

    // Input
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.input.keyboard!.addKeys('w,s,a,d');

    // Create HUD
    this.hud = new HUDManager(this, this.player, this.gameData);
    this.hud.update();

    // Handle player interactions
    this.setupPlayerInteractions();

    // Handle collisions
    this.setupCollisions();
  }

  private createDevHub(x: number, y: number): void {
    this.devHub = this.physics.add.sprite(x, y, 'building');
    this.devHub.setScale(3);
    this.devHub.setImmovable(true);
    this.devHub.setTint(0x4a90a4);

    // Add hub label
    this.add.text(x, y - 80, 'Development Hub', {
      font: 'bold 16px Arial',
      color: '#7ec8c2',
      backgroundColor: '#000000',
      padding: { x: 10, y: 5 },
      align: 'center',
    }).setOrigin(0.5);
  }

  private createResources(width: number, height: number): void {
    const resourceTypes = Object.keys(RESOURCES);
    const resourcesPerType = 15;

    resourceTypes.forEach((resourceId) => {
      for (let i = 0; i < resourcesPerType; i++) {
        const x = Phaser.Math.Between(100, width - 100);
        const y = Phaser.Math.Between(100, height - 100);

        // Skip if too close to hub
        const distToHub = Phaser.Math.Distance.Between(x, y, this.devHub!.x, this.devHub!.y);
        if (distToHub < 300) continue;

        const resource = new ResourceNode(
          this,
          x,
          y,
          resourceId,
          GAME_CONFIG.resources.respawnTime
        );
        this.resources!.add(resource);
      }
    });
  }

  private createNPCPlayers(): void {
    const npcNames = [
      'Mykola',
      'Iryna',
      'Dmytro',
      'Olena',
      'Petro',
      'Maryna',
      'Serhiy',
      'Lilia',
      'Vasyl',
      'Kateryna',
    ];

    for (let i = 0; i < GAME_CONFIG.npc.count; i++) {
      const name = npcNames[i % npcNames.length] + ' ' + (Math.floor(i / npcNames.length) + 1);
      const x = Phaser.Math.Between(400, 1600);
      const y = Phaser.Math.Between(400, 1600);
      const level = Phaser.Math.Between(1, 5);

      const npc = new NPCPlayer(this, x, y, name, level);
      this.npcPlayers.push(npc);
    }
  }

  private createBuildings(): void {
    const buildingIds = Object.keys(getAllBuildings().reduce((acc: any, b) => ((acc[b.id] = b), acc), {}));
    const baseX = this.devHub!.x;
    const baseY = this.devHub!.y;

    buildingIds.forEach((buildingId, index) => {
      const angle = (index / buildingIds.length) * Math.PI * 2;
      const distance = 200;
      const x = baseX + Math.cos(angle) * distance;
      const y = baseY + Math.sin(angle) * distance;

      const building = new Building(this, x, y, buildingId);

      // Load progress from save data
      const buildingData = this.gameData.country.buildings[buildingId];
      if (buildingData) {
        building.progress = buildingData.progress;
        if (buildingData.completed) {
          building.isCompleted = true;
        }
      }

      this.buildings.push(building);
    });
  }

  private initializeQuests(): void {
    DAILY_QUESTS.forEach((quest) => {
      const isCompleted = this.gameData.player.completedQuests.includes(quest.id);
      const isActive = this.gameData.player.currentQuests.includes(quest.id);

      if (!isCompleted) {
        const progress: QuestProgress = {
          questId: quest.id,
          questData: quest,
          progress: {},
          completed: false,
        };

        quest.objectives.forEach((obj) => {
          progress.progress[obj.type] = 0;
        });

        this.quests.set(quest.id, progress);

        if (this.gameData.player.currentQuests.length < 3 && !isActive) {
          this.gameData.player.currentQuests.push(quest.id);
        }
      }
    });
  }

  private setupPlayerInteractions(): void {
    // Resource gathering
    this.input.on('pointerdown', (pointer: any) => {
      if (this.player.isGathering) return;

      this.resources!.children.entries.forEach((resource: any) => {
        const dist = Phaser.Math.Distance.Between(
          this.player.x,
          this.player.y,
          resource.x,
          resource.y
        );

        if (dist < 100 && resource.available) {
          this.startGathering(resource as ResourceNode);
        }
      });
    });

    // Interaction with hub (pressing E or clicking)
    this.input.keyboard!.on('keydown-E', () => {
      this.interactWithHub();
    });

    // Space to deliver resources when near hub
    this.input.keyboard!.on('keydown-SPACE', () => {
      this.deliverResources();
    });
  }

  private startGathering(resource: ResourceNode): void {
    const resource_type = RESOURCES[resource.resourceId];

    // Check level requirement
    if (this.player.level < resource_type.requiredLevel) {
      this.showNotification('You need to reach level ' + resource_type.requiredLevel, 'warning');
      return;
    }

    // Check capacity
    if (this.player.isFull()) {
      this.showNotification('Inventory is full!', 'warning');
      return;
    }

    this.player.startGather();
    this.player.gatherTarget = resource;
    this.player.currentGatherTime = 0;

    // Create gathering indicator
    const gatherDuration = resource_type.gatherDuration;

    this.time.delayedCall(gatherDuration, () => {
      if (this.player.gatherTarget === resource && resource.gather()) {
        const collected = this.player.addToInventory(resource.resourceId, 1);

        if (collected > 0) {
          this.player.addExperience(10);
          this.updateQuestProgress('gather', { resourceId: resource.resourceId, amount: 1 });

          // Check level up
          const newLevel = getLevelFromExperience(this.player.experience);
          if (newLevel > this.player.level) {
            this.player.setLevel(newLevel);
            this.showNotification(`Level Up! You are now level ${newLevel}!`, 'success');
            this.updateQuestProgress('level', { amount: 1 });
          }

          this.showNotification(`Collected ${resource_type.name}!`);
          this.hud?.update();
        }
      }

      this.player.stopGather();
      this.player.gatherTarget = null;
    });
  }

  private interactWithHub(): void {
    const dist = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      this.devHub!.x,
      this.devHub!.y
    );

    if (dist > 150) {
      this.showNotification('You need to get closer to the hub!', 'warning');
      return;
    }

    // Show delivery menu (simplified)
    this.showNotification('Press SPACE to deliver resources', 'info');
  }

  private deliverResources(): void {
    const dist = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      this.devHub!.x,
      this.devHub!.y
    );

    if (dist > 150) {
      return;
    }

    const inventory = this.player.getInventoryData();
    let totalDelivered = 0;

    // Deliver all resources
    Object.entries(inventory).forEach(([resourceId, amount]) => {
      this.player.removeFromInventory(resourceId, amount);

      const countryStorage = this.gameData.country.storage[resourceId] || 0;
      this.gameData.country.storage[resourceId] = countryStorage + amount;

      totalDelivered += amount;

      // Contribute to buildings
      this.buildings.forEach((building) => {
        const contribution = building.contribute(resourceId, amount);
        if (contribution > 0) {
          this.showNotification(`${building.buildingType.name} progress: +${Math.floor(building.progress)}%`);
        }
      });
    });

    if (totalDelivered > 0) {
      this.player.addExperience(Math.floor(totalDelivered * 5));
      this.gameData.country.stats.totalDelivered += totalDelivered;
      this.updateQuestProgress('deliver', { amount: totalDelivered });

      this.showNotification(`Delivered ${totalDelivered} resources!`, 'success');
      this.hud?.update();
    } else {
      this.showNotification('Nothing to deliver', 'info');
    }
  }

  private setupCollisions(): void {
    // Player collision with buildings
    this.buildings.forEach((building: Building) => {
      this.physics.add.overlap(this.player as any, building as any);
    });

    // NPC collision avoidance (simplified)
    this.npcPlayers.forEach((npc: NPCPlayer) => {
      this.physics.add.collider(npc as any, this.player as any);
    });
  }

  private updateQuestProgress(type: string, data: any): void {
    this.quests.forEach((quest) => {
      quest.questData.objectives.forEach((obj: any, idx: number) => {
        if (obj.type === type) {
          if (type === 'gather' && obj.resourceId === data.resourceId) {
            quest.progress[type] = (quest.progress[type] || 0) + data.amount;
          } else if (type !== 'gather') {
            quest.progress[type] = (quest.progress[type] || 0) + data.amount;
          }

          if (quest.progress[type] >= obj.amount) {
            quest.completed = true;
            this.showNotification(`Quest Complete: ${quest.questData.name}!`, 'success');
            this.player.addExperience(quest.questData.reward.experience);
          }
        }
      });
    });
  }

  private showNotification(text: string, type: string = 'info'): void {
    const notif = this.add.text(
      this.cameras.main.centerX,
      this.cameras.main.centerY + 200,
      text,
      {
        font: '16px Arial',
        color: '#ffffff',
        backgroundColor: type === 'success' ? '#a0d995' : type === 'warning' ? '#ffc107' : '#667eea',
        padding: { x: 20, y: 10 },
        align: 'center',
      }
    );
    notif.setOrigin(0.5);
    notif.setDepth(1000);

    this.time.delayedCall(3000, () => {
      notif.destroy();
    });
  }

  update(): void {
    // Player movement
    this.player.update(this.cursors);

    // Update resources
    this.resources!.children.entries.forEach((resource: any) => {
      resource.update(this.game.loop.delta);
    });

    // Update NPCs
    const hubX = this.devHub!.x;
    const hubY = this.devHub!.y;
    this.npcPlayers.forEach((npc) => {
      npc.update(this.game.loop.delta, hubX, hubY);
    });

    // Update buildings
    this.buildings.forEach((building) => {
      // Visual update if needed
    });

    // Update HUD
    this.hud?.update();

    // Auto-save every 30 seconds
    this.saveTick += this.game.loop.delta;
    if (this.saveTick > 30000) {
      this.saveTick = 0;
      this.saveGame();
    }

    // Resource cycle (respawn check)
    this.resourceCycleTick += this.game.loop.delta;
    if (this.resourceCycleTick > GAME_CONFIG.leaderboard.updateInterval) {
      this.resourceCycleTick = 0;
    }
  }

  private saveGame(): void {
    this.gameData.player.x = this.player.x;
    this.gameData.player.y = this.player.y;
    this.gameData.player.level = this.player.level;
    this.gameData.player.experience = this.player.experience;
    this.gameData.player.inventory = this.player.getInventoryData();
    this.gameData.resourceCycle++;

    SaveManager.save(this.gameData);
  }

  shutdown(): void {
    this.saveGame();
  }
}

interface QuestProgress {
  questId: string;
  questData: any;
  progress: Record<string, number>;
  completed: boolean;
}

class HUDManager {
  private scene: Phaser.Scene;
  private player: Player;
  private gameData: GameSaveData;
  private texts: Map<string, Phaser.GameObjects.Text> = new Map();

  constructor(scene: Phaser.Scene, player: Player, gameData: GameSaveData) {
    this.scene = scene;
    this.player = player;
    this.gameData = gameData;
    this.createHUD();
  }

  private createHUD(): void {
    const camera = this.scene.cameras.main;

    // Top left - Player info
    const playerInfo = this.scene.add.text(20, 20, '', {
      font: 'bold 14px Arial',
      color: '#7ec8c2',
      backgroundColor: 'rgba(26, 26, 46, 0.8)',
      padding: { x: 15, y: 10 },
    });
    playerInfo.setScrollFactor(0);
    this.texts.set('playerInfo', playerInfo);

    // Top right - Inventory
    const inventory = this.scene.add.text(camera.width - 20, 20, '', {
      font: 'bold 12px Arial',
      color: '#a0d995',
      backgroundColor: 'rgba(26, 26, 46, 0.8)',
      padding: { x: 15, y: 10 },
      align: 'right',
    });
    inventory.setOrigin(1, 0);
    inventory.setScrollFactor(0);
    this.texts.set('inventory', inventory);

    // Bottom - Instructions
    const instructions = this.scene.add.text(20, camera.height - 20, 'Click: Gather | E: Interact | Space: Deliver', {
      font: '12px Arial',
      color: '#a0d995',
      backgroundColor: 'rgba(26, 26, 46, 0.8)',
      padding: { x: 15, y: 10 },
    });
    instructions.setOrigin(0, 1);
    instructions.setScrollFactor(0);
    this.texts.set('instructions', instructions);
  }

  update(): void {
    const capacity = this.player.getCurrentCapacity();
    const maxCapacity = this.player.maxCapacity;

    this.texts.get('playerInfo')?.setText(
      `${this.gameData.player.name} | Level: ${this.player.level} | EXP: ${Math.floor(this.player.experience)}`
    );

    let invText = `Inventory: ${capacity}/${maxCapacity}\n`;
    this.player.inventory.forEach((amount, resourceId) => {
      invText += `${resourceId}: ${amount}\n`;
    });
    this.texts.get('inventory')?.setText(invText);
  }
}

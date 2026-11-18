export const GAME_CONFIG = {
  width: 1280,
  height: 720,
  physics: {
    debug: false,
    arcade: {
      debug: false,
      gravity: { x: 0, y: 0 },
    },
  },
  render: {
    pixelArt: false,
    antialias: true,
    antialiasGL: true,
    premultipliedAlpha: true,
  },

  // Player config
  player: {
    moveSpeed: 200,
    sprintSpeed: 350,
    radius: 12,

    // Starting capacity
    startingCapacity: 5,

    // Level progression
    levels: {
      1: { capacity: 5, unlockedResources: ['branches', 'berries', 'stone'] },
      2: { capacity: 7, unlockedResources: ['wood', 'clay', 'grain'] },
      3: { capacity: 10, unlockedResources: ['mushrooms', 'herbs'] },
      4: { capacity: 12, unlockedResources: ['ironOre'] },
      5: { capacity: 15, unlockedResources: [] },
      6: { capacity: 18, unlockedResources: ['crystals'] },
      7: { capacity: 22, unlockedResources: [] },
      8: { capacity: 25, unlockedResources: [] },
      9: { capacity: 28, unlockedResources: [] },
      10: { capacity: 32, unlockedResources: [] },
    } as Record<number, { capacity: number; unlockedResources: string[] }>,
  },

  // Resource gathering
  resources: {
    gatherDuration: 2000, // in ms
    respawnTime: 5000, // in ms for demo (represents 1 hour in real game)
  },

  // Camera
  camera: {
    followSpeed: 0.1,
    zoomLevel: 1,
  },

  // Map
  map: {
    chunkSize: 1600,
    viewportWidth: 1280,
    viewportHeight: 720,
  },

  // Development
  hub: {
    radius: 60,
    deliveryDistance: 80,
  },

  // NPC
  npc: {
    count: 10,
    moveRadius: 300,
    gatherChance: 0.3,
    deliveryChance: 0.4,
  },

  // Leaderboard
  leaderboard: {
    updateInterval: 10000, // 10 seconds for demo
  },
};

export const EXPERIENCE_THRESHOLDS = {
  1: 0,
  2: 500,
  3: 1500,
  4: 3000,
  5: 5000,
  6: 7500,
  7: 10000,
  8: 13000,
  9: 16000,
  10: 20000,
};

export function getExperienceForLevel(level: number): number {
  return EXPERIENCE_THRESHOLDS[level as keyof typeof EXPERIENCE_THRESHOLDS] || 0;
}

export function getLevelFromExperience(experience: number): number {
  for (let level = 10; level >= 1; level--) {
    if (experience >= getExperienceForLevel(level)) {
      return level;
    }
  }
  return 1;
}

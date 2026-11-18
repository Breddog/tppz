export interface ResourceType {
  id: string;
  name: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic';
  requiredLevel: number;
  gatherDuration: number; // in ms
  color: string;
  icon: string;
}

export const RESOURCES: Record<string, ResourceType> = {
  branches: {
    id: 'branches',
    name: 'Branches',
    rarity: 'common',
    requiredLevel: 1,
    gatherDuration: 1000,
    color: '#8B4513',
    icon: '🌿',
  },
  wood: {
    id: 'wood',
    name: 'Wood',
    rarity: 'common',
    requiredLevel: 2,
    gatherDuration: 2000,
    color: '#A0522D',
    icon: '🪵',
  },
  stone: {
    id: 'stone',
    name: 'Stone',
    rarity: 'uncommon',
    requiredLevel: 1,
    gatherDuration: 2000,
    color: '#808080',
    icon: '🪨',
  },
  berries: {
    id: 'berries',
    name: 'Berries',
    rarity: 'common',
    requiredLevel: 1,
    gatherDuration: 1500,
    color: '#FF1493',
    icon: '🫐',
  },
  mushrooms: {
    id: 'mushrooms',
    name: 'Mushrooms',
    rarity: 'uncommon',
    requiredLevel: 3,
    gatherDuration: 2500,
    color: '#D2691E',
    icon: '🍄',
  },
  clay: {
    id: 'clay',
    name: 'Clay',
    rarity: 'uncommon',
    requiredLevel: 2,
    gatherDuration: 2000,
    color: '#CD853F',
    icon: '🏺',
  },
  ironOre: {
    id: 'ironOre',
    name: 'Iron Ore',
    rarity: 'rare',
    requiredLevel: 4,
    gatherDuration: 3000,
    color: '#696969',
    icon: '⛏️',
  },
  grain: {
    id: 'grain',
    name: 'Grain',
    rarity: 'common',
    requiredLevel: 2,
    gatherDuration: 1500,
    color: '#DAA520',
    icon: '🌾',
  },
  herbs: {
    id: 'herbs',
    name: 'Herbs',
    rarity: 'uncommon',
    requiredLevel: 3,
    gatherDuration: 1800,
    color: '#228B22',
    icon: '🌱',
  },
  crystals: {
    id: 'crystals',
    name: 'Rare Crystals',
    rarity: 'epic',
    requiredLevel: 6,
    gatherDuration: 4000,
    color: '#9932CC',
    icon: '💎',
  },
};

export function getResourceById(id: string): ResourceType | undefined {
  return RESOURCES[id];
}

export function getAllResources(): ResourceType[] {
  return Object.values(RESOURCES);
}

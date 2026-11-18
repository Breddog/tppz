export interface BuildingRequirement {
  resourceId: string;
  amount: number;
}

export interface BuildingType {
  id: string;
  name: string;
  description: string;
  requirements: BuildingRequirement[];
  icon: string;
}

export const BUILDINGS: Record<string, BuildingType> = {
  bridge: {
    id: 'bridge',
    name: 'Wooden Bridge',
    description: 'Connect the village across the river',
    requirements: [
      { resourceId: 'wood', amount: 100 },
      { resourceId: 'stone', amount: 50 },
    ],
    icon: '🌉',
  },
  workshop: {
    id: 'workshop',
    name: 'Village Workshop',
    description: 'Craft and develop new tools',
    requirements: [
      { resourceId: 'wood', amount: 150 },
      { resourceId: 'stone', amount: 100 },
      { resourceId: 'ironOre', amount: 30 },
    ],
    icon: '🔨',
  },
  farm: {
    id: 'farm',
    name: 'Agricultural Farm',
    description: 'Increase food production',
    requirements: [
      { resourceId: 'wood', amount: 80 },
      { resourceId: 'clay', amount: 50 },
      { resourceId: 'grain', amount: 100 },
    ],
    icon: '🌾',
  },
  archive: {
    id: 'archive',
    name: 'Village Archive',
    description: 'Preserve knowledge and history',
    requirements: [
      { resourceId: 'stone', amount: 120 },
      { resourceId: 'wood', amount: 60 },
      { resourceId: 'crystals', amount: 10 },
    ],
    icon: '📚',
  },
};

export function getBuildingById(id: string): BuildingType | undefined {
  return BUILDINGS[id];
}

export function getAllBuildings(): BuildingType[] {
  return Object.values(BUILDINGS);
}

export interface PlayerSaveData {
  name: string;
  country: string;
  level: number;
  experience: number;
  currency: number;
  inventory: Record<string, number>;
  x: number;
  y: number;
  completedQuests: string[];
  currentQuests: string[];
  achievements: string[];
  sound: boolean;
}

export interface CountrySaveData {
  id: string;
  storage: Record<string, number>;
  buildings: Record<string, { completed: boolean; progress: number }>;
  stats: {
    totalCollected: number;
    totalDelivered: number;
    totalContributed: number;
  };
}

export interface GameSaveData {
  version: number;
  player: PlayerSaveData;
  country: CountrySaveData;
  timestamp: number;
  resourceCycle: number;
}

const STORAGE_KEY = 'world-rise-save';
const CURRENT_VERSION = 1;

export class SaveManager {
  private static validateData(data: any): data is GameSaveData {
    return (
      data &&
      typeof data === 'object' &&
      data.version === CURRENT_VERSION &&
      data.player &&
      data.country &&
      data.timestamp
    );
  }

  static save(data: GameSaveData): void {
    try {
      data.version = CURRENT_VERSION;
      data.timestamp = Date.now();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save game:', error);
    }
  }

  static load(): GameSaveData | null {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return null;

      const data = JSON.parse(saved);
      if (!this.validateData(data)) {
        console.warn('Invalid save data, creating new game');
        return null;
      }

      return data;
    } catch (error) {
      console.error('Failed to load game:', error);
      return null;
    }
  }

  static reset(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Failed to reset game:', error);
    }
  }

  static hasSave(): boolean {
    try {
      return localStorage.getItem(STORAGE_KEY) !== null;
    } catch {
      return false;
    }
  }
}

export function createDefaultPlayerSave(name: string, country: string): PlayerSaveData {
  return {
    name,
    country,
    level: 1,
    experience: 0,
    currency: 0,
    inventory: {},
    x: 400,
    y: 400,
    completedQuests: [],
    currentQuests: [],
    achievements: [],
    sound: true,
  };
}

export function createDefaultCountrySave(id: string): CountrySaveData {
  return {
    id,
    storage: {},
    buildings: {
      bridge: { completed: false, progress: 0 },
      workshop: { completed: false, progress: 0 },
      farm: { completed: false, progress: 0 },
      archive: { completed: false, progress: 0 },
    },
    stats: {
      totalCollected: 0,
      totalDelivered: 0,
      totalContributed: 0,
    },
  };
}

export function createDefaultGameSave(
  playerName: string,
  countryId: string
): GameSaveData {
  return {
    version: CURRENT_VERSION,
    player: createDefaultPlayerSave(playerName, countryId),
    country: createDefaultCountrySave(countryId),
    timestamp: Date.now(),
    resourceCycle: 0,
  };
}

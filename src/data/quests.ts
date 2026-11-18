export interface QuestObjective {
  type: 'gather' | 'deliver' | 'explore' | 'build' | 'level';
  resourceId?: string;
  amount: number;
  description: string;
}

export interface QuestType {
  id: string;
  name: string;
  description: string;
  objectives: QuestObjective[];
  reward: {
    experience: number;
    currency: number;
  };
}

export const DAILY_QUESTS: QuestType[] = [
  {
    id: 'gather_wood',
    name: 'Lumberjack',
    description: 'Gather wood for the community',
    objectives: [
      {
        type: 'gather',
        resourceId: 'wood',
        amount: 20,
        description: 'Collect 20 wood',
      },
    ],
    reward: { experience: 100, currency: 50 },
  },
  {
    id: 'gather_stone',
    name: 'Stone Collector',
    description: 'Gather stone for construction',
    objectives: [
      {
        type: 'gather',
        resourceId: 'stone',
        amount: 15,
        description: 'Collect 15 stone',
      },
    ],
    reward: { experience: 100, currency: 50 },
  },
  {
    id: 'gather_berries',
    name: 'Berry Picker',
    description: 'Gather berries for food',
    objectives: [
      {
        type: 'gather',
        resourceId: 'berries',
        amount: 25,
        description: 'Collect 25 berries',
      },
    ],
    reward: { experience: 80, currency: 40 },
  },
  {
    id: 'deliver_resources',
    name: 'Community Helper',
    description: 'Deliver resources to the hub',
    objectives: [
      {
        type: 'deliver',
        amount: 50,
        description: 'Deliver 50 total resources',
      },
    ],
    reward: { experience: 150, currency: 75 },
  },
  {
    id: 'level_up',
    name: 'Rising Star',
    description: 'Advance your skills',
    objectives: [
      {
        type: 'level',
        amount: 1,
        description: 'Reach the next level',
      },
    ],
    reward: { experience: 200, currency: 100 },
  },
  {
    id: 'gather_mixed',
    name: 'All-rounder',
    description: 'Gather a variety of resources',
    objectives: [
      {
        type: 'gather',
        resourceId: 'wood',
        amount: 10,
        description: 'Collect 10 wood',
      },
      {
        type: 'gather',
        resourceId: 'stone',
        amount: 10,
        description: 'Collect 10 stone',
      },
      {
        type: 'gather',
        resourceId: 'berries',
        amount: 10,
        description: 'Collect 10 berries',
      },
    ],
    reward: { experience: 180, currency: 90 },
  },
];

export function getDailyQuestById(id: string): QuestType | undefined {
  return DAILY_QUESTS.find((q) => q.id === id);
}

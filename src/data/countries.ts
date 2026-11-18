export interface CountryType {
  id: string;
  name: string;
  flag: string;
  description: string;
  sceneName: string;
}

export const COUNTRIES: Record<string, CountryType> = {
  ukraine: {
    id: 'ukraine',
    name: 'Ukraine',
    flag: '🇺🇦',
    description: 'Your homeland. Build it stronger every day.',
    sceneName: 'UkraineWorld',
  },
  japan: {
    id: 'japan',
    name: 'Japan',
    flag: '🇯🇵',
    description: 'Coming soon',
    sceneName: null as any,
  },
  germany: {
    id: 'germany',
    name: 'Germany',
    flag: '🇩🇪',
    description: 'Coming soon',
    sceneName: null as any,
  },
  poland: {
    id: 'poland',
    name: 'Poland',
    flag: '🇵🇱',
    description: 'Coming soon',
    sceneName: null as any,
  },
  canada: {
    id: 'canada',
    name: 'Canada',
    flag: '🇨🇦',
    description: 'Coming soon',
    sceneName: null as any,
  },
};

export function getCountryById(id: string): CountryType | undefined {
  return COUNTRIES[id];
}

export function getPlayableCountries(): CountryType[] {
  return [COUNTRIES.ukraine];
}

export function getAllCountries(): CountryType[] {
  return Object.values(COUNTRIES);
}

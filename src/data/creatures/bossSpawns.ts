import { BossSpawn } from './creatureTypes';

export const bossSpawns: Record<string, BossSpawn> = {
  boss_captain_benedict: {
    id: 'boss_captain_benedict',
    creatureVariantId: 'captain_benedict',
    name: 'Lieutenant Benedict',
    subzoneIds: ['fuerte_tiragarde'],
    poiId: 'commanders_chambers_poi', // hypothetical POI for commander tower
    storyLocked: true,
    source: 'wow-classic',
    canonical: true
  }
};

import { EliteSpawn } from './creatureTypes';

export const eliteSpawns: Record<string, EliteSpawn> = {
  elite_kul_tiras_captain: {
    id: 'elite_kul_tiras_captain',
    creatureVariantId: 'kul_tiras_captain',
    name: 'Kul Tiras Taskmaster (Oficial)',
    subzoneIds: ['fuerte_tiragarde'],
    difficultyRank: 'high',
    groupRecommended: true,
    source: 'wow-classic',
    canonical: true
  },
  elite_razormane_thornweaver: {
    id: 'elite_razormane_thornweaver',
    creatureVariantId: 'razormane_thornweaver_elite',
    name: 'Razormane Thornweaver (Elite)',
    subzoneIds: ['terrenos_erizados'],
    difficultyRank: 'high',
    groupRecommended: true,
    source: 'wow-classic',
    canonical: true
  }
};

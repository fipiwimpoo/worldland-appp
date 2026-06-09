import { Ecosystem } from './creatureTypes';

export const ecosystems: Record<string, Ecosystem> = {
  durotar_ecosystem: {
    id: 'durotar_ecosystem',
    name: 'Ecosistema Desértico y Litoral de Durotar',
    zoneId: 'durotar',
    subzoneIds: [
      'valle_de_los_retos',
      'cueva_hoja_ardiente',
      'playa_lanza_negra',
      'aldea_senjin',
      'fuerte_tiragarde',
      'terrenos_erizados',
      'colinas_kolkar',
      'cerrotajo',
      'roca_calavera',
      'barranco_secadal',
      'cresta_trueno'
    ],
    biomeTags: ['desert', 'coastal', 'arid', 'canyon', 'beach', 'cave', 'corrupted'],
    creatureSpeciesIds: [
      'boar',
      'scorpid',
      'makrura',
      'crab',
      'crocolisk',
      'quilboar',
      'harpy',
      'cultist',
      'demon_imp',
      'troll',
      'human_marine',
      'raptor',
      'kodo',
      'thunder_lizard'
    ],
    commonCreatureIds: [
      'mottled_boar',
      'scorpid_worker',
      'vile_familiar',
      'burning_blade_initiate',
      'darkspear_makrura',
      'surf_crawler',
      'dreadmaw_crocolisk',
      'kul_tiras_marine',
      'kul_tiras_sailor',
      'quilboar_scout',
      'quilboar_geomancer',
      'burning_blade_cultist',
      'harpy_secadal',
      'thunder_lizard_ct'
    ],
    veteranCreatureIds: ['elder_mottled_boar', 'makrura_shell_claws'],
    eliteCreatureIds: ['kul_tiras_captain', 'razormane_thornweaver_elite'],
    rareSpawnIds: ['rare_sarkoth', 'rare_gazz_uz'],
    bossSpawnIds: ['boss_captain_benedict'],
    resourceTags: ['herbs_basic', 'leather_basic', 'fishing_basic', 'driftwood', 'mushrooms_basic'],
    notes: 'Primer ecosistema de iniciación y peligros periféricos de la Horda en Kalimdor.'
  }
};

import { RareSpawn } from './creatureTypes';

export const rareSpawns: Record<string, RareSpawn> = {
  rare_sarkoth: {
    id: 'rare_sarkoth',
    creatureVariantId: 'sarkoth',
    name: 'Sarkoth',
    spawnSubzoneIds: ['valle_de_los_retos'],
    spawnConditions: ['calor_mediodia', 'rumor_descubierto'],
    rarity: 'rare',
    persistence: {
      oncePerCampaign: true,
      respawns: false
    },
    discoveryState: {
      hiddenByDefault: true,
      atlasRumorText: 'Los peones de Cerrotajo rumorean que un enorme escórpido negro azabache de garras brillantes anida al este del Valle de Retos.'
    },
    source: 'wow-classic',
    canonical: true
  },
  rare_gazz_uz: {
    id: 'rare_gazz_uz',
    creatureVariantId: 'gazz_uz',
    name: "Gazz'uz",
    spawnSubzoneIds: ['roca_calavera'],
    spawnConditions: ['noche_oscura'],
    rarity: 'rare',
    persistence: {
      oncePerCampaign: false,
      respawns: true
    },
    discoveryState: {
      hiddenByDefault: true,
      atlasRumorText: 'Guerreros que regresaron de la orilla de Roca Calavera gesticulan sobre un conjurador orco rodeado de un aura demoníaca violácea.'
    },
    source: 'wow-classic',
    canonical: true
  }
};

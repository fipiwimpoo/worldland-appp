export interface CreatureSpecies {
  id: string;
  name: string;
  creatureType: string; // e.g. "beast", "humanoid", "demon", "elemental", "undead", "fey", etc.
  familyTags: string[];
  source: 'manual-of-monsters' | 'wow-classic' | 'derived' | 'debug';
  canonical: boolean;
  manualReference?: string;
  baseRole: 'beast' | 'humanoid' | 'demon' | 'elemental' | 'undead' | 'plant' | 'monstrosity' | 'construct' | 'fey' | 'giant';
  baseDescription: string;
  typicalBiomes: string[];
  size: 'Tiny' | 'Small' | 'Medium' | 'Large' | 'Huge' | 'Gargantuan';
  movementModes: string[]; // e.g. ["walk", "swim", "fly"]
  senses: string[]; // e.g. ["darkvision 60 ft.", "passive Perception 10"]
  languages?: string[];
  combatProfileSummary?: string;
  futureStatBlockReference?: string | null;
}

export interface RegionalCreatureTemplate {
  id: string; // e.g. durotar_canyon_beast
  regionTags: string[]; // e.g. ["durotar"]
  levelRange: string; // e.g. "1-10"
  environmentTags: string[]; // e.g. ["desert", "arid", "coastal"]
  statScalingProfile: {
    hpMultiplier: number;
    damageMultiplier: number;
    acMultiplier: number;
  };
  visualFlavor: string;
  behaviorFlavor: string;
  lootFlavorTags: string[];
  source: 'manual-of-monsters' | 'wow-classic' | 'derived' | 'debug';
  canonical: boolean;
}

export interface Ecosystem {
  id: string;
  name: string;
  zoneId: string;
  subzoneIds: string[];
  biomeTags: string[];
  creatureSpeciesIds: string[];
  commonCreatureIds: string[]; // references CreatureVariant ids
  veteranCreatureIds: string[]; // references CreatureVariant ids
  eliteCreatureIds: string[]; // references CreatureVariant ids
  rareSpawnIds: string[]; // references RareSpawn ids
  bossSpawnIds: string[]; // references BossSpawn ids
  resourceTags: string[];
  notes?: string;
}

export interface CreatureVariant {
  id: string;
  speciesId: string;
  name: string;
  rank: 'common' | 'veteran' | 'elite' | 'rare' | 'boss' | 'worldBoss';
  levelRange?: string; // Deprecated, use classicLevelRange and rpgLevelRange
  classicLevelRange?: [number, number];
  rpgLevelRange?: [number, number];
  subzoneIds: string[];
  ecosystemIds: string[];
  source: 'manual-of-monsters' | 'wow-classic' | 'derived' | 'debug';
  canonical: boolean;
  description: string;
  behavior: string;
  difficultyRank: 'low' | 'moderate' | 'high' | 'deadly';
  discoveryText: string;
  atlasText: string;
  futureCombatRole?: string;
  futureLootTableIds?: string[];
  uniqueLootIds?: string[];
  fullProfile?: CreatureFullProfile;
}

export type CreatureKnowledgeState = 'unknown' | 'seen' | 'fought' | 'defeated';

export interface CreatureKnowledgeRecord {
  state: CreatureKnowledgeState;
  firstSeenLocationId?: string;
  timesSeen: number;
  timesFought: number;
  timesDefeated: number;
  lastSeenLocationId?: string;
}

export interface CreatureStatProfile {
  level: number | string;
  challengeRating?: string;
  armorClass: number;
  hitPoints: number;
  hitDice?: string;
  speed: string;
  abilityScores: {
    str: number;
    dex: number;
    con: number;
    int: number;
    wis: number;
    cha: number;
  };
  savingThrows?: string[];
  skills?: string[];
  damageResistances?: string[];
  damageVulnerabilities?: string[];
  damageImmunities?: string[];
  conditionImmunities?: string[];
  senses?: string[];
  languages?: string[];
  proficiencyBonus?: number;
  levelNormalizationNote?: string;
  rpgLevelSource?: string;
}

export interface CreatureAttack {
  id: string;
  name: string;
  type: 'melee' | 'ranged' | 'spell' | 'special';
  attackBonus: number;
  reach?: string;
  range?: string;
  target: string;
  hitDamage: string;
  damageType: string;
  description: string;
}

export interface CreatureAbility {
  id: string;
  name: string;
  type: 'passive' | 'active' | 'reaction' | 'recharge' | 'oncePerDay';
  description: string;
  recharge?: string;
  mechanicalSummary?: string;
}

export interface CreatureFullProfile {
  creatureVariantId: string;
  statProfile: CreatureStatProfile;
  attacks: CreatureAttack[];
  abilities: CreatureAbility[];
  tacticalNotes: string;
  ecologyNotes: string;
  behaviorNotes: string;
  atlasSeenText: string;
  atlasFoughtText: string;
  atlasDefeatedText: string;
  debugFullDescription: string;
  sourceReference: {
    manualName?: string;
    manualPage?: string;
    source: 'manual-of-monsters' | 'wow-classic' | 'derived' | 'debug';
    canonical?: boolean;
  };
}

export interface RareSpawn {
  id: string;
  creatureVariantId: string;
  name: string;
  spawnSubzoneIds: string[];
  spawnConditions?: string[];
  rarity: 'rare';
  persistence: {
    oncePerCampaign?: boolean;
    respawns?: boolean;
  };
  discoveryState: {
    hiddenByDefault: boolean;
    defeatState?: boolean;
    atlasRumorText?: string;
  };
  source: 'manual-of-monsters' | 'wow-classic' | 'derived' | 'debug';
  canonical: boolean;
}

export interface EliteSpawn {
  id: string;
  creatureVariantId: string;
  name: string;
  subzoneIds: string[];
  difficultyRank: 'low' | 'moderate' | 'high' | 'deadly';
  groupRecommended: boolean;
  source: 'manual-of-monsters' | 'wow-classic' | 'derived' | 'debug';
  canonical: boolean;
}

export interface BossSpawn {
  id: string;
  creatureVariantId: string;
  name: string;
  subzoneIds: string[];
  poiId?: string;
  storyLocked?: boolean;
  source: 'manual-of-monsters' | 'wow-classic' | 'derived' | 'debug';
  canonical: boolean;
}

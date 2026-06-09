export const SHAMAN_PROGRESSION = {
  1: { cantrips: 2, spells: 4, slots: { 1: 2 } },
  2: { cantrips: 2, spells: 5, slots: { 1: 3 } },
  3: { cantrips: 2, spells: 6, slots: { 1: 4, 2: 2 } },
  4: { cantrips: 3, spells: 7, slots: { 1: 4, 2: 3 } },
  5: { cantrips: 3, spells: 8, slots: { 1: 4, 2: 3, 3: 2 } },
  6: { cantrips: 3, spells: 9, slots: { 1: 4, 2: 3, 3: 3 } },
  7: { cantrips: 3, spells: 10, slots: { 1: 4, 2: 3, 3: 3, 4: 1 } },
  8: { cantrips: 3, spells: 11, slots: { 1: 4, 2: 3, 3: 3, 4: 2 } },
  9: { cantrips: 3, spells: 12, slots: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 1 } },
  10: { cantrips: 4, spells: 14, slots: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2 } },
  11: { cantrips: 4, spells: 15, slots: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1 } },
  12: { cantrips: 4, spells: 15, slots: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1 } },
  13: { cantrips: 4, spells: 16, slots: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1, 7: 1 } },
  14: { cantrips: 4, spells: 18, slots: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1, 7: 1 } },
  15: { cantrips: 4, spells: 19, slots: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1, 7: 1, 8: 1 } },
  16: { cantrips: 4, spells: 19, slots: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1, 7: 1, 8: 1 } },
  17: { cantrips: 4, spells: 20, slots: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1, 7: 1, 8: 1, 9: 1 } },
  18: { cantrips: 4, spells: 22, slots: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 3, 6: 1, 7: 1, 8: 1, 9: 1 } },
  19: { cantrips: 4, spells: 22, slots: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 3, 6: 2, 7: 1, 8: 1, 9: 1 } },
  20: { cantrips: 4, spells: 22, slots: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 3, 6: 2, 7: 2, 8: 1, 9: 1 } }
};

export const ENHANCEMENT_PROGRESSION = {
  3: { cantrips: 2, spells: 5, slots: { 1: 3 } },
  4: { cantrips: 2, spells: 5, slots: { 1: 3 } },
  5: { cantrips: 2, spells: 5, slots: { 1: 4, 2: 2 } },
  6: { cantrips: 2, spells: 6, slots: { 1: 4, 2: 2 } },
  7: { cantrips: 2, spells: 6, slots: { 1: 4, 2: 3 } },
  8: { cantrips: 2, spells: 6, slots: { 1: 4, 2: 3 } },
  9: { cantrips: 2, spells: 7, slots: { 1: 4, 2: 3, 3: 2 } },
  10: { cantrips: 3, spells: 7, slots: { 1: 4, 2: 3, 3: 2 } },
  11: { cantrips: 3, spells: 7, slots: { 1: 4, 2: 3, 3: 3 } },
  12: { cantrips: 3, spells: 8, slots: { 1: 4, 2: 3, 3: 3 } },
  13: { cantrips: 3, spells: 8, slots: { 1: 4, 2: 3, 3: 3, 4: 1 } },
  14: { cantrips: 3, spells: 8, slots: { 1: 4, 2: 3, 3: 3, 4: 1 } },
  15: { cantrips: 3, spells: 9, slots: { 1: 4, 2: 3, 3: 3, 4: 2 } },
  16: { cantrips: 3, spells: 9, slots: { 1: 4, 2: 3, 3: 3, 4: 2 } },
  17: { cantrips: 3, spells: 10, slots: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 1 } },
  18: { cantrips: 3, spells: 10, slots: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 1 } },
  19: { cantrips: 3, spells: 11, slots: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2 } },
  20: { cantrips: 3, spells: 11, slots: { 1: 4, 2: 3, 3: 3, 4: 3, 5: 2 } }
};

export const getTotemistMaxUses = (level: number) => {
  if (level < 2) return 0;
  if (level <= 9) return 2;
  if (level <= 17) return 3;
  return 4;
};

export const getMaelstromMax = (level: number, binding?: string) => {
  if (level < 3 || binding !== 'Enhancement') return 0;
  return Math.ceil(level / 2);
};

export const ATTUNEMENTS = [
  { id: 'Air', name: 'Aire' },
  { id: 'Earth', name: 'Tierra' },
  { id: 'Fire', name: 'Fuego' },
  { id: 'Water', name: 'Agua' },
];

export const ELEMENTAL_BINDING_SPELLS: Record<string, Record<number, string[]>> = {
  Air: {
    3: ['DustDevil', 'WardingWind'],
    5: ['CallLightning', 'WindWall'],
    7: ['FreedomOfMovement', 'StormSphere'],
    9: ['ConjureElemental', 'ControlWinds']
  },
  Earth: {
    3: ['MaximiliansEarthenGrasp', 'Shatter'],
    5: ['EarthenSpike', 'EruptingEarth'],
    7: ['HallucinatoryTerrain', 'Stoneskin'],
    9: ['ConjureElemental', 'WallOfStone']
  },
  Fire: {
    3: ['HeatMetal', 'LavaBurst'],
    5: ['Daylight', 'MinuteMeteors'],
    7: ['FireShield', 'WallOfFire'],
    9: ['ConjureElemental', 'FlameStrike']
  },
  Water: {
    3: ['Aid', 'LesserRestoration'],
    5: ['ChainHeal', 'WallOfWater'],
    7: ['ControlWater', 'DeathWard'],
    9: ['ConjureElemental', 'Maelstrom']
  }
};

export const BINDINGS = [
  { id: 'Elemental', name: 'Elemental' },
  { id: 'Enhancement', name: 'Mejora' },
  { id: 'Restoration', name: 'Restauración' },
];

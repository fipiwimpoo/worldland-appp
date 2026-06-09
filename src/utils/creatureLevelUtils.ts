import { CreatureVariant } from '../data/creatures/creatureTypes';
import { WorldLocation } from '../data/world/worldTypes';
import { worldLocations } from '../data/world/worldDatabase';

export interface CreatureDisplayLevels {
  classicLevelText: string;
  rpgLevelText: string;
  source: 'fullProfile' | 'rpgLevelRange' | 'subzoneGameLevel' | 'missing';
}

export function getCreatureDisplayLevels(
  creature: CreatureVariant,
  contextSubzone?: WorldLocation
): CreatureDisplayLevels {
  // 1. Classic Level Range formatting
  let classicLevelText = 'N/A';
  if (creature.classicLevelRange && Array.isArray(creature.classicLevelRange)) {
    const [min, max] = creature.classicLevelRange;
    if (min === max) {
      classicLevelText = String(min);
    } else {
      classicLevelText = `${min}-${max}`;
    }
  }

  // 2. RPG Level Resolution
  let rpgLevelText = 'N/A';
  let source: 'fullProfile' | 'rpgLevelRange' | 'subzoneGameLevel' | 'missing' = 'missing';

  // Primary source: fullProfile.statProfile.level
  const profileLvl = creature.fullProfile?.statProfile?.level;
  if (profileLvl !== undefined && profileLvl !== null && profileLvl !== '') {
    rpgLevelText = String(profileLvl);
    source = 'fullProfile';
  }
  // Secondary source: rpgLevelRange
  else if (creature.rpgLevelRange && Array.isArray(creature.rpgLevelRange)) {
    const [min, max] = creature.rpgLevelRange;
    if (min === max) {
      rpgLevelText = String(min);
    } else {
      rpgLevelText = `${min}-${max}`;
    }
    source = 'rpgLevelRange';
  }
  // Tertiary source: contextSubzone's subzoneGameLevel
  else if (contextSubzone && contextSubzone.subzoneGameLevel !== undefined && contextSubzone.subzoneGameLevel !== null) {
    rpgLevelText = String(contextSubzone.subzoneGameLevel);
    source = 'subzoneGameLevel';
  }
  // Fallback: search worldLocations using creature.subzoneIds
  else if (creature.subzoneIds && creature.subzoneIds.length > 0) {
    for (const subzoneId of creature.subzoneIds) {
      const loc = worldLocations[subzoneId];
      if (loc && loc.subzoneGameLevel !== undefined && loc.subzoneGameLevel !== null) {
        rpgLevelText = String(loc.subzoneGameLevel);
        source = 'subzoneGameLevel';
        break;
      }
    }
  }

  return {
    classicLevelText,
    rpgLevelText,
    source
  };
}

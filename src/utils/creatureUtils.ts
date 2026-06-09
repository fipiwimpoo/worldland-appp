import { speciesDatabase } from '../data/creatures/speciesDatabase';
import { creatureDatabase } from '../data/creatures/creatureDatabase';
import { ecosystems } from '../data/creatures/ecosystems';
import { rareSpawns } from '../data/creatures/rareSpawns';
import { eliteSpawns } from '../data/creatures/eliteSpawns';
import { bossSpawns } from '../data/creatures/bossSpawns';
import { worldLocations } from '../data/world/worldDatabase';
import { CreatureVariant, CreatureSpecies, CreatureKnowledgeRecord, CreatureKnowledgeState } from '../data/creatures/creatureTypes';
import { ExplorationState } from '../data/world/worldTypes';

// Validation engine to ensure relational integrity
export interface ValidationResult {
  passed: boolean;
  errors: string[];
}

export function getAliasesForVariant(v: CreatureVariant | any): string[] {
  const list = new Set<string>();
  const rawName = v.name;
  list.add(rawName);
  
  const match = rawName.match(/^([^\(]+)\(([^\)]+)\)/);
  if (match) {
     const eng = match[1].trim();
     const esp = match[2].trim();
     list.add(eng);
     list.add(esp);
     list.add(eng.toLowerCase());
     list.add(esp.toLowerCase());
  } else {
     list.add(rawName.toLowerCase());
  }
  if (v.id === 'surf_crawler') {
     list.add('surf crawler');
     list.add('cangrejo de marea');
     list.add('cangrejo');
  }
  return Array.from(list);
}

export function validateCreatureDatabase(): ValidationResult {
  const errors: string[] = [];

  // 1. Every Variant points to an existing Species
  Object.values(creatureDatabase).forEach(cv => {
    if (!speciesDatabase[cv.speciesId]) {
      errors.push(`CreatureVariant '${cv.id}' references non-existent SpeciesId '${cv.speciesId}'.`);
    }

    // 2. Every Variant points to existing subzones defined in worldDatabase
    cv.subzoneIds.forEach(szId => {
      if (!worldLocations[szId]) {
        errors.push(`CreatureVariant '${cv.id}' references non-existent Subzone '${szId}'.`);
      }
    });

    // 3. Every Variant points to existing ecosystems
    cv.ecosystemIds.forEach(ecoId => {
      if (!ecosystems[ecoId]) {
        errors.push(`CreatureVariant '${cv.id}' references non-existent Ecosystem '${ecoId}'.`);
      }
    });
  });

  // 4. Every Ecosystem points to existing subzones
  Object.values(ecosystems).forEach(eco => {
    eco.subzoneIds.forEach(szId => {
      if (!worldLocations[szId]) {
        errors.push(`Ecosystem '${eco.id}' references non-existent Subzone '${szId}'.`);
      }
    });

    // 5. Every Ecosystem points to existing species and variant IDs
    eco.creatureSpeciesIds.forEach(spId => {
      if (!speciesDatabase[spId]) {
        errors.push(`Ecosystem '${eco.id}' references non-existent Species '${spId}'.`);
      }
    });

    eco.commonCreatureIds.forEach(cvId => {
      if (!creatureDatabase[cvId]) {
        errors.push(`Ecosystem '${eco.id}' references non-existent Variant '${cvId}'.`);
      }
    });

    eco.veteranCreatureIds.forEach(cvId => {
      if (!creatureDatabase[cvId]) {
        errors.push(`Ecosystem '${eco.id}' references non-existent Variant '${cvId}'.`);
      }
    });

    eco.eliteCreatureIds.forEach(cvId => {
      if (!creatureDatabase[cvId]) {
        errors.push(`Ecosystem '${eco.id}' references non-existent Variant '${cvId}'.`);
      }
    });
  });

  // 6. Every RareSpawn points to an existing CreatureVariant
  Object.values(rareSpawns).forEach(rs => {
    if (!creatureDatabase[rs.creatureVariantId]) {
      errors.push(`RareSpawn '${rs.id}' references non-existent Variant '${rs.creatureVariantId}'.`);
    } else {
      const cv = creatureDatabase[rs.creatureVariantId];
      if (cv.rank !== 'rare') {
        errors.push(`RareSpawn '${rs.id}' references Variant '${cv.id}' of rank '${cv.rank}' instead of 'rare'.`);
      }
    }
    rs.spawnSubzoneIds.forEach(szId => {
      if (!worldLocations[szId]) {
        errors.push(`RareSpawn '${rs.id}' references non-existent Subzone '${szId}'.`);
      }
    });
  });

  // 7. Every EliteSpawn points to an existing CreatureVariant
  Object.values(eliteSpawns).forEach(es => {
    if (!creatureDatabase[es.creatureVariantId]) {
      errors.push(`EliteSpawn '${es.id}' references non-existent Variant '${es.creatureVariantId}'.`);
    } else {
      const cv = creatureDatabase[es.creatureVariantId];
      if (cv.rank !== 'elite') {
        errors.push(`EliteSpawn '${es.id}' references Variant '${cv.id}' of rank '${cv.rank}' instead of 'elite'.`);
      }
    }
  });

  // 8. Every BossSpawn points to an existing CreatureVariant
  Object.values(bossSpawns).forEach(bs => {
    if (!creatureDatabase[bs.creatureVariantId]) {
      errors.push(`BossSpawn '${bs.id}' references non-existent Variant '${bs.creatureVariantId}'.`);
    } else {
      const cv = creatureDatabase[bs.creatureVariantId];
      if (cv.rank !== 'boss') {
        errors.push(`BossSpawn '${bs.id}' references Variant '${cv.id}' of rank '${cv.rank}' instead of 'boss'.`);
      }
    }
  });

  return {
    passed: errors.length === 0,
    errors
  };
}

// Get all creature variants defined for a specific subzone
export function getCreaturesForSubzone(subzoneId: string): CreatureVariant[] {
  return Object.values(creatureDatabase).filter(cv => cv.subzoneIds.includes(subzoneId));
}

// Get the species detail for a variant
export function getSpeciesForVariant(variantId: string): CreatureSpecies | null {
  const variant = creatureDatabase[variantId];
  if (!variant) return null;
  return speciesDatabase[variant.speciesId] || null;
}

// Securely discover a creature variant for the player
export interface DiscoveryResult {
  success: boolean;
  state: ExplorationState | null;
  error?: string;
  isNew?: boolean;
}

export function updateCreatureKnowledgeForPlayer(
  exploration: ExplorationState,
  creatureVariantId: string,
  currentSubzoneId: string,
  action: 'seen' | 'fought' | 'defeated'
): DiscoveryResult {
  // 1. Validate creature exists
  const variant = creatureDatabase[creatureVariantId];
  if (!variant) {
    return { success: false, state: null, error: `La criatura '${creatureVariantId}' no existe en la base de datos.` };
  }

  // 2. We don't strict-validate subzone on defeat because they could be pulled or encounter spawned them
  
  const discovered = exploration.discoveredCreatureIds || [];
  const knowledge = { ...(exploration.creatureKnowledgeById || {}) };
  
  const updatedDiscovered = discovered.includes(creatureVariantId) ? discovered : [...discovered, creatureVariantId];
  
  let existing = knowledge[creatureVariantId] || {
    state: 'unknown',
    firstSeenLocationId: currentSubzoneId,
    timesSeen: 0,
    timesFought: 0,
    timesDefeated: 0
  };

  if (action === 'seen') {
      existing.timesSeen += 1;
      if (existing.state === 'unknown') existing.state = 'seen';
      existing.lastSeenLocationId = currentSubzoneId;
  } else if (action === 'fought') {
      existing.timesFought += 1;
      if (existing.state === 'unknown' || existing.state === 'seen') existing.state = 'fought';
      existing.lastSeenLocationId = currentSubzoneId;
  } else if (action === 'defeated') {
      existing.timesDefeated += 1;
      // Also implicit fight
      existing.timesFought += existing.timesFought === 0 ? 1 : 0;
      existing.state = 'defeated';
      existing.lastSeenLocationId = currentSubzoneId;
  }

  knowledge[creatureVariantId] = existing;

  return {
    success: true,
    state: {
      ...exploration,
      discoveredCreatureIds: updatedDiscovered,
      creatureKnowledgeById: knowledge
    },
    isNew: !discovered.includes(creatureVariantId)
  };
}

export function recordCreatureFought(
  exploration: ExplorationState,
  creatureVariantId: string,
  currentSubzoneId: string
): ExplorationState {
  const knowledge = { ...(exploration.creatureKnowledgeById || {}) };
  const existing = knowledge[creatureVariantId];

  if (!existing) {
    knowledge[creatureVariantId] = {
      state: 'fought',
      firstSeenLocationId: currentSubzoneId,
      timesSeen: 1,
      timesFought: 1,
      timesDefeated: 0,
      lastSeenLocationId: currentSubzoneId
    };
  } else {
    // Advance state to at least 'fought' unless already defeated
    const nextState = existing.state === 'defeated' ? 'defeated' : 'fought';
    knowledge[creatureVariantId] = {
      ...existing,
      state: nextState,
      timesFought: existing.timesFought + 1,
      timesSeen: existing.timesSeen + 1, // encountering counts as seen too
      lastSeenLocationId: currentSubzoneId
    };
  }

  // Also ensure it is in discoveredCreatureIds
  const discovered = exploration.discoveredCreatureIds || [];
  const updatedDiscovered = discovered.includes(creatureVariantId) ? discovered : [...discovered, creatureVariantId];

  return {
    ...exploration,
    discoveredCreatureIds: updatedDiscovered,
    creatureKnowledgeById: knowledge
  };
}

export function recordCreatureDefeated(
  exploration: ExplorationState,
  creatureVariantId: string,
  currentSubzoneId: string
): ExplorationState {
  const knowledge = { ...(exploration.creatureKnowledgeById || {}) };
  const existing = knowledge[creatureVariantId];

  if (!existing) {
    knowledge[creatureVariantId] = {
      state: 'defeated',
      firstSeenLocationId: currentSubzoneId,
      timesSeen: 1,
      timesFought: 1,
      timesDefeated: 1,
      lastSeenLocationId: currentSubzoneId
    };
  } else {
    knowledge[creatureVariantId] = {
      ...existing,
      state: 'defeated',
      timesDefeated: existing.timesDefeated + 1,
      timesFought: existing.timesFought + 1, // a defeat implies a fight
      timesSeen: existing.timesSeen + 1,
      lastSeenLocationId: currentSubzoneId
    };
  }

  // Also ensure it is in discoveredCreatureIds
  const discovered = exploration.discoveredCreatureIds || [];
  const updatedDiscovered = discovered.includes(creatureVariantId) ? discovered : [...discovered, creatureVariantId];

  return {
    ...exploration,
    discoveredCreatureIds: updatedDiscovered,
    creatureKnowledgeById: knowledge
  };
}

export interface CreatureAuditReport {
  id: string;
  name: string;
  passed: boolean;
  missingFields: string[];
  structureOk: boolean;
}

export function auditCreatureDatabase(): CreatureAuditReport[] {
  return Object.values(creatureDatabase).map(cv => {
    const missing: string[] = [];
    let structureOk = true;

    // 1. Check if the root structure has a fullProfile
    if (!cv.fullProfile) {
      missing.push('fullProfile');
      return {
        id: cv.id,
        name: cv.name,
        passed: false,
        missingFields: [
          'fullProfile',
          'hitPoints (HP)',
          'armorClass (AC)',
          'speed',
          'abilityScores (STR, DEX, CON, INT, WIS, CHA)',
          'attacks',
          'abilities / tacticalNotes'
        ],
        structureOk: false
      };
    }

    const fp = cv.fullProfile;
    const sp = fp.statProfile;

    // 2. Check HP
    if (!sp || sp.hitPoints === undefined || sp.hitPoints === null || sp.hitPoints <= 0) {
      missing.push('hitPoints');
    }

    // 3. Check AC
    if (!sp || sp.armorClass === undefined || sp.armorClass === null || sp.armorClass <= 0) {
      missing.push('armorClass');
    }

    // 4. Check speed
    if (!sp || !sp.speed || typeof sp.speed !== 'string' || sp.speed.trim() === '') {
      missing.push('speed');
    }

    // 5. Check abilityScores
    if (!sp || !sp.abilityScores) {
      missing.push('abilityScores');
    } else {
      const stats = sp.abilityScores;
      const requiredStats: (keyof typeof stats)[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
      const missingStats = requiredStats.filter(stat => stats[stat] === undefined || stats[stat] === null || stats[stat] <= 0);
      if (missingStats.length > 0) {
        missing.push(`abilityScores (${missingStats.map(s => s.toUpperCase()).join(', ')} missing/invalid)`);
      }
    }

    // 6. Check attacks
    if (!fp.attacks || !Array.isArray(fp.attacks) || fp.attacks.length === 0) {
      missing.push('attacks');
    } else {
      fp.attacks.forEach((atk, idx) => {
        if (!atk.id || !atk.name || !atk.type || atk.attackBonus === undefined || !atk.hitDamage || !atk.damageType) {
          missing.push(`attack[${idx}] invalid structure`);
          structureOk = false;
        }
      });
    }

    // 7. Check abilities or tactical notes
    const hasAbilities = fp.abilities && Array.isArray(fp.abilities) && fp.abilities.length > 0;
    const hasTacticalNotes = fp.tacticalNotes && fp.tacticalNotes.trim() !== '';
    if (!hasAbilities && !hasTacticalNotes) {
      missing.push('abilities/tacticalNotes');
    }

    // 8. General structure validity
    if (!fp.creatureVariantId || fp.creatureVariantId !== cv.id) {
      missing.push('mismatched creatureVariantId in fullProfile');
      structureOk = false;
    }

    return {
      id: cv.id,
      name: cv.name,
      passed: missing.length === 0 && structureOk,
      missingFields: missing,
      structureOk
    };
  });
}

export function formatCreatureAuditReportMarkdown(): string {
  const reports = auditCreatureDatabase();
  const passCount = reports.filter(r => r.passed).length;
  const failCount = reports.length - passCount;

  let md = `\n### 📋 REPORTE DE INTEGRIDAD DEL BESTIARIO REGIONAL\n\n`;
  md += `| Criatura / ID | Estado | Estructura Estándar | Campos Faltantes / Sugerencias |\n`;
  md += `| :--- | :---: | :---: | :--- |\n`;

  reports.forEach(r => {
    const statusBadges = r.passed ? '✅ **PASS**' : '❌ **FAIL**';
    const structBadges = r.structureOk ? '🟢 OK' : '🔴 ERROR';
    const campos = r.missingFields.length > 0 
      ? r.missingFields.map(f => `\`${f}\``).join(', ') 
      : 'Ninguno (Statblock Completo)';

    md += `| **${r.name}**<br/>(\`${r.id}\`) | ${statusBadges} | ${structBadges} | ${campos} |\n`;
  });

  md += `\n**Resumen:** Total: **${reports.length}** | Pasados: **${passCount}** | Fallados: **${failCount}**\n`;
  if (failCount > 0) {
    md += `\n💡 *Sugerencia:* Completa los perfiles con \`fullProfile\` en \`creatureDatabase.ts\` para que el sistema de progresión pueda revelar datos de combate y atributos para todas las criaturas, incluyendo raras, élites, jefes y variantes regionales.`;
  }
  return md;
}

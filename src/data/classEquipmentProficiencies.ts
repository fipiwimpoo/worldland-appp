export type ArmorFamily = 'cloth' | 'leather' | 'mail' | 'plate';

export const CLASS_ARMOR_PROFICIENCIES: Record<string, {
  [level: number]: ArmorFamily[]; // what gets unlocked at what level
  never: ArmorFamily[];
  shield: { level: number } | false;
}> = {
  'Warrior': {
    1: ['cloth', 'leather', 'mail'],
    5: ['plate'],
    never: [],
    shield: { level: 1 }
  },
  'Paladin': {
    1: ['cloth', 'leather', 'mail'],
    5: ['plate'],
    never: [],
    shield: { level: 1 }
  },
  'Hunter': {
    1: ['cloth', 'leather'],
    5: ['mail'],
    never: ['plate'],
    shield: false
  },
  'Shaman': {
    1: ['cloth', 'leather'],
    5: ['mail'],
    never: ['plate'],
    shield: { level: 1 }
  },
  'Rogue': {
    1: ['cloth', 'leather'],
    never: ['mail', 'plate'],
    shield: false
  },
  'Druid': {
    1: ['cloth', 'leather'],
    never: ['mail', 'plate'],
    shield: false
  },
  'Mage': {
    1: ['cloth'],
    never: ['leather', 'mail', 'plate'],
    shield: false
  },
  'Priest': {
    1: ['cloth'],
    never: ['leather', 'mail', 'plate'],
    shield: false
  },
  'Warlock': {
    1: ['cloth'],
    never: ['leather', 'mail', 'plate'],
    shield: false
  },
  'Death Knight': {
    1: ['cloth', 'leather', 'mail', 'plate'],
    never: [],
    shield: false // Assuming similar to WoW where DKs don't use shields generally, though they could maybe? We'll leave false for now. Wait, DK doesn't use shields in WoW. 
  },
  'Monk': {
    1: ['cloth', 'leather'],
    never: ['mail', 'plate'],
    shield: false
  },
  'Demon Hunter': {
    1: ['cloth', 'leather'],
    never: ['mail', 'plate'],
    shield: false
  }
};

export const CLASS_WEAPON_PROFICIENCIES: Record<string, { families: string[], offhandWeapon: boolean }> = {
  'Warrior': {
    families: ['dagger', 'oneHandSword', 'twoHandSword', 'oneHandAxe', 'twoHandAxe', 'oneHandMace', 'twoHandMace', 'staff', 'polearm', 'fistWeapon', 'bow', 'crossbow', 'gun', 'thrown'],
    offhandWeapon: true
  },
  'Paladin': {
    families: ['oneHandSword', 'twoHandSword', 'oneHandAxe', 'twoHandAxe', 'oneHandMace', 'twoHandMace', 'polearm'],
    offhandWeapon: false
  },
  'Hunter': {
    families: ['dagger', 'oneHandSword', 'twoHandSword', 'oneHandAxe', 'twoHandAxe', 'fistWeapon', 'polearm', 'staff', 'bow', 'crossbow', 'gun', 'thrown'],
    offhandWeapon: true
  },
  'Rogue': {
    families: ['dagger', 'oneHandSword', 'oneHandMace', 'fistWeapon', 'thrown', 'bow', 'crossbow', 'gun'],
    offhandWeapon: true
  },
  'Priest': {
    families: ['dagger', 'oneHandMace', 'staff', 'wand'],
    offhandWeapon: false
  },
  'Shaman': {
    families: ['oneHandMace', 'twoHandMace', 'oneHandAxe', 'twoHandAxe', 'staff'],
    offhandWeapon: false
  },
  'Mage': {
    families: ['dagger', 'staff', 'wand'],
    offhandWeapon: false
  },
  'Warlock': {
    families: ['dagger', 'oneHandSword', 'staff', 'wand'],
    offhandWeapon: false
  },
  'Druid': {
    families: ['dagger', 'oneHandMace', 'twoHandMace', 'staff', 'fistWeapon'],
    offhandWeapon: false
  },
  'Death Knight': {
    families: ['oneHandSword', 'twoHandSword', 'oneHandMace', 'twoHandMace', 'oneHandAxe', 'twoHandAxe', 'polearm'],
    offhandWeapon: true
  },
  'Monk': {
    families: ['oneHandMace', 'oneHandSword', 'oneHandAxe', 'polearm', 'staff', 'fistWeapon'],
    offhandWeapon: true
  },
  'Demon Hunter': {
    families: ['oneHandSword', 'oneHandAxe', 'fistWeapon', 'dagger'],
    offhandWeapon: true
  }
};

export function getArmorFamiliesForClassAtLevel(classId: string, level: number): ArmorFamily[] {
  const prof = CLASS_ARMOR_PROFICIENCIES[classId];
  if (!prof) return ['cloth']; // safe default

  const allowed: ArmorFamily[] = [];
  for (const lvlStr in prof) {
    if (lvlStr === 'never' || lvlStr === 'shield') continue;
    const reqLevel = parseInt(lvlStr, 10);
    if (level >= reqLevel) {
      // @ts-ignore
      allowed.push(...prof[lvlStr]);
    }
  }
  return allowed;
}

export function canUseShieldAtLevel(classId: string, level: number): boolean {
  const prof = CLASS_ARMOR_PROFICIENCIES[classId];
  if (!prof || prof.shield === false) return false;
  return level >= prof.shield.level;
}

export function canEquipItemByProficiency(item: any, character: any, targetSlot?: string): { canEquip: boolean; reason?: string } {
  const charClass = character.charClass;
  const level = character.level || 1;
  const prof = CLASS_ARMOR_PROFICIENCIES[charClass];

  if (!prof) return { canEquip: true }; // unknown class, no restrictions by default?

  if (item.itemType === 'weapon') {
    const family = (item as any).weaponFamily;
    const allowedWeapons = CLASS_WEAPON_PROFICIENCIES[charClass];
    
    if (family && allowedWeapons) {
      if (!allowedWeapons.families.includes(family)) {
        const typeNames: Record<string, string> = {
          dagger: 'dagas', oneHandSword: 'espadas', twoHandSword: 'espadas', 
          oneHandAxe: 'hachas', twoHandAxe: 'hachas', oneHandMace: 'mazas', 
          twoHandMace: 'mazas', staff: 'bastones', polearm: 'armas de asta', 
          fistWeapon: 'armas de puño', bow: 'arcos', crossbow: 'ballestas', 
          gun: 'armas de fuego', thrown: 'armas arrojadizas', wand: 'varitas'
        };
        const familyName = typeNames[family] || family;
        return { canEquip: false, reason: `Tu clase no puede usar ${familyName}.` };
      }
    }

    if (targetSlot === 'OffHand') {
      if (!allowedWeapons || !allowedWeapons.offhandWeapon) {
        return { canEquip: false, reason: `Tu clase no puede usar armas en mano secundaria.` };
      }
    }
  }

  if (item.itemType === 'shield') {
    if (prof.shield === false) {
      return { canEquip: false, reason: `Tu clase nunca puede usar escudos.` };
    }
    if (level < prof.shield.level) {
      return { canEquip: false, reason: `Requiere nivel ${prof.shield.level} para usar escudos.` };
    }
    return { canEquip: true };
  }

  if (item.itemType === 'armor') {
    const family = item.armorFamily as ArmorFamily;
    if (!family) return { canEquip: true }; // no family specified, allow safe

    if (prof.never.includes(family)) {
       const displayFamily = { cloth: 'tela', leather: 'cuero', mail: 'malla', plate: 'placas' }[family] || family;
       return { canEquip: false, reason: `Tu clase nunca puede usar ${displayFamily}.` };
    }

    const allowedFamilies = getArmorFamiliesForClassAtLevel(charClass, level);
    if (!allowedFamilies.includes(family)) {
      const displayFamily = { cloth: 'tela', leather: 'cuero', mail: 'malla', plate: 'placas' }[family] || family;
      
      let unlockLevel = null;
      for (const lvlStr in prof) {
        if (lvlStr === 'never' || lvlStr === 'shield') continue;
        if ((prof[lvlStr] as unknown as ArmorFamily[]).includes(family)) {
           unlockLevel = parseInt(lvlStr, 10);
           break;
        }
      }
      
      if (unlockLevel !== null && unlockLevel > level) {
         return { canEquip: false, reason: `Requiere Nivel ${unlockLevel} para competencia con ${displayFamily}.` };
      }

      return { canEquip: false, reason: `No tienes competencia con ${displayFamily}.` };
    }
  }

  return { canEquip: true };
}

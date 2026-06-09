import { Character, CharacterInventory, EquipmentSlot, CharacterEquipment, AnyItem, WeaponItem, ArmorItem, Currency, ShieldItem, ConsumableItem, BaseItem } from '../types';
import { itemsDatabase } from '../data/itemsDatabase';
import { canEquipItemByProficiency } from '../data/classEquipmentProficiencies';

export const INVENTORY_SIZE = 16;

export function getInitialInventory(): CharacterInventory {
  return {
    slots: Array(INVENTORY_SIZE).fill(null).map(() => ({ itemId: null, quantity: 0 })),
    currency: { copper: 0, silver: 0, gold: 0 }
  };
}

export function getInitialEquipment(): CharacterEquipment {
  const slots: EquipmentSlot[] = ['Head', 'Neck', 'Shoulders', 'Back', 'Chest', 'Wrists', 'Hands', 'Waist', 'Legs', 'Feet', 'Ring1', 'Ring2', 'Trinket1', 'Trinket2', 'MainHand', 'OffHand', 'Ranged'];
  const eq = {} as CharacterEquipment;
  slots.forEach(s => eq[s] = null);
  return eq;
}

export function validateItemDefinition(item: any): boolean {
  if (!item || !item.id || !item.name || !item.itemType) return false;
  
  if (item.itemType === 'weapon') {
    if (!item.handedness || !['oneHand', 'twoHand', 'ranged'].includes(item.handedness)) return false;
    if (item.weaponRangeType && !['bow', 'crossbow', 'gun', 'thrown', 'wand'].includes(item.weaponRangeType)) return false;
    if (item.ammoTypeRequired && !['arrow', 'bolt', 'bullet', 'none'].includes(item.ammoTypeRequired)) return false;
  }
  
  if (item.itemType === 'armor') {
    if (!item.armorFamily || !['cloth', 'leather', 'mail', 'plate'].includes(item.armorFamily)) return false;
  }
  
  if (item.itemType === 'ammo') {
    if (!item.ammoType || !['arrow', 'bolt', 'bullet'].includes(item.ammoType)) return false;
  }

  return true;
}

export function adaptRawItemToGameSystem(raw: any): AnyItem | null {
  if (!validateItemDefinition(raw)) {
    console.error(`Invalid item definition for ID: ${raw?.id || 'unknown'}`, raw);
    return null;
  }
  
  // Normalize simple to explicit rules
  const base: Partial<BaseItem> = {
    id: raw.id,
    name: raw.name,
    iconKey: raw.iconKey || 'inv_misc_questionmark',
    itemType: raw.itemType,
    rarity: raw.rarity || 'Common',
    shortDescription: raw.shortDescription || raw.description || '',
    flavorDescription: raw.flavorDescription || '',
    mechanicalDescription: raw.mechanicalDescription || '',
    sellValue: raw.sellValue || raw.value || 0,
    stackable: raw.stackable ?? (raw.maxStack > 1),
    maxStack: raw.maxStack || 1
  };
  
  return { ...raw, ...base } as AnyItem;
}

export function addItemToInventory(inventory: CharacterInventory, itemId: string, quantity: number = 1): CharacterInventory {
  const item = itemsDatabase[itemId];
  if (!item) return inventory;

  const newInventory = JSON.parse(JSON.stringify(inventory)) as CharacterInventory;
  let remainingQuantity = quantity;

  // Try to add to existing stacks first
  if (item.stackable) {
      for (const slot of newInventory.slots) {
        if (slot.itemId === itemId && slot.quantity < item.maxStack) {
          const space = item.maxStack - slot.quantity;
          if (remainingQuantity <= space) {
            slot.quantity += remainingQuantity;
            return newInventory;
          } else {
            slot.quantity += space;
            remainingQuantity -= space;
          }
        }
      }
  }

  // Find empty slots
  for (const slot of newInventory.slots) {
    if (slot.itemId === null) {
      const amountToAdd = Math.min(item.maxStack, remainingQuantity);
      slot.itemId = itemId;
      slot.quantity = amountToAdd;
      remainingQuantity -= amountToAdd;
      if (remainingQuantity <= 0) {
        return newInventory;
      }
    }
  }

  // Not enough space
  if (remainingQuantity > 0) {
    console.warn(`Not enough space to add ${remainingQuantity} of ${itemId}`);
  }

  return newInventory;
}

export function removeItemFromInventory(inventory: CharacterInventory, slotIndex: number, quantity: number = 1): CharacterInventory {
  const newInventory = JSON.parse(JSON.stringify(inventory)) as CharacterInventory;
  const slot = newInventory.slots[slotIndex];

  if (slot && slot.itemId) {
    slot.quantity -= quantity;
    if (slot.quantity <= 0) {
        slot.itemId = null;
        slot.quantity = 0;
    }
  }
  return newInventory;
}

export function equipItem(character: Character, slotIndex: number, targetSlot: EquipmentSlot): Character {
  const invSlot = character.inventory?.slots[slotIndex];
  if (!invSlot || !invSlot.itemId) return character;

  const item = itemsDatabase[invSlot.itemId];
  if (!item) return character;

  // Validation
  const compatibleSlots = (item as any).compatibleSlots as EquipmentSlot[] | undefined;
  if (!compatibleSlots || !compatibleSlots.includes(targetSlot)) {
      return character;
  }

  const proficiencyCheck = canEquipItemByProficiency(item, character, targetSlot);
  if (!proficiencyCheck.canEquip) {
      console.warn(proficiencyCheck.reason);
      return character;
  }
  
  if (targetSlot === 'OffHand') {
    const mainHandId = character.equipment?.['MainHand'];
    if (mainHandId) {
      const mhItem = itemsDatabase[mainHandId];
      if (mhItem && mhItem.itemType === 'weapon' && (mhItem as WeaponItem).handedness === 'twoHand') {
        return character; // Reject OffHand equipment if MainHand is twoHand
      }
    }
  }

  const newChar = JSON.parse(JSON.stringify(character)) as Character;
  if (!newChar.equipment) newChar.equipment = getInitialEquipment();

  // If there's an existing item in the target slot, try to put it back in the inventory slot
  const currentlyEquipped = newChar.equipment[targetSlot];
  
  if (currentlyEquipped) {
    // Swap
    newChar.equipment[targetSlot] = item.id;
    newChar.inventory!.slots[slotIndex] = { itemId: currentlyEquipped, quantity: 1 };
  } else {
    newChar.equipment[targetSlot] = item.id;
    newChar.inventory = removeItemFromInventory(newChar.inventory!, slotIndex, 1);
  }

  if (targetSlot === 'MainHand' && item.itemType === 'weapon' && (item as WeaponItem).handedness === 'twoHand') {
    const offHandEquipped = newChar.equipment['OffHand'];
    if (offHandEquipped) {
      newChar.equipment['OffHand'] = undefined;
      newChar.inventory = addItemToInventory(newChar.inventory!, offHandEquipped, 1);
    }
  }

  return newChar;
}

export function unequipItem(character: Character, slot: EquipmentSlot): Character {
  if (!character.equipment || !character.equipment[slot]) return character;

  const itemId = character.equipment[slot];
  const item = itemsDatabase[itemId!];
  
  // Find empty slot
  if (!character.inventory) character.inventory = getInitialInventory();
  const emptySlotIndex = character.inventory.slots.findIndex(s => s.itemId === null);
  
  if (emptySlotIndex === -1) {
    console.warn("Inventory full, cannot unequip");
    return character;
  }

  const newChar = JSON.parse(JSON.stringify(character)) as Character;
  newChar.equipment![slot] = null;
  newChar.inventory = addItemToInventory(newChar.inventory!, item.id, 1);

  return newChar;
}

export function useConsumable(character: Character, slotIndex: number): Character {
  const invSlot = character.inventory?.slots[slotIndex];
  if (!invSlot || !invSlot.itemId) return character;

  const item = itemsDatabase[invSlot.itemId];
  if (!item || item.itemType !== 'consumable') return character;

  const newChar = JSON.parse(JSON.stringify(character)) as Character;
  
  const effect = (item as ConsumableItem).effectDescription;
  if (effect.startsWith('heal:')) {
      const amount = parseInt(effect.split(':')[1], 10);
      newChar.hp = Math.min(newChar.maxHp, newChar.hp + amount);
  }
  
  newChar.inventory = removeItemFromInventory(newChar.inventory!, slotIndex, 1);
  return newChar;
}

export interface ArmorPreview {
  baseArmorClass: number;
  dexModifierActual: number;
  dexModifierApplied: number;
  shieldBonus: number;
  armorBonus: number;
  totalPreviewArmorClass: number;
  readableText: string;
}

export function getArmorPreview(item: ArmorItem | ShieldItem, character: Character): ArmorPreview {
  const dexMod = Math.floor((character.attributes.dex - 10) / 2);
  let dexModApplied = 0;
  let baseAC = 10;
  let totalAC = 10;
  let shieldBonus = 0;
  let armorBonus = item.armorBonus || 0;
  let text = '';

  if (item.itemType === 'shield') {
    shieldBonus = item.armorBonus || 0;
    totalAC = shieldBonus;
    text = `Escudo: +${shieldBonus} CA.`;
  } else if (item.itemType === 'armor') {
    if (item.contributesToArmorClass === false || item.baseArmorClass === undefined) {
      totalAC = armorBonus;
      text = `No modifica la CA base por sí sola${armorBonus > 0 ? ` (Bono mágico: +${armorBonus})` : ''}.`;
    } else {
      baseAC = item.baseArmorClass || 10;
      
      if (item.dexModifierMode === 'full') {
        dexModApplied = dexMod;
        totalAC = baseAC + dexModApplied + armorBonus;
        text = `CA Base ${baseAC} + DEX (${dexMod >= 0 ? '+' : ''}${dexMod}) = CA ${totalAC}`;
      } else if (item.dexModifierMode === 'max2') {
        dexModApplied = Math.min(2, dexMod);
        totalAC = baseAC + dexModApplied + armorBonus;
        text = `CA Base ${baseAC} + DEX max +2. Tu DEX: ${dexMod >= 0 ? '+' : ''}${dexMod}, aplicado: ${dexModApplied >= 0 ? '+' : ''}${dexModApplied} = CA ${totalAC}`;
      } else {
        dexModApplied = 0;
        totalAC = baseAC + armorBonus;
        text = `CA Base ${baseAC}. No aplica DEX. = CA ${totalAC}`;
      }

      if (armorBonus > 0) {
         text += ` (Mágico: +${armorBonus})`;
      }
    }
  }

  return {
    baseArmorClass: baseAC,
    dexModifierActual: dexMod,
    dexModifierApplied: dexModApplied,
    shieldBonus,
    armorBonus,
    totalPreviewArmorClass: totalAC,
    readableText: text
  };
}

export function calculateArmorClass(character: Character): number {
  let dexMod = Math.floor((character.attributes.dex - 10) / 2);
  let baseAC = 10;
  
  if (!character.equipment) return baseAC + dexMod;

  const chestId = character.equipment['Chest'];
  let dexMode = 'full';

  if (chestId) {
    const chestItem = itemsDatabase[chestId] as ArmorItem;
    if (chestItem && chestItem.itemType === 'armor' && chestItem.contributesToArmorClass !== false) {
        if (chestItem.baseArmorClass !== undefined) {
             baseAC = chestItem.baseArmorClass;
             dexMode = chestItem.dexModifierMode || 'full';
        }
    }
  }

  // Apply dex limitation based on Chest 
  switch (dexMode) {
      case 'max2': dexMod = Math.min(2, dexMod); break;
      case 'none': dexMod = 0; break;
      case 'full':
      default: break;
  }

  let finalAC = baseAC + dexMod;

  // Now, add up armorBonus from all equipped items (including shield, and pieces like chest, rings if they have magical armorBonus)
  for (const slotKey in character.equipment) {
      const itemId = character.equipment[slotKey as EquipmentSlot];
      if (!itemId) continue;
      const item = itemsDatabase[itemId];
      if (!item) continue;
      
      if (item.itemType === 'armor') {
          finalAC += (item as ArmorItem).armorBonus || 0;
      } else if (item.itemType === 'shield') {
          finalAC += (item as ShieldItem).armorBonus || 0;
      }
      // If we later add generic accessory armor bonuses, we can add them here.
  }

  return finalAC;
}

export function calculateWeaponDamage(character: Character): string {
  let m = 0;
  if (['Rogue', 'Hunter'].includes(character.charClass)) {
    m = Math.floor((character.attributes.dex - 10) / 2);
  } else if (['Mage', 'Warlock', 'Priest'].includes(character.charClass)) {
    m = Math.floor((character.attributes.int - 10) / 2);
  } else {
    m = Math.floor((character.attributes.str - 10) / 2);
  }
  const modStr = m >= 0 ? `+${m}` : `${m}`;

  if (!character.equipment) return `1${modStr}`;

  const mainHandId = character.equipment['MainHand'];
  if (mainHandId) {
    const weapon = itemsDatabase[mainHandId] as WeaponItem;
    if (weapon && weapon.itemType === 'weapon') {
        return `${weapon.damageDice}${modStr}`;
    }
  }

  return `1${modStr}`;
}

export function formatCurrency(currency: Currency): string {
  const parts = [];
  if (currency.gold > 0) parts.push(`${currency.gold}g`);
  if (currency.silver > 0) parts.push(`${currency.silver}s`);
  if (currency.copper > 0 || parts.length === 0) parts.push(`${currency.copper}c`);
  return parts.join(' ');
}

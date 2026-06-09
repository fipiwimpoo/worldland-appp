import { ExplorationState } from './data/world/worldTypes';

export type ItemRarity = 'Poor' | 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary';
export type EquipmentSlot = 'Head' | 'Neck' | 'Shoulders' | 'Back' | 'Chest' | 'Wrists' | 'Hands' | 'Waist' | 'Legs' | 'Feet' | 'Ring1' | 'Ring2' | 'Trinket1' | 'Trinket2' | 'MainHand' | 'OffHand' | 'Ranged';
export type ItemType = 'weapon' | 'shield' | 'armor' | 'accessory' | 'consumable' | 'junk' | 'material' | 'ammo';

export interface BaseItem {
  id: string;
  name: string;
  iconKey: string;
  itemType: ItemType;
  rarity: ItemRarity;
  shortDescription: string;
  flavorDescription?: string;
  mechanicalDescription: string;
  sellValue: number; // in copper
  stackable: boolean;
  maxStack: number;
  sourceTags?: string[];
  requiredLevel?: number;
  classRestriction?: string[];
  proficiencyRequirement?: string;
}

export type WeaponFamily = 'dagger' | 'oneHandSword' | 'twoHandSword' | 'oneHandAxe' | 'twoHandAxe' | 'oneHandMace' | 'twoHandMace' | 'staff' | 'polearm' | 'fistWeapon' | 'bow' | 'crossbow' | 'gun' | 'thrown' | 'wand';

export interface WeaponItem extends BaseItem {
  itemType: 'weapon';
  compatibleSlots: EquipmentSlot[];
  damageDice: string; // e.g. "1d6"
  damageType: string;
  handedness: 'oneHand' | 'twoHand' | 'ranged';
  weaponCategory: 'simple' | 'martial';
  weaponRangeType?: 'bow' | 'crossbow' | 'gun' | 'thrown' | 'wand';
  ammoTypeRequired?: 'arrow' | 'bolt' | 'bullet' | 'none';
  weaponFamily: WeaponFamily;
}

export interface AmmoItem extends BaseItem {
  itemType: 'ammo';
  ammoType: 'arrow' | 'bolt' | 'bullet';
}

export interface ShieldItem extends BaseItem {
  itemType: 'shield';
  compatibleSlots: ['OffHand'];
  armorBonus: number;
  proficiencyRequirement: 'shield';
}

export interface ArmorItem extends BaseItem {
  itemType: 'armor';
  compatibleSlots: EquipmentSlot[];
  armorFamily: 'cloth' | 'leather' | 'mail' | 'plate';
  armorCategory?: 'cloth' | 'light' | 'medium' | 'heavy';
  baseArmorClass?: number;
  dexModifierMode?: 'full' | 'max2' | 'none';
  armorBonus?: number;
  contributesToArmorClass?: boolean;
  requiredArmorFamilyProficiency?: ('cloth' | 'leather' | 'mail' | 'plate')[];
}

export interface AccessoryItem extends BaseItem {
  itemType: 'accessory';
  compatibleSlots: EquipmentSlot[];
  passiveEffectDescription?: string;
}

export interface ConsumableItem extends BaseItem {
  itemType: 'consumable';
  effectDescription: string;
}

export interface MaterialItem extends BaseItem {
  itemType: 'material';
  professionTag?: string;
}

export interface JunkItem extends BaseItem {
  itemType: 'junk';
}

export type AnyItem = WeaponItem | ShieldItem | ArmorItem | AccessoryItem | ConsumableItem | MaterialItem | JunkItem | AmmoItem;

export interface InventorySlot {
  itemId: string | null;
  quantity: number;
}

export interface Currency {
  copper: number;
  silver: number;
  gold: number;
}

export interface CharacterInventory {
  slots: InventorySlot[]; // Length 16
  currency: Currency;
}

export type CharacterEquipment = Record<EquipmentSlot, string | null>;

export type Character = {
  name: string;
  faction: string;
  race: string;
  charClass: string;
  level: number;
  hp: number;
  maxHp: number;
  exp: number;
  attributes: {
    str: number;
    dex: number;
    con: number;
    int: number;
    wis: number;
    cha: number;
  };
  survival: {
    hunger: number;
    thirst: number;
    fatigue: number;
  };
  worldTime: {
    day: number;
    hour: number;
    minute: number;
    timeOfDay: 'dawn' | 'morning' | 'noon' | 'afternoon' | 'dusk' | 'night' | 'midnight';
  };
  resources?: {
    spellSlots?: Record<number, { current: number; max: number }>;
    totemistUses?: { current: number; max: number };
    maelstrom?: { current: number; max: number };
  };
  classChoices?: {
    shamanAttunement?: string;
    shamanBinding?: string;
    shamanWeaponStrikes?: string[];
    knownSpells?: string[];
  };
  inventory?: CharacterInventory;
  equipment?: CharacterEquipment;
  exploration?: ExplorationState;
};

export type ChatMessage = {
  id: string;
  role: 'user' | 'gm' | 'oracle' | 'system';
  content: string;
  timestamp: string;
};

export interface GameSave {
  saveSlotId: 1 | 2 | 3;
  saveVersion: number;
  timestamp: number;
  playtimeSeconds: number;
  character: Character;
  chatHistory: ChatMessage[];
}

export interface SaveSlotInfo {
  saveSlotId: 1 | 2 | 3;
  isEmpty: boolean;
  characterName?: string;
  race?: string;
  charClass?: string;
  level?: number;
  locationName?: string;
  timestamp?: number;
  playtimeSeconds?: number;
  isCorrupted?: boolean;
}

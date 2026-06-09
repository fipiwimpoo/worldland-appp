import { Character, ChatMessage, GameSave, SaveSlotInfo } from '../types';
import { worldLocations } from '../data/world/worldDatabase';

const SAVE_VERSION = 1;
const SAVE_PREFIX = 'wow_rpg_save_';

export function getSaveKey(slotId: 1 | 2 | 3): string {
  return `${SAVE_PREFIX}${slotId}`;
}

export function getSaveSlots(): SaveSlotInfo[] {
  const slots: SaveSlotInfo[] = [];
  for (const slotId of [1, 2, 3] as const) {
    const key = getSaveKey(slotId);
    const dataStr = localStorage.getItem(key);
    
    if (!dataStr) {
      slots.push({ saveSlotId: slotId, isEmpty: true });
      continue;
    }

    try {
      const data = JSON.parse(dataStr);
      
      // Basic validation
      if (!data || !data.character || !data.character.name) {
        slots.push({ saveSlotId: slotId, isEmpty: false, isCorrupted: true });
        continue;
      }

      const char = data.character as Character;
      const locId = char.exploration?.currentLocationId || 'valle_de_los_retos';
      const locName = worldLocations[locId]?.name || 'Ubicación Desconocida';

      slots.push({
        saveSlotId: slotId,
        isEmpty: false,
        isCorrupted: false,
        characterName: char.name,
        race: char.race,
        charClass: char.charClass,
        level: char.level,
        locationName: locName,
        timestamp: data.timestamp,
        playtimeSeconds: data.playtimeSeconds || 0,
      });
    } catch (e) {
      slots.push({ saveSlotId: slotId, isEmpty: false, isCorrupted: true });
    }
  }
  return slots;
}

export function loadSave(slotId: 1 | 2 | 3): GameSave | null {
  const key = getSaveKey(slotId);
  const dataStr = localStorage.getItem(key);
  if (!dataStr) return null;

  try {
    const data = JSON.parse(dataStr) as GameSave;
    
    if (data.saveVersion < SAVE_VERSION) {
      // Future migrations go here
      console.log(`Migrating save from version ${data.saveVersion} to ${SAVE_VERSION}`);
    }
    
    return data;
  } catch (e) {
    console.error(`Error loading save slot ${slotId}:`, e);
    return null;
  }
}

export function saveGame(slotId: 1 | 2 | 3, character: Character, chatHistory: ChatMessage[], currentPlaytime: number = 0): boolean {
  try {
    // Truncate chat history to last 150 items to prevent QuotaExceededError
    const limitedHistory = chatHistory.slice(-150);
    
    const saveObj: GameSave = {
      saveSlotId: slotId,
      saveVersion: SAVE_VERSION,
      timestamp: Date.now(),
      playtimeSeconds: currentPlaytime,
      character,
      chatHistory: limitedHistory
    };
    
    localStorage.setItem(getSaveKey(slotId), JSON.stringify(saveObj));
    return true;
  } catch (e) {
    console.error(`Error saving game slot ${slotId}:`, e);
    return false;
  }
}

export function deleteSave(slotId: 1 | 2 | 3): void {
  localStorage.removeItem(getSaveKey(slotId));
}

// Generate new save slot base
export function createNewSave(slotId: 1 | 2 | 3, character: Character, initialChat: ChatMessage[] = []): boolean {
  return saveGame(slotId, character, initialChat, 0);
}

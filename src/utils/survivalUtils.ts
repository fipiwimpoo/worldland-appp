import { Character } from '../types';
import { WorldLocation } from '../data/world/worldTypes';

export type TimeOfDay = 'dawn' | 'morning' | 'noon' | 'afternoon' | 'dusk' | 'night' | 'midnight';

export function getTimeOfDay(hour: number): TimeOfDay {
  if (hour >= 5 && hour < 7) return 'dawn';
  if (hour >= 7 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 14) return 'noon';
  if (hour >= 14 && hour < 18) return 'afternoon';
  if (hour >= 18 && hour < 20) return 'dusk';
  if (hour >= 20 && hour < 23) return 'night';
  return 'midnight'; // 23 to 4
}

export function formatTime(hour: number, minute: number): string {
  const h = hour.toString().padStart(2, '0');
  const m = minute.toString().padStart(2, '0');
  return `${h}:${m}`;
}

export interface SurvivalResult {
  character: Character;
  messages: string[];
  details: {
    hungerCost: number;
    thirstCost: number;
    fatigueCost: number;
    thirstMultiplier: number;
    fatigueMultiplier: number;
    baseSedMultiplier?: number;
    biomeSedMultiplier?: number;
    timeOfDaySedMultiplier?: number;
    finalSedMultiplier?: number;
    biome?: string;
    climate?: string;
    subzoneId?: string;
    timeOfDay?: string;
  };
}

export function applyEnvironmentalModifiers(
  baseThirstCost: number,
  baseFatigueCost: number,
  location: WorldLocation | undefined,
  timeOfDay: TimeOfDay
): { 
  thirstCost: number; 
  fatigueCost: number; 
  thirstMult: number; 
  fatigueMult: number;
  baseSedMultiplier: number;
  biomeSedMultiplier: number;
  timeOfDaySedMultiplier: number;
  finalSedMultiplier: number;
} {
  let biomeSedMult = 1.0;
  let timeOfDaySedMult = 1.0;
  let fMult = 1.0;

  if (location) {
    const isSafeArea = location.isSafeArea || location.regionTags?.includes('city');
    const isDurotar = location.zoneId === 'durotar' || location.regionTags?.includes('durotar');
    const isDesert = location.biomeTags?.includes('desert') || location.regionTags?.includes('desert');
    const isCoastal = location.biomeTags?.includes('coastal') || location.regionTags?.includes('coastal');
    const isCold = location.biomeTags?.includes('cold') || location.regionTags?.includes('cold');

    if (!isSafeArea && (isDurotar || isDesert)) {
      if (timeOfDay === 'morning' || timeOfDay === 'afternoon') {
        biomeSedMult = 1.25; 
      } else if (timeOfDay === 'noon') {
        biomeSedMult = 1.4;
        fMult = 1.15;
      }
    } else if (isCoastal || isCold) {
      biomeSedMult = 0.8;
    }
  }

  if (timeOfDay === 'night' || timeOfDay === 'midnight') {
    timeOfDaySedMult = 0.8;
  }

  let finalSedMult = biomeSedMult * timeOfDaySedMult;

  return { 
    thirstCost: Math.ceil(baseThirstCost * finalSedMult), 
    fatigueCost: Math.ceil(baseFatigueCost * fMult),
    thirstMult: finalSedMult,
    fatigueMult: fMult,
    baseSedMultiplier: 1.0,
    biomeSedMultiplier: biomeSedMult,
    timeOfDaySedMultiplier: timeOfDaySedMult,
    finalSedMultiplier: finalSedMult
  };
}

export function advanceTime(
  character: Character,
  minutesPassed: number,
  baseHungerCost: number,
  baseThirstCost: number,
  baseFatigueCost: number,
  currentLocation?: WorldLocation
): SurvivalResult {
  const char = { ...character };
  
  // Backward compatibility
  if (!char.survival) {
    char.survival = { hunger: 100, thirst: 100, fatigue: 0 };
  }
  if (!char.worldTime) {
    char.worldTime = { day: 1, hour: 8, minute: 0, timeOfDay: 'morning' };
  }

  // Time calculations
  let totalMinutes = char.worldTime.hour * 60 + char.worldTime.minute + minutesPassed;
  let addDays = Math.floor(totalMinutes / (24 * 60));
  let finalMinutes = totalMinutes % (24 * 60);

  const newHour = Math.floor(finalMinutes / 60);
  const newMin = finalMinutes % 60;
  
  char.worldTime = {
    day: char.worldTime.day + addDays,
    hour: newHour,
    minute: newMin,
    timeOfDay: getTimeOfDay(newHour),
  };

  // Environmental modifiers
  const envModifiers = applyEnvironmentalModifiers(
    baseThirstCost,
    baseFatigueCost,
    currentLocation,
    char.worldTime.timeOfDay
  );

  // Apply basic stats
  char.survival.hunger = Math.max(0, Math.min(100, char.survival.hunger - baseHungerCost));
  char.survival.thirst = Math.max(0, Math.min(100, char.survival.thirst - envModifiers.thirstCost));
  // Remember: fatigue goes UP to 100
  char.survival.fatigue = Math.max(0, Math.min(100, char.survival.fatigue + envModifiers.fatigueCost));

  // Generate warning messages
  const messages: string[] = [];
  if (char.survival.hunger < 20) {
    messages.push('Estás gravemente hambriento. Necesitas comer pronto.');
  } else if (char.survival.hunger < 40) {
    messages.push('Tu estómago ruge. Tienes hambre.');
  }

  if (char.survival.thirst < 20) {
    messages.push('La sed severa te debilita. Busca agua.');
  } else if (char.survival.thirst < 40) {
    messages.push('Tienes la garganta seca. Necesitas beber.');
  }

  if (char.survival.fatigue > 75) {
    messages.push('Estás exhausto. Cada paso es una lucha. Debes descansar.');
  } else if (char.survival.fatigue > 50) {
    messages.push('Te sientes cansado. Un descanso te vendría bien.');
  }

  return { 
    character: char, 
    messages,
    details: {
      hungerCost: baseHungerCost,
      thirstCost: envModifiers.thirstCost,
      fatigueCost: envModifiers.fatigueCost,
      thirstMultiplier: envModifiers.thirstMult,
      fatigueMultiplier: envModifiers.fatigueMult,
      baseSedMultiplier: envModifiers.baseSedMultiplier,
      biomeSedMultiplier: envModifiers.biomeSedMultiplier,
      timeOfDaySedMultiplier: envModifiers.timeOfDaySedMultiplier,
      finalSedMultiplier: envModifiers.finalSedMultiplier,
      biome: currentLocation?.biome || 'Desconocido',
      climate: currentLocation?.temperatureProfile || 'Desconocido',
      subzoneId: currentLocation?.id || 'Desconocido',
      timeOfDay: char.worldTime.timeOfDay
    }
  };
}

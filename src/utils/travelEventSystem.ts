import { WorldLocation, ExplorationState } from '../data/world/worldTypes';
import { worldLocations } from '../data/world/worldDatabase';

export type TravelEventType = 'none' | 'ambient' | 'discovery' | 'encounter' | 'diversion' | 'rare';

export interface TravelEvent {
  type: TravelEventType;
  subzoneId: string;
  description: string;
  creatureId?: string;
  poiId?: string;
  isSpecialNarrative?: boolean;
}

export interface TravelEvaluationResult {
  interrupted: boolean;
  routePath: WorldLocation[];
  finalSubzoneId: string;
  interruptionEvent?: TravelEvent;
  visitedIds: string[];
}

export function rollTravelEventsForRoute(
  routePath: WorldLocation[], 
  explorationState: ExplorationState, 
  playerLevel: number,
  forceEventCheck?: boolean | string,
  isNight?: boolean
): TravelEvaluationResult {
  let interrupted = false;
  let finalSubzoneId = routePath[routePath.length - 1].id;
  let interruptionEvent: TravelEvent | undefined = undefined;
  const visitedIds: string[] = [routePath[0].id];

  const recentRoutes = explorationState.recentTravelRoutes || [];
  
  // Determine if a special narrative event happens for this entire trip
  let specialEventChance = routePath.length >= 4 ? 0.20 : 0.15;
  
  // Degradation for repeated routes
  const routeSignature = routePath.map(r => r.id).join('-');
  const timesRepeated = recentRoutes.filter(r => routeSignature.includes(r)).length;
  if (timesRepeated > 0) {
      specialEventChance *= Math.pow(0.5, timesRepeated);
  }

  let willHaveSpecialEvent = Math.random() < specialEventChance;
  let specialEventSegmentIndex = -1;
  
  const isDebugForcedStr = typeof forceEventCheck === 'string' ? forceEventCheck : '';

  if (forceEventCheck === true || (isDebugForcedStr && isDebugForcedStr !== 'encounter')) {
      willHaveSpecialEvent = true;
  }
  
  if (willHaveSpecialEvent && routePath.length > 1) {
      specialEventSegmentIndex = Math.floor(Math.random() * (routePath.length - 1)) + 1;
  }

  for (let i = 1; i < routePath.length; i++) {
    const loc = routePath[i];
    visitedIds.push(loc.id);
    
    // Evaluate hostile encounter for this segment
    const previousLocId = routePath[i - 1].id;
    const routeSegmentsStr = `route_${previousLocId}_TO_${loc.id}`;
    const previousRepeats = recentRoutes.filter(r => r === routeSegmentsStr).length;
    const isRepeated = previousRepeats > 0;
    
    let hostileChance = 0;
    const danger = loc.dangerLevel?.toLowerCase() || '';
    const isSafe = loc.isSafeArea && !loc.hasHostileWilderness;
    if (isSafe || danger.includes('seguro')) {
        hostileChance = 0.03; // 0-5%
    } else if (danger.includes('bajo')) {
        hostileChance = 0.18; // 15-20%
    } else if (danger.includes('medio') && !danger.includes('alto')) {
        hostileChance = 0.33; // 30-35%
    } else if (danger.includes('medio-alto') || danger.includes('alto')) {
        hostileChance = 0.48; // 45-50%
    } else if (danger.includes('extremo') || loc.factionControl === 'hostile') {
        hostileChance = 0.70; // 65-75%
    } else {
        hostileChance = 0.15;
    }
    
    // Modifiers
    if (loc.regionTags && loc.regionTags.includes('main_road')) {
        hostileChance *= 0.5; // Camino principal
    } else if (loc.regionTags && loc.regionTags.includes('wilderness')) {
        hostileChance *= 1.5; // Campo a través
    }

    if (isRepeated) {
        // Cooldown de carretera despejada
        hostileChance *= 0.25; 
        // Repeated multiple times reduces it even further
        if (previousRepeats > 2) hostileChance *= 0.5;
    }
    
    if (isNight) {
        hostileChance += 0.10;
    }
    
    // Player overlevel logic
    if (loc.subzoneGameLevel) {
        const maxLvl = loc.subzoneGameLevel;
        if (playerLevel > maxLvl + 5) {
            hostileChance *= 0.3; // Mucho más alto nivel, menos chance de que ataquen
        }
    }

    let roll = Math.random();
    let triggerHostile = roll < hostileChance;
    
    if (isDebugForcedStr === 'encounter') {
        triggerHostile = true;
    }

    // Checking Special Event
    let triggerSpecial = (i === specialEventSegmentIndex);

    if (triggerHostile || triggerSpecial) {
        // Let's resolve what happens. 
        // Hostile takes precedence for interruption, but if both happen, maybe they combine. 
        // We will treat it as a hostile unless special is selected and overrides.
        
        let subzoneId = loc.id;
        let type: TravelEventType;
        let pId: string | undefined;
        let creatureId: string | undefined;
        let isSpecialNarrative = false;

        if (triggerSpecial && (!triggerHostile || Math.random() < 0.5)) {
            // Special Event Logic
            isSpecialNarrative = true;
            if (isDebugForcedStr && ['ambient', 'discovery', 'diversion', 'rare'].includes(isDebugForcedStr)) {
                type = isDebugForcedStr as TravelEventType;
            } else {
                const sr = Math.random();
                if (sr < 0.4) type = 'ambient';
                else if (sr < 0.7) type = 'discovery';
                else if (sr < 0.9) type = 'diversion';
                else type = 'rare';
            }
            
            if (type === 'discovery' && loc.poiIds && loc.poiIds.length > 0) {
               pId = loc.poiIds[Math.floor(Math.random() * loc.poiIds.length)];
            }
            if (type === 'ambient' && loc.availableCreatureIds && loc.availableCreatureIds.length > 0) {
               creatureId = loc.availableCreatureIds[Math.floor(Math.random() * loc.availableCreatureIds.length)];
            }
        } else {
            // Standard Hostile Road Encounter
            type = 'encounter';
            if (loc.availableCreatureIds && loc.availableCreatureIds.length > 0) {
               creatureId = loc.availableCreatureIds[Math.floor(Math.random() * loc.availableCreatureIds.length)];
            }
        }
        
        // Interrupt logic: ambient doesn't interrupt unless it's an encounter
        let willInterrupt = true;
        if (type === 'ambient') willInterrupt = false; // Ambient only sets flavor but doesn't halt
        // Discovery/Diversion might not interrupt forcefully if user uses command, but the system currently interrupts the travel to ask the user.
        // The prompt says "ambient no corta viaje. discovery/diversion solo corta si el jugador decide investigar. rare sí corta."
        // If discovery/diversion "solo corta si el jugador decide investigar", then the travel *is* paused to ask them! So we must interrupt to present the choice.
        
        if (willInterrupt) {
            interrupted = true;
            finalSubzoneId = loc.id;
        }

        interruptionEvent = {
            type,
            subzoneId: loc.id,
            description: isSpecialNarrative ? `Un evento o hallazgo (Tipo: ${type}) interrumpió tu viaje.` : `Un encuentro hostil bloquea tu camino.`,
            creatureId,
            poiId: pId,
            isSpecialNarrative
        };

        if (willInterrupt) {
            break;
        }
    }
  }

  return {
    interrupted,
    routePath,
    finalSubzoneId,
    interruptionEvent,
    visitedIds
  };
}


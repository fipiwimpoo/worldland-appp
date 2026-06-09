import { ExplorationState } from '../data/world/worldTypes';
import { travelToLocation } from './worldUtils';
import { Character } from '../types';
import { updateCreatureKnowledgeForPlayer } from './creatureUtils';

export interface GmStructuredAction {
  action: 'travel' | 'discover_creature' | 'discover_rare' | 'discover_elite' | 'discover_boss';
  destinationId?: string;
  creatureId?: string;
}

export function parseGmAction(responseText: string): { action: GmStructuredAction | null; cleanText: string } {
  let action: GmStructuredAction | null = null;
  let cleanText = responseText;

  const travelMatch = responseText.match(/\[ACTION:TRAVEL:([^\]]+)\]/i);
  const creatureMatch = responseText.match(/\[ACTION:DISCOVER_CREATURE:([^\]]+)\]/i);
  const rareMatch = responseText.match(/\[ACTION:DISCOVER_RARE:([^\]]+)\]/i);
  const eliteMatch = responseText.match(/\[ACTION:DISCOVER_ELITE:([^\]]+)\]/i);
  const bossMatch = responseText.match(/\[ACTION:DISCOVER_BOSS:([^\]]+)\]/i);

  if (travelMatch) {
    action = {
      action: 'travel',
      destinationId: travelMatch[1].trim()
    };
  } else if (creatureMatch) {
    action = {
      action: 'discover_creature',
      creatureId: creatureMatch[1].trim()
    };
  } else if (rareMatch) {
    action = {
      action: 'discover_rare',
      creatureId: rareMatch[1].trim()
    };
  } else if (eliteMatch) {
    action = {
      action: 'discover_elite',
      creatureId: eliteMatch[1].trim()
    };
  } else if (bossMatch) {
    action = {
      action: 'discover_boss',
      creatureId: bossMatch[1].trim()
    };
  }

  // Strip all ACTION tags to keep clean text
  cleanText = responseText.replace(/\[ACTION:[^\]]+\]/gi, '').trim();

  return { action, cleanText };
}

export function handleGmStructuredAction(
  action: GmStructuredAction,
  character: Character
): { stateChanged: boolean; updatedCharacter?: Character; error?: string } {
  if (!character.exploration) {
    return { stateChanged: false, error: 'No exploration state found' };
  }

  const currentSubzone = character.exploration.currentLocationId || 'valle_de_los_retos';

  if (action.action === 'travel') {
    const result = travelToLocation(character.exploration, action.destinationId || '');
    if (result.success && result.state) {
      return {
        stateChanged: true,
        updatedCharacter: {
          ...character,
          exploration: result.state
        }
      };
    } else {
      return { stateChanged: false, error: result.error };
    }
  }

  if (
    action.action === 'discover_creature' ||
    action.action === 'discover_rare' ||
    action.action === 'discover_elite' ||
    action.action === 'discover_boss'
  ) {
    const creatureId = action.creatureId || '';
    const result = updateCreatureKnowledgeForPlayer(character.exploration, creatureId, currentSubzone, 'seen');

    if (result.success && result.state) {
      return {
        stateChanged: true,
        updatedCharacter: {
...character,
          exploration: result.state
        }
      };
    } else {
      return { stateChanged: false, error: result.error };
    }
  }

  return { stateChanged: false };
}

export interface ParsedAction {
  type: 'ARRIVE' | 'INITIATE_TRAVEL' | 'DISCOVER_CREATURE' | 'DEFEAT_CREATURE' | 'DISCOVER_RESOURCE' | 'DISCOVER_POI';
  payload: string;
}

export function processGmActionsAndCleanText(responseText: string): { actions: ParsedAction[]; cleanText: string } {
  const actions: ParsedAction[] = [];

  // Match: [ACTION:TYPE:PAYLOAD] or [ACTION:TYPE]
  const regex = /\[ACTION:(ARRIVE|INITIATE_TRAVEL|DISCOVER_CREATURE|DEFEAT_CREATURE|DISCOVER_RESOURCE|DISCOVER_POI):?([^\]]*)\]/gi;

  let match;
  while ((match = regex.exec(responseText)) !== null) {
    const type = match[1].toUpperCase() as ParsedAction['type'];
    const payload = match[2] ? match[2].trim() : '';
    actions.push({ type, payload });
  }

  // Backward-compatible mappings
  const travelRegex = /\[ACTION:TRAVEL:([^\]]+)\]/gi;
  let tMatch;
  while ((tMatch = travelRegex.exec(responseText)) !== null) {
     actions.push({ type: 'INITIATE_TRAVEL', payload: tMatch[1].trim() });
  }

  const legacyDiscovers = [
     { regex: /\[ACTION:DISCOVER_RARE:([^\]]+)\]/gi, type: 'DISCOVER_CREATURE' as const },
     { regex: /\[ACTION:DISCOVER_ELITE:([^\]]+)\]/gi, type: 'DISCOVER_CREATURE' as const },
     { regex: /\[ACTION:DISCOVER_BOSS:([^\]]+)\]/gi, type: 'DISCOVER_CREATURE' as const }
  ];
  legacyDiscovers.forEach(dr => {
     let m;
     while ((m = dr.regex.exec(responseText)) !== null) {
        actions.push({ type: dr.type, payload: m[1].trim() });
     }
  });

  // Strip all ACTION tags to keep clean text
  const cleanText = responseText.replace(/\[ACTION:[^\]]+\]/gi, '').trim();

  return { actions, cleanText };
}


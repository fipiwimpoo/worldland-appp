import React, { useState, useEffect, useRef } from 'react';
import { Character, ChatMessage, AnyItem } from '../types';
import { calculateArmorClass, calculateWeaponDamage, formatCurrency, getInitialInventory, getInitialEquipment, equipItem, unequipItem, useConsumable, getArmorPreview } from '../utils/inventoryUtils';
import { itemsDatabase } from '../data/itemsDatabase';
import { DebugItemBrowser } from './DebugItemBrowser';
import { AtlasPanel } from './AtlasPanel';
import Markdown from 'react-markdown';
import { Shield, Book, Map as MapIcon, Backpack, MessageSquare, Swords, Heart, Droplet, Moon, Flame, Zap, Star, Activity, Utensils, Sparkles, Wind, Mountain, Eye, Move, Info, Coins, Bug, MapPin, Settings } from 'lucide-react';
import { worldLocations } from '../data/world/worldDatabase';
import { parseGmAction, handleGmStructuredAction, processGmActionsAndCleanText, ParsedAction } from '../utils/gmActionUtils';
import { getConnectedLocations, getPoisForLocation, getRouteBetween, getSegmentsForRoute, travelToLocation } from '../utils/worldUtils';
import { updateCreatureKnowledgeForPlayer, getCreaturesForSubzone, formatCreatureAuditReportMarkdown, getAliasesForVariant } from '../utils/creatureUtils';
import { creatureDatabase } from '../data/creatures/creatureDatabase';
import { getCreatureDisplayLevels } from '../utils/creatureLevelUtils';

const DEBUG_ITEM_BROWSER = true;
import { CODEX_RAZAS, CODEX_CLASES } from '../data/codexData';
import { SHAMAN_PROGRESSION, ENHANCEMENT_PROGRESSION, getTotemistMaxUses, getMaelstromMax, ATTUNEMENTS, BINDINGS, ELEMENTAL_BINDING_SPELLS } from '../data/shamanData';
import { attunementsDatabase, bindingsDatabase, weaponStrikesDatabase, generateRacialTraits, generateClassTraits, spellsDatabase } from '../data/db';
import { canEquipItemByProficiency } from '../data/classEquipmentProficiencies';
import { TooltipCard } from './TooltipCard';
import { ActionCard } from './ActionCard';
import { ResourcePips } from './ResourcePips';
import { getIconUrl } from '../data/wowIconMap';

// Helpers
const getRarityColor = (rarity: string) => {
  switch (rarity) {
    case 'Poor': return 'text-[#9d9d9d]';
    case 'Common': return 'text-white';
    case 'Uncommon': return 'text-[#1eff00]';
    case 'Rare': return 'text-[#0070dd]';
    case 'Epic': return 'text-[#a335ee]';
    case 'Legendary': return 'text-[#ff8000]';
    default: return 'text-white';
  }
};
const getRarityBorder = (rarity?: string) => {
  switch (rarity) {
    case 'Poor': return 'border-[#9d9d9d]/50';
    case 'Common': return 'border-white/20';
    case 'Uncommon': return 'border-[#1eff00]/50';
    case 'Rare': return 'border-[#0070dd]/50';
    case 'Epic': return 'border-[#a335ee]/50';
    case 'Legendary': return 'border-[#ff8000]/50';
    default: return 'border-[#2d323d]';
  }
};


import { saveGame } from '../utils/saveSystem';

import { consumeBudget, getRemainingRequests, getDailyLimit, getGeminiModel, getRawBudgetStorage, resetBudget } from '../utils/budgetManager';
import { getApiSettings, ApiSettingsModal } from './ApiSettings';

interface Props {
  character: Character;
  onReset: () => void;
  onUpdateCharacter?: (char: Character) => void;
  initialChatHistory?: ChatMessage[];
  currentSlotId?: 1 | 2 | 3 | null;
  initialPlaytime?: number;
}

export default function Dashboard({ character: initialChar, onReset, onUpdateCharacter, initialChatHistory = [], currentSlotId, initialPlaytime = 0 }: Props) {
  const [activeTab, setActiveTab] = useState<'diario' | 'hoja' | 'mochila' | 'atlas' | 'codice' | 'debugItems'>('diario');
  const [hojaTab, setHojaTab] = useState<'Personaje' | 'Chamán' | 'Weapon Strikes' | 'Libro de Hechizos'>('Personaje');
  const [codexView, setCodexView] = useState<'oracle'|'races'|'classes'>('oracle');
  const [isLearningSpell, setIsLearningSpell] = useState<false | 'cantrip' | 'spell'>(false);
  const [spellFilterLevel, setSpellFilterLevel] = useState<number | 'all'>('all');
  const [spellFilterSchool, setSpellFilterSchool] = useState<string | 'all'>('all');
  const [spellSort, setSpellSort] = useState<'level' | 'name'>('level');
  
  const [isSelectingAttunement, setIsSelectingAttunement] = useState(false);
  const [isSelectingBinding, setIsSelectingBinding] = useState(false);
  const [confirmingSelection, setConfirmingSelection] = useState<null | { type: 'attunement' | 'binding', id: string }>(null);
  
  // Item Interaction State
  const [hoveredItem, setHoveredItem] = useState<{ item: AnyItem, actionType: 'inventory' | 'equipment', slotIndex?: number, eqSlot?: import('../types').EquipmentSlot, x: number, y: number } | null>(null);
  const [selectedItem, setSelectedItem] = useState<{ item: AnyItem, actionType: 'inventory' | 'equipment', slotIndex?: number, eqSlot?: import('../types').EquipmentSlot } | null>(null);
  
  // Game State
  const [character, setLocalCharacter] = useState<Character>(initialChar);

  // Sync if needed
  useEffect(() => {
     setLocalCharacter(initialChar);
  }, [initialChar]);

  useEffect(() => {
     if (onUpdateCharacter) {
         onUpdateCharacter(character);
     }
  }, [character, onUpdateCharacter]);

  const setCharacter = setLocalCharacter;
  
  const currentLocationString = character.exploration?.currentLocationId 
    ? worldLocations[character.exploration.currentLocationId]?.name || 'Ubicación Desconocida'
    : 'Valle de los Retos (Durotar)';
  
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(initialChatHistory);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [gmActionWarnings, setGmActionWarnings] = useState<string[]>([]);
  
  const [oracleHistory, setOracleHistory] = useState<ChatMessage[]>([]);
  const [oracleInput, setOracleInput] = useState('');
  const [isOracleLoading, setIsOracleLoading] = useState(false);
  const [showApiSettings, setShowApiSettings] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const oracleEndRef = useRef<HTMLDivElement>(null);

  // Autosave System
  const [playtime, setPlaytime] = useState(initialPlaytime);
  const playtimeRef = useRef(initialPlaytime);
  const [showSaveToast, setShowSaveToast] = useState(false);
  const autsaveTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [apiBudget, setApiBudget] = useState(getRemainingRequests());

  useEffect(() => {
    const interval = setInterval(() => {
      playtimeRef.current += 1;
      setPlaytime(playtimeRef.current);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!currentSlotId) return;
    
    if (autsaveTimerRef.current) {
      clearTimeout(autsaveTimerRef.current);
    }
    
    autsaveTimerRef.current = setTimeout(() => {
      const saved = saveGame(currentSlotId, character, chatHistory, playtimeRef.current);
      if (saved) {
        setShowSaveToast(true);
        setTimeout(() => setShowSaveToast(false), 2000);
      }
    }, 2000);

    return () => {
      if (autsaveTimerRef.current) clearTimeout(autsaveTimerRef.current);
    };
  }, [character, chatHistory, currentSlotId]);

  // Spells Validation
  const isEnhancement = character.charClass === 'Shaman' && character.classChoices?.shamanBinding === 'Enhancement';
  const progressionTable = isEnhancement ? ENHANCEMENT_PROGRESSION : SHAMAN_PROGRESSION;
  const currentProgression = progressionTable[character.level as keyof typeof progressionTable] || { cantrips: 0, spells: 0, slots: {} };
  const expectedCantrips = currentProgression.cantrips || 0;
  const expectedSpells = currentProgression.spells || 0;

  const knownSpellKeys = character.classChoices?.knownSpells || [];
  const knownSpellsObjs = knownSpellKeys.map(k => spellsDatabase[k as keyof typeof spellsDatabase]).filter(Boolean);
  const actualCantrips = knownSpellsObjs.filter(s => s.level === 0).length;
  const actualSpells = knownSpellsObjs.filter(s => s.level > 0).length;

  const isElemental = character.charClass === 'Shaman' && character.classChoices?.shamanBinding === 'Elemental';
  const shamanAttunement = character.classChoices?.shamanAttunement;
  const bindingSpellsObjs = React.useMemo(() => {
     let temp: Array<typeof spellsDatabase[keyof typeof spellsDatabase]> = [];
     if (isElemental && shamanAttunement && ELEMENTAL_BINDING_SPELLS[shamanAttunement]) {
         const bindingTree = ELEMENTAL_BINDING_SPELLS[shamanAttunement];
         Object.entries(bindingTree).forEach(([lvl, spells]) => {
            if ((character.level || 1) >= Number(lvl)) {
                spells.forEach(sId => {
                    const spell = spellsDatabase[sId as keyof typeof spellsDatabase];
                    if (spell) temp.push(spell);
                });
            }
         });
     }
     return temp;
  }, [character.level, character.classChoices?.shamanBinding, character.classChoices?.shamanAttunement]);

  // Auto scroll
  useEffect(() => {
    if (activeTab === 'diario') chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, activeTab]);

  useEffect(() => {
    if (activeTab === 'codice') oracleEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [oracleHistory, activeTab]);

  useEffect(() => {
    setCharacter(prev => {
      if (prev.charClass !== 'Shaman') return prev;

      const lvl = prev.level || 1;
      const binding = prev.classChoices?.shamanBinding;
      
      const newResources = { ...(prev.resources || {}) };
      let changed = false;

      // Spell Slots Recalculation (Only Max)
      const baseProgression = SHAMAN_PROGRESSION[lvl as keyof typeof SHAMAN_PROGRESSION];
      const enhProgression = ENHANCEMENT_PROGRESSION[lvl as keyof typeof ENHANCEMENT_PROGRESSION];
      const maxSlots = (binding === 'Enhancement' && enhProgression) ? enhProgression.slots : (baseProgression?.slots || {});
      
      const currentSpellSlots = newResources.spellSlots || {};
      const nextSpellSlots: Record<number, { current: number; max: number }> = {};
      
      Object.entries(maxSlots as Record<string, number>).forEach(([slvl, max]) => {
        const slvlNum = Number(slvl);
        nextSpellSlots[slvlNum] = {
           max,
           current: currentSpellSlots[slvlNum] ? Math.min(currentSpellSlots[slvlNum].current, max) : max
        };
      });

      if (JSON.stringify(currentSpellSlots) !== JSON.stringify(nextSpellSlots)) {
        newResources.spellSlots = nextSpellSlots;
        changed = true;
      }

      // Totemist
      const maxTotemist = getTotemistMaxUses(lvl);
      if (maxTotemist > 0) {
         if (!newResources.totemistUses || newResources.totemistUses.max !== maxTotemist) {
           newResources.totemistUses = { 
             current: newResources.totemistUses ? Math.min(newResources.totemistUses.current, maxTotemist) : maxTotemist, 
             max: maxTotemist 
           };
           changed = true;
         }
      } else if (newResources.totemistUses) {
         delete newResources.totemistUses;
         changed = true;
      }

      // Maelstrom
      const maxMaelstrom = getMaelstromMax(lvl, binding);
      if (maxMaelstrom > 0) {
         if (!newResources.maelstrom || newResources.maelstrom.max !== maxMaelstrom) {
            newResources.maelstrom = {
              current: newResources.maelstrom ? Math.min(newResources.maelstrom.current, maxMaelstrom) : maxMaelstrom,
              max: maxMaelstrom
            };
            changed = true;
         }
      } else if (newResources.maelstrom) {
         delete newResources.maelstrom;
         changed = true;
      }

      if (changed) {
        return { ...prev, resources: newResources };
      }
      return prev;
    });
  }, [character.level, character.classChoices?.shamanBinding, character.charClass]);

  const shortRest = () => {
    setCharacter(prev => {
       const res = { ...(prev.resources || {}) };
       
       if (res.totemistUses) res.totemistUses.current = res.totemistUses.max;
       if (res.maelstrom) res.maelstrom.current = res.maelstrom.max;
       
       return { ...prev, resources: res };
    });
  };

  const longRest = () => {
    setCharacter(prev => {
       const res = { ...(prev.resources || {}) };
       
       if (res.totemistUses) res.totemistUses.current = res.totemistUses.max;
       if (res.maelstrom) res.maelstrom.current = res.maelstrom.max;
       if (res.spellSlots) {
         Object.keys(res.spellSlots).forEach(lvl => {
            res.spellSlots![Number(lvl)].current = res.spellSlots![Number(lvl)].max;
         });
       }
       
       return { 
         ...prev, 
         resources: res,
         hp: prev.maxHp // Full heal on long rest
       };
    });
  };

  const handleLevelChange = (delta: number) => {
    // ... existing handleLevelChange Logic to replace ...
    setCharacter(prev => {
      const newLevel = Math.max(1, (prev.level || 1) + delta);
      const conMod = Math.floor((prev.attributes.con - 10) / 2);
      const hpIncrease = Math.max(1, conMod + 5);
      const newMaxHp = Math.max(10, prev.maxHp + (delta * hpIncrease));
      return {
        ...prev,
        level: newLevel,
        maxHp: newMaxHp,
        hp: newMaxHp
      };
    });
  };

  const learnSpell = (spellId: string) => {
     setCharacter(prev => {
        const currentSpells = prev.classChoices?.knownSpells || [];
        if (currentSpells.includes(spellId)) return prev;
        return {
           ...prev,
           classChoices: {
              ...prev.classChoices,
              knownSpells: [...currentSpells, spellId]
           }
        };
     });
     setIsLearningSpell(false);
  };

  const forgetSpell = (spellId: string) => {
     setCharacter(prev => {
        const currentSpells = prev.classChoices?.knownSpells || [];
        return {
           ...prev,
           classChoices: {
              ...prev.classChoices,
              knownSpells: currentSpells.filter(id => id !== spellId)
           }
        };
     });
  };

  const triggerGmTurn = async (userMessageText: string, latestCharState: Character) => {
    setIsLoading(true);

    if (getRemainingRequests() <= 0) {
      const sysMsg: ChatMessage = { id: Date.now().toString(), role: 'gm', content: `**[SISTEMA]**\nNo te quedan llamadas al Oráculo/GM por hoy (0/${getDailyLimit()}).\n\nPor favor, continúa explorando mediante acciones locales o espera al reinicio diario.`, timestamp: new Date().toISOString() };
      setChatHistory(prev => [...prev, sysMsg]);
      setInputText(userMessageText);
      setIsLoading(false);
      return;
    }

    try {
      let worldContext: any = undefined;
      if (latestCharState.exploration) {
        const clocId = latestCharState.exploration.currentLocationId;
        const currentLoc = worldLocations[clocId];
        if (currentLoc) {
          const connected = getConnectedLocations(clocId).map(loc => {
            const route = getRouteBetween(clocId, loc.id);
            let routeInfo = undefined;
            if (route) {
               const isReversed = route.toLocationId === clocId;
               const segments = getSegmentsForRoute(route.id, isReversed).map(s => ({ 
                 name: s.name, 
                 desc: s.shortDescription,
                 biome: s.biomeTags,
                 risk: s.riskLevel
               }));
               routeInfo = {
                  distance: route.distanceCategory,
                  risk: route.riskLevel,
                  notes: route.travelNotes,
                  segments: segments
               };
            }
            return {
              id: loc.id,
              name: loc.name,
              shortDescription: loc.shortDescription,
              routeInfo
            };
          });
          const discoveredPois = getPoisForLocation(clocId)
            .filter(poi => latestCharState.exploration!.discoveredPoiIds.includes(poi.id))
            .map(poi => `${poi.name} (${poi.shortDescription})`);

          // Get possible creatures list for current subzone with EXACT ids, names, ranks, and aliases
          const subzoneCreatures = getCreaturesForSubzone(clocId);

          const mappedCreaturesList = (currentLoc.availableCreatureIds || []).map(id => creatureDatabase[id]).filter(Boolean).map(v => ({
             id: v.id,
             name: v.name,
             aliases: getAliasesForVariant(v),
             rank: v.rank
          }));

          worldContext = {
            currentLocationId: currentLoc.id,
            currentLocationName: currentLoc.name,
            currentLocationDescription: currentLoc.description,
            connectedLocations: connected,
            discoveredPois,
            currentLocationCreatureVariants: mappedCreaturesList,
            availableServices: currentLoc.availableServices || [],
            forbiddenServices: currentLoc.forbiddenServices || [],
            hostileZone: currentLoc.factionControl === 'hostile'
          };
        }
      }

      // Fetch from API
      // Use latest chatHistory state when fetch starts
      const currentHistory = chatHistory;

      const relevantHistory = currentHistory
        .filter(m => !m.content.includes('**[SYSTEM ERROR]**') && !m.content.includes('**[SISTEMA]**') && !m.content.startsWith('/debug'))
        .slice(-6);

      const apiSettings = getApiSettings();

      const res = await fetch('/api/gm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessageText,
          character: {
            name: latestCharState.name,
            charClass: latestCharState.charClass,
            level: latestCharState.level,
            race: latestCharState.race,
            exploration: latestCharState.exploration,
            survival: latestCharState.survival,
            worldTime: latestCharState.worldTime
          },
          history: relevantHistory,
          location: latestCharState.exploration?.currentLocationId 
            ? worldLocations[latestCharState.exploration.currentLocationId]?.name || 'Ubicación Desconocida'
            : 'Valle de los Retos (Durotar)',
          worldContext,
          personalKey: apiSettings.usePersonalKey ? apiSettings.apiKey : undefined,
          personalModel: apiSettings.usePersonalKey ? apiSettings.model : undefined
        })
      });

      const data = await res.json();
      
      if (!res.ok) {
         if (res.status === 429 || (data.error && String(data.error).includes('RESOURCE_EXHAUSTED')) || (data.error && String(data.error).includes('429'))) {
           throw new Error('429_EXHAUSTED');
         }
         throw new Error(data.error || 'Server error occurred');
      }

      consumeBudget();
      setApiBudget(getRemainingRequests());

      let responseText = data.text || '';

      // Process multiple actions and clean response
      const { actions, cleanText } = processGmActionsAndCleanText(responseText);
      responseText = cleanText;

      let currentCharacter = latestCharState;
      let stateChangedGlobal = false;
      const warnings: string[] = [];
      
      let scheduledTravelDestination: string | null = null;

      for (const act of actions) {
         if (act.type === 'INITIATE_TRAVEL') {
             const destSubzoneId = act.payload;
             const currentSubzoneId = currentCharacter.exploration?.currentLocationId || '';
             if (destSubzoneId !== currentSubzoneId && worldLocations[destSubzoneId]) {
                 scheduledTravelDestination = destSubzoneId;
             }
         }
         else if (act.type === 'ARRIVE') {
            const destSubzoneId = act.payload;
            const currentSubzoneId = currentCharacter.exploration?.currentLocationId || 'valle_de_los_retos';
            
            if (destSubzoneId === currentSubzoneId) {
               // Ya está ahí (posiblemente seteado pre-GM por Interrupt System)
               continue;
            }

            const locExists = !!worldLocations[destSubzoneId];
            if (locExists) {
               const result = travelToLocation(currentCharacter.exploration!, destSubzoneId);
               if (result.success && result.state) {
                  currentCharacter = {
                     ...currentCharacter,
                     exploration: result.state
                  };
                  stateChangedGlobal = true;
               } else {
                  warnings.push(`Viaje rechazado: El motor de rutas denegó el tránsito desde '${currentSubzoneId}' a '${destSubzoneId}'. (${result.error || 'Sin ruta'})`);
               }
            } else {
               warnings.push(`Viaje inválido: La subzona '${destSubzoneId}' no existe en la base de datos.`);
            }
         } else if (act.type === 'DISCOVER_CREATURE') {
            const cvId = act.payload;
            const currentSubzoneId = currentCharacter.exploration?.currentLocationId || 'valle_de_los_retos';
            
            const result = updateCreatureKnowledgeForPlayer(currentCharacter.exploration!, cvId, currentSubzoneId, 'seen');
            if (result.success && result.state) {
               currentCharacter = {
                  ...currentCharacter,
                  exploration: result.state
               };
               stateChangedGlobal = true;
            } else {
               warnings.push(`Descubrimiento fallido para '${cvId}': ${result.error || 'error desconosido'}`);
            }
         } else if (act.type === 'DEFEAT_CREATURE') {
            const cvId = act.payload;
            const currentSubzoneId = currentCharacter.exploration?.currentLocationId || 'valle_de_los_retos';
            
            const result = updateCreatureKnowledgeForPlayer(currentCharacter.exploration!, cvId, currentSubzoneId, 'defeated');
            if (result.success && result.state) {
               currentCharacter = {
                  ...currentCharacter,
                  exploration: result.state
               };
               stateChangedGlobal = true;
               // Save for debug
               (window as any).__LAST_DEFEATED_CREATURE = cvId;
            } else {
               warnings.push(`Combate fallido para '${cvId}': ${result.error || 'error desconosido'}`);
            }
         } else if (act.type === 'DISCOVER_POI') {
            const poiId = act.payload;
            if (!currentCharacter.exploration!.discoveredPoiIds.includes(poiId)) {
               currentCharacter = {
                  ...currentCharacter,
                  exploration: {
                     ...currentCharacter.exploration!,
                     discoveredPoiIds: [...currentCharacter.exploration!.discoveredPoiIds, poiId]
                  }
               };
               stateChangedGlobal = true;
            }
         }
      }

      if (stateChangedGlobal) {
         setCharacter(currentCharacter);
      }

      if (warnings.length > 0) {
         console.warn("GM Action Warnings:", warnings);
         setGmActionWarnings(prev => [...prev, ...warnings].slice(-10));
      }

      const gmMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'gm', content: responseText.trim(), timestamp: new Date().toISOString() };
      setChatHistory(prev => [...prev, gmMsg]);

      // Trigger subsequent systemic travel if the GM initiated it
      if (scheduledTravelDestination) {
          setTimeout(() => {
              handleInitiateTravel(currentCharacter.exploration!.currentLocationId, scheduledTravelDestination!, true);
          }, 100);
      }

    } catch (err: any) {
      console.error(err);
      if (err.message === '429_EXHAUSTED' || (err.message && String(err.message).includes('429'))) {
         const gmMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'gm', content: `**[SYSTEM ERROR]**\nCuota de la API agotada. Se ha alcanzado el límite gratuito diario.\n\nNo se ha perdido tu turno. Intenta de nuevo más tarde o mediante acciones locales. *Se ha forzado el guardado de partida.*`, timestamp: new Date().toISOString() };
         setChatHistory(prev => [...prev, gmMsg]);
         setInputText(userMessageText); // Restore input
         
         if (currentSlotId) {
           saveGame(currentSlotId, character, [...chatHistory, gmMsg], playtimeRef.current);
           setShowSaveToast(true);
           setTimeout(() => setShowSaveToast(false), 2000);
         }
      } else {
         setChatHistory(prev => [...prev, { id: 'err', role: 'gm', content: `**[SYSTEM ERROR]**\nHa ocurrido un error de conexión con el motor o se ha superado la cuota de la API.\n\n\`${err.message || err.toString()}\``, timestamp: new Date().toISOString() }]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleInitiateTravel = async (fromId: string, toId: string, skipUserMessage = false) => {
     const fromLoc = worldLocations[fromId];
     const toLoc = worldLocations[toId];
     if (!fromLoc || !toLoc) return;

     const { findRoute, getTravelTimeBetweenAdjacent } = await import('../utils/worldUtils');
     const { rollTravelEventsForRoute } = await import('../utils/travelEventSystem');

     const path = findRoute(fromId, toId);
     if (path.length === 0) return;

     const isNight = character.worldTime ? (character.worldTime.hour >= 20 || character.worldTime.hour < 5) : false;

     const charState = character.exploration!;
     const isDebugForced = (window as any).__DEBUG_FORCE_TRAVEL_EVENT || false;
     const travelResult = rollTravelEventsForRoute(path, charState, character.level, isDebugForced, isNight);
     
     // Store the last resolution for debug purposes
     (window as any).__DEBUG_LAST_TRAVEL_RESULT = travelResult;

     const newExploration = { ...charState };
     newExploration.currentLocationId = travelResult.finalSubzoneId;
     newExploration.visitedLocationIds = Array.from(new Set([...newExploration.visitedLocationIds, ...travelResult.visitedIds]));

     // Add to recent routes
     const usedRoutes: string[] = [];
     const truncatedPath = [];
     for(let i=0; i<path.length; i++) {
         truncatedPath.push(path[i]);
         if (i > 0) {
             usedRoutes.push(`route_${path[i-1].id}_TO_${path[i].id}`);
         }
         if (path[i].id === travelResult.finalSubzoneId) break;
     }

     const oldRecentRoutes = newExploration.recentTravelRoutes || [];
     newExploration.recentTravelRoutes = [...oldRecentRoutes, ...usedRoutes].slice(-10); // Keep last 10 routes max

     // Compute travel time & survival consumption
     let totalTravelMinutes = 0;
     const currentFatigue = character.survival?.fatigue ?? 0;
     const travelTimeMultiplier = currentFatigue >= 80 ? 1.25 : 1.0;

     for (let i = 0; i < truncatedPath.length - 1; i++) {
        const segTime = getTravelTimeBetweenAdjacent(truncatedPath[i].id, truncatedPath[i+1].id);
        totalTravelMinutes += Math.ceil(segTime * travelTimeMultiplier);
     }

     // Apply advanceTime
     const { advanceTime } = await import('../utils/survivalUtils');
     const hourlyHunger = 3;
     const hourlyThirst = 5;
     const hourlyFatigue = 6;

     const hCost = Math.ceil((hourlyHunger / 60) * totalTravelMinutes);
     const tCost = Math.ceil((hourlyThirst / 60) * totalTravelMinutes);
     const fCost = Math.ceil((hourlyFatigue / 60) * totalTravelMinutes);

     let tempCharacter = { ...character, exploration: newExploration };
     const survivalResult = advanceTime(tempCharacter, totalTravelMinutes, hCost, tCost, fCost, worldLocations[travelResult.finalSubzoneId]);
     
     // Build System Report
     let systemReport = '';
     if (travelResult.interrupted) {
         systemReport += `**Viaje Interrumpido.**\n\n`;
     } else {
         systemReport += `**Viaje Completado.**\n\n`;
     }
     
     const st = survivalResult.character.survival!;
     const wt = survivalResult.character.worldTime;
     const hrElapsed = Math.floor(totalTravelMinutes / 60);
     const mElapsed = totalTravelMinutes % 60;
     
     systemReport += `- **Tiempo transcurrido:** ${hrElapsed > 0 ? hrElapsed+'h ' : ''}${mElapsed}m\n`;
     systemReport += `- **Hora actual:** Día ${wt.day} • ${wt.hour.toString().padStart(2, '0')}:${wt.minute.toString().padStart(2, '0')}\n`;
     systemReport += `- **Supervivencia:** Hambre: ${st.hunger}/100 | Sed: ${st.thirst}/100 | Fatiga: ${st.fatigue}/100\n`;
     if (currentFatigue >= 80) systemReport += `*(Fatiga alta: viajes 25% más lentos)*\n`;

     let travelPrompt = '';

     if (travelResult.interrupted && travelResult.interruptionEvent) {
         newExploration.pendingDestinationId = toId;
         const evt = travelResult.interruptionEvent;
         const interruptLoc = worldLocations[travelResult.finalSubzoneId];
         let segmentsStr = truncatedPath.map(loc => `${loc.name} (${loc.dangerLevel || 'Normal'})`).join(' -> ');
         
         travelPrompt += `**[SISTEMA DE VIAJE - VIAJE INTERRUMPIDO]**\n`;
         travelPrompt += `El jugador intentó viajar desde **${fromLoc.name}** hacia **${toLoc.name}**.\n`;
         travelPrompt += `Sin embargo, el viaje ha sido **INTERRUMPIDO** en **${interruptLoc.name}**.\n`;
         travelPrompt += `Ruta recorrida hasta la interrupción: ${segmentsStr}.\n\n`;
         travelPrompt += `**[EVENTO]** En ${interruptLoc.name} ocurrió un evento de tipo: ${evt.type}.\n\n`;
         travelPrompt += `**[REGLAS NARRATIVAS ESTRICTAS - CRÍTICO]**\n`;
         travelPrompt += `- Narra el trayecto ÚNICAMENTE hasta llegar a ${interruptLoc.name}.\n`;
         travelPrompt += `- Describe el evento de interrupción como una oportunidad o peligro.\n`;
         travelPrompt += `- **ESTÁ ABSOLUTAMENTE PROHIBIDO** narrar que el jugador llega a ${toLoc.name} o mencionar cualquier subzona posterior al punto de interrupción.\n`;
         travelPrompt += `- El GM NO debe afirmar que el viaje ha finalizado con éxito.\n`;
         travelPrompt += `- **EXCEPCIÓN A LAS REGLAS BASE**: Concluye tu narración emitiendo OBLIGATORIAMENTE la etiqueta [ACTION:ARRIVE:${travelResult.finalSubzoneId}]. Usa ARRIVE en este caso para confirmar la interrupción.\n`;
         
         // Save debug info
         (window as any).__LAST_TRAVEL_RESOLUTION = {
             routePath: path.map(p => p.id),
             interruptionPoint: interruptLoc.id,
             destination: toLoc.id,
             currentLocation: fromLoc.id,
             pendingDestination: toLoc.id,
             gmNarrativeTarget: interruptLoc.id
         };
     } else {
         newExploration.pendingDestinationId = undefined;
         let segmentsStr = path.map(loc => `${loc.name} (${loc.dangerLevel || 'Normal'})`).join(' -> ');
         
         travelPrompt += `**[SISTEMA DE VIAJE - VIAJE COMPLETO]**\n`;
         travelPrompt += `El jugador viaja fluidamente desde **${fromLoc.name}** hacia **${toLoc.name}**.\n`;
         travelPrompt += `Ruta recorrida completa: ${segmentsStr}.\n\n`;
         travelPrompt += `**[REGLAS NARRATIVAS]**\n`;
         travelPrompt += `- Narra de forma inmersiva y fluida el paso a través de las subzonas atravesadas.\n`;
         travelPrompt += `- Confirma la llegada exitosa a ${toLoc.name}.\n`;
         travelPrompt += `- **EXCEPCIÓN A LAS REGLAS BASE**: Concluye tu narración emitiendo OBLIGATORIAMENTE la etiqueta [ACTION:ARRIVE:${toId}]. Usa ARRIVE en este caso para confirmar la llegada del motor de juego.\n`;

         // Save debug info
         (window as any).__LAST_TRAVEL_RESOLUTION = {
             routePath: path.map(p => p.id),
             interruptionPoint: 'none',
             destination: toLoc.id,
             currentLocation: fromLoc.id,
             pendingDestination: 'none',
             gmNarrativeTarget: toLoc.id
         };
     }

     setActiveTab('diario');

     const systemMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'system', content: systemReport, timestamp: new Date().toISOString() };

     if (!skipUserMessage) {
        const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: `Inicio viaje hacia ${toLoc.name}...`, timestamp: new Date().toISOString() };
        setChatHistory(prev => [...prev, userMsg, systemMsg]);
     } else {
        setChatHistory(prev => [...prev, systemMsg]);
     }

     // Update character from advanceTime result
     const updatedCharacter = survivalResult.character;
     setCharacter(updatedCharacter);

     await triggerGmTurn(travelPrompt, updatedCharacter);
  };

  const sendAction = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputText.trim();
    if (!text) return;

    if (text === '/debug-api-budget' || text === '/debug-gm-call-audit') {
       const settings = getApiSettings();
       const modeStr = settings.usePersonalKey ? 'Personal (Local)' : 'Global del Proyecto';
       const reportMd = `**Debug API Budget & Audit:**\n\n- Modo Activo: ${modeStr}\n- Modelo Activo: ${getGeminiModel()}\n- Límite diario configurado: ${getDailyLimit()}\n- Llamadas restantes: ${getRemainingRequests()}\n- Consumidas hoy: ${getDailyLimit() - getRemainingRequests()}`;
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: reportMd, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text === '/debug-budget-storage') {
       const raw = getRawBudgetStorage();
       const reportMd = `**Debug Raw Budget Storage:**\n\n\`\`\`json\n${raw || 'No data found'}\n\`\`\``;
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: reportMd, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text === '/debug-save-slots') {
       const slotsStr = [1,2,3].map(id => {
         const d = localStorage.getItem(`wow_rpg_save_${id}`);
         return `Slot ${id}: ${d ? 'EXISTS (' + d.length + ' bytes)' : 'EMPTY'}`;
       }).join('\n');
       const reportMd = `**Debug Save Slots (localStorage):**\n\`\`\`\n${slotsStr}\n\`\`\``;
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: reportMd, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text === '/debug-reset-budget') {
       const newBudget = resetBudget();
       setApiBudget(getRemainingRequests());
       const reportMd = `**Debug Reset Budget:**\n\nPresupuesto reseteado forzosamente.\n- Limite actual: ${newBudget.requestLimitToday}\n- Consumos: ${newBudget.requestCountToday}`;
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: reportMd, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text === '/debug-travel-rates') {
       const reportMd = `**Debug Travel Rates Ajustados:**\n- Seguros: 0-5%\n- Bajos: 15-20%\n- Medios: 30-35%\n- Medio-Altos: 45-50%\n- Extremo/Hostil: 65-75%\n\nEventos Especiales Narrativos:\n- Base: 15%\n- Viajes largos (4+ tramos): 20%`;
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: reportMd, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text.startsWith('/debug-force-mob ')) {
       const mobId = text.split(' ')[1];
       (window as any).__DEBUG_FORCE_TRAVEL_EVENT = 'encounter';
       // We can't easily force the specific mobId in rollTravelEventsForRoute without modifying it further, 
       // but we trigger an encounter.
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: `Próximo evento de viaje forzado a ENCOUNTER.`, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text.startsWith('/debug-force-event ')) {
       const type = text.split(' ')[1]; // ambient, discovery, diversion, rare
       (window as any).__DEBUG_FORCE_TRAVEL_EVENT = type;
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: `Próximo evento de viaje forzado a tipo: ${type}.`, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text === '/debug-clear-roads') {
       const newChar = { ...character };
       newChar.exploration = { ...newChar.exploration!, recentTravelRoutes: [] };
       setCharacter(newChar);
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: `Caminos limpiados. Exploración de viaje reseteada.`, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text === '/debug-last-travel-resolution') {
        const lastResult = (window as any).__DEBUG_LAST_TRAVEL_RESULT;
        const msg = lastResult ? JSON.stringify(lastResult, null, 2) : "No hay viajes recientes.";
        setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: `**Last Travel Resolution:**\n\`\`\`json\n${msg}\n\`\`\``, timestamp: new Date().toISOString() }]);
        setInputText('');
        return;
    }

    if (text === '/debug-survival') {
        const s = character.survival || { hunger: 100, thirst: 100, fatigue: 0 };
        const msg = `**Debug Survival:**\nHambre: ${s.hunger}/100\nSed: ${s.thirst}/100\nFatiga: ${s.fatigue}/100`;
        setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: msg, timestamp: new Date().toISOString() }]);
        setInputText('');
        return;
    }

    if (text === '/debug-time') {
        const t = character.worldTime || { day: 1, hour: 8, minute: 0, timeOfDay: 'morning' };
        const msg = `**Debug Time:**\nDía: ${t.day}\nHora: ${t.hour.toString().padStart(2, '0')}:${t.minute.toString().padStart(2, '0')}\nMomento: ${t.timeOfDay}`;
        setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: msg, timestamp: new Date().toISOString() }]);
        setInputText('');
        return;
    }

    if (text.startsWith('/debug-advance-time ')) {
        const parts = text.split(' ');
        const mins = parseInt(parts[1]) || 0;
        const activityLevel = parts[2] || 'light';

        if (mins > 0) {
            let hourlyHunger = 3;
            let hourlyThirst = 6;
            let hourlyFatigue = 5;
            
            if (activityLevel === 'rest') {
                hourlyHunger = 2;
                hourlyThirst = 4;
                hourlyFatigue = -15; // recovers fatigue
            } else if (activityLevel === 'moderate') {
                hourlyHunger = 6;
                hourlyThirst = 12;
                hourlyFatigue = 12;
            } else if (activityLevel === 'heavy') {
                hourlyHunger = 10;
                hourlyThirst = 20;
                hourlyFatigue = 25;
            }

            const hCost = Math.ceil((hourlyHunger / 60) * mins);
            const tCost = Math.ceil((hourlyThirst / 60) * mins);
            const fCost = Math.ceil((hourlyFatigue / 60) * mins);

            const prevSurvival = { ...(character.survival || { hunger: 100, thirst: 100, fatigue: 0 }) };

            const { advanceTime } = await import('../utils/survivalUtils');
            const result = advanceTime(character, mins, hCost, tCost, fCost, worldLocations[character.exploration!.currentLocationId]);
            
            setCharacter(result.character);
            
            const newSurvival = result.character.survival!;
            const d = result.details;

            let response = `**Debug Advance Time**\n`;
            response += `- **Minutos avanzados:** ${mins} min\n`;
            response += `- **Activity Level:** ${activityLevel}\n\n`;
            
            response += `**Telemetry Ambiental:**\n`;
            response += `- currentSubzoneId: ${d.subzoneId}\n`;
            response += `- biome: ${d.biome}\n`;
            response += `- climate: ${d.climate}\n`;
            response += `- timeOfDay: ${d.timeOfDay}\n`;
            response += `- baseSedMultiplier: ${d.baseSedMultiplier?.toFixed(2)}\n`;
            response += `- biomeSedMultiplier: ${d.biomeSedMultiplier?.toFixed(2)}\n`;
            response += `- timeOfDaySedMultiplier: ${d.timeOfDaySedMultiplier?.toFixed(2)}\n`;
            response += `- finalSedMultiplier: ${d.finalSedMultiplier?.toFixed(2)}\n\n`;

            response += `**Cambios Exactos:**\n`;
            response += `- Hambre: ${prevSurvival.hunger.toFixed(0)} -> ${newSurvival.hunger.toFixed(0)} (${d.hungerCost > 0 ? '-' : '+'}${Math.abs(d.hungerCost)})\n`;
            response += `- Sed: ${prevSurvival.thirst.toFixed(0)} -> ${newSurvival.thirst.toFixed(0)} (${d.thirstCost > 0 ? '-' : '+'}${Math.abs(d.thirstCost)})\n`;
            response += `- Fatiga: ${prevSurvival.fatigue.toFixed(0)} -> ${newSurvival.fatigue.toFixed(0)} (${d.fatigueCost > 0 ? '+' : ''}${d.fatigueCost})\n`;

            if (result.messages.length > 0) response += `\n**Advertencias:**\n${result.messages.map(m => '- ' + m).join('\n')}`;
            setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'system', content: response, timestamp: new Date().toISOString() }]);
        }
        setInputText('');
        return;
    }

    if (text.startsWith('/debug-set-survival ')) {
        const parts = text.split(' ');
        const h = parseInt(parts[1]);
        const t = parseInt(parts[2]);
        const f = parseInt(parts[3]);
        if (!isNaN(h) && !isNaN(t) && !isNaN(f)) {
            setCharacter({ ...character, survival: { hunger: h, thirst: t, fatigue: f }});
            setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: `Supervivencia forzada a:\nH: ${h}, S: ${t}, F: ${f}`, timestamp: new Date().toISOString() }]);
        }
        setInputText('');
        return;
    }
    const lowerText = text.toLowerCase();

    if (/^(retomo mi viaje|continúo viaje|sigo hacia mi destino|retomar viaje)$/i.test(lowerText) || text.startsWith('/resume-travel')) {
       const pDest = character.exploration?.pendingDestinationId;
       if (pDest && worldLocations[pDest]) {
           setInputText('');
           await handleInitiateTravel(character.exploration!.currentLocationId, pDest);
           return;
       } else {
           setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: 'No tienes ningún viaje pendiente.', timestamp: new Date().toISOString() }]);
           setInputText('');
           return;
       }
    }

    const restRegex = /\b(duermo|descans[oa]|paso la noche|me acuesto|dormir)\b/i;
    const isRestIntent = restRegex.test(lowerText) && !/\b(no duermo|no descans[oa]|no me acuesto|no voy a dormir)\b/i.test(lowerText);
    
    if (isRestIntent) {
        const loc = worldLocations[character.exploration?.currentLocationId || ''];
        const isInn = loc?.isSafeArea || loc?.regionTags?.includes('city') || loc?.availableServices?.includes('inn');
        const locationType = isInn ? 'inn' : 'camp';

        let durationMode = 'until_morning';
        let requestedHours: number | null = null;
        
        const hoursMatch = lowerText.match(/(\d+)\s*horas?/i);
        if (hoursMatch) {
            durationMode = 'hours';
            requestedHours = parseInt(hoursMatch[1], 10);
        } else if (/\b(un rato|un momento|poco|unos minutos)\b/i.test(lowerText)) {
            durationMode = 'hours';
            requestedHours = 1;
        }

        const oldWt = { ...character.worldTime };
        const oldTimeStr = `Día ${oldWt.day} • ${oldWt.hour.toString().padStart(2, '0')}:${oldWt.minute.toString().padStart(2, '0')}`;
        const { advanceTime, getTimeOfDay } = await import('../utils/survivalUtils');
        const oldTimeOfDay = getTimeOfDay(oldWt.hour);

        let minutesAdvanced = 0;
        if (durationMode === 'until_morning') {
            const targetHour = 7;
            if (oldWt.hour < targetHour) {
                minutesAdvanced = (targetHour * 60) - (oldWt.hour * 60 + oldWt.minute);
            } else {
                minutesAdvanced = ((24 - oldWt.hour) * 60 - oldWt.minute) + (targetHour * 60);
            }
            if (minutesAdvanced < 120 && oldWt.hour >= 4 && oldWt.hour < 12) {
                minutesAdvanced += 24 * 60; // push to next morning
            }
        } else {
            minutesAdvanced = (requestedHours || 8) * 60;
        }

        const hHourly = isInn ? 1.0 : 1.5; 
        const tHourly = isInn ? 1.5 : 2.0; 
        const hoursSlept = minutesAdvanced / 60;
        
        let tempChar = { ...character };
        if (!tempChar.survival) tempChar.survival = { hunger: 100, thirst: 100, fatigue: 100 };
        
        const fatigueReductionPerHour = isInn ? 12 : 8;
        tempChar.survival.fatigue = Math.max(0, tempChar.survival.fatigue - (hoursSlept * fatigueReductionPerHour));
        
        if (isInn && hoursSlept >= 6) {
           tempChar.survival.fatigue = 0;
        }

        const hCost = Math.ceil(hHourly * hoursSlept);
        const tCost = Math.ceil(tHourly * hoursSlept);

        const res = advanceTime(tempChar, minutesAdvanced, hCost, tCost, 0, loc);

        const newWt = res.character.worldTime!;
        const newTimeStr = `Día ${newWt.day} • ${newWt.hour.toString().padStart(2, '0')}:${newWt.minute.toString().padStart(2, '0')}`;
        const newTimeOfDay = getTimeOfDay(newWt.hour);

        const debugOutput = `**[REST INTERCEPTED]**\n- locationType: ${locationType}\n- durationMode: ${durationMode}\n- minutesAdvanced: ${minutesAdvanced}\n- oldTime: ${oldTimeStr}\n- newTime: ${newTimeStr}\n- oldTimeOfDay: ${oldTimeOfDay}\n- newTimeOfDay: ${newTimeOfDay}`;

        const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: text, timestamp: new Date().toISOString() };
        const sysMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'system', content: debugOutput, timestamp: new Date().toISOString() };
        
        setChatHistory(prev => [...prev, userMsg, sysMsg]);
        setInputText('');
        
        const updatedCharacter = res.character;
        setCharacter(updatedCharacter);

        const restPrompt = `[SISTEMA - INTERCEPCIÓN DE DESCANSO]
El jugador ejecutó una acción de descanso: "${text}"

ACCIÓN ESTRUCTURADA CAPTURADA LOCALMENTE: ACTION:REST_${locationType.toUpperCase()}
El motor ha avanzado el tiempo ${minutesAdvanced} minutos.
Tiempo resultante: ${newTimeStr} (${newTimeOfDay}).
Estadísticas actuales: Hambre ${updatedCharacter.survival!.hunger}/100, Sed ${updatedCharacter.survival!.thirst}/100, Fatiga ${updatedCharacter.survival!.fatigue}/100.

**INSTRUCCIONES PARA EL GM:**
- El descanso fue resuelto matemáticamente por el motor (SISTEMA). NUNCA debes alterar manualmente las variables de tiempo ni supervivencia.
- Narra de forma inmersiva cómo el personaje se relaja, duerme, y luego despierta o retoma su actividad en la ${locationType === 'inn' ? 'posada/área segura' : 'intemperie/campamento'}.
- Incorpora a tu narración la hora del día actual que reporta el motor (${newTimeOfDay}).`;

        await triggerGmTurn(restPrompt, updatedCharacter);
        return;
    }

    if (/^(cancelo el viaje|me quedo aquí|abandono el viaje|cancelar viaje)$/i.test(lowerText) || text.startsWith('/cancel-travel')) {
       const pDest = character.exploration?.pendingDestinationId;
       if (pDest) {
           const newChar = { ...character };
           newChar.exploration = { ...newChar.exploration!, pendingDestinationId: undefined };
           setCharacter(newChar);
           const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: `Cancelo mi viaje a ${worldLocations[pDest].name}. Me quedo aquí.`, timestamp: new Date().toISOString() };
           setChatHistory(prev => [...prev, userMsg]);
           setInputText('');
           const travelPromptOverride = `[SISTEMA DE VIAJE] El jugador ha cancelado su intención de viaje hacia ${worldLocations[pDest].name}. Entiende que ahora permanecerá en su ubicación actual. Narra su decisión.`; 
           await triggerGmTurn(travelPromptOverride, newChar);
           return;
       }
    }

    if (text === '/debug-reset-shaman-choices') {
       setCharacter(prev => {
          const newChoices = { ...prev.classChoices };
          delete newChoices.shamanAttunement;
          delete newChoices.shamanBinding;
          return { ...prev, classChoices: newChoices };
       });
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: 'Debug: Shaman choices have been reset.', timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text === '/debug-creature-integrity') {
       const reportMd = formatCreatureAuditReportMarkdown();
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: reportMd, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text === '/debug-subzone-services') {
       const currentLocId = character.exploration?.currentLocationId || 'valle_de_los_retos';
       const loc = worldLocations[currentLocId];
       const report = `**Subzone Services Debug:**\n\n- Subzone: ${loc?.name} (${currentLocId})\n- Services: ${loc?.availableServices?.join(', ') || '*None*'}\n- Forbidden: ${loc?.forbiddenServices?.join(', ') || '*None*'}`;
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: report, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text.startsWith('/debug-subzone-creatures')) {
       const parts = text.split(' ');
       const arg = parts.slice(1).join(' ').trim().toLowerCase();
       
       if (arg) {
         // Filter worldLocations by zoneId or name match
         const matchingLocs = Object.values(worldLocations).filter(loc => 
           loc.zoneId?.toLowerCase() === arg || 
           loc.id.toLowerCase() === arg ||
           loc.name?.toLowerCase().includes(arg) ||
           loc.wowZoneName?.toLowerCase() === arg
         );
         
         if (matchingLocs.length > 0) {
           let report = `**Subzones and Creatures in Zone / Filter: "${parts.slice(1).join(' ')}"**\n\n`;
           for (const loc of matchingLocs) {
             const crIds = loc.availableCreatureIds || [];
             const crDetails = crIds.map(id => {
               const cr = creatureDatabase[id];
               if (!cr) return `${id} (No DB match)`;
              const disp = getCreatureDisplayLevels(cr, loc);
              return `${cr.name} (RPG Lvl: ${disp.rpgLevelText} | Classic: ${disp.classicLevelText})`;
             });
             report += `### 📍 ${loc.name} \`[${loc.id}]\` (Level: ${loc.subzoneGameLevel || 'N/A'})\n`;
             if (crDetails.length > 0) {
               report += crDetails.map(d => `* ${d}`).join('\n') + '\n\n';
             } else {
               report += `* *Sem mobs* (Zona segura / Sin registrar)\n\n`;
             }
           }
           setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: report, timestamp: new Date().toISOString() }]);
         } else {
           setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: `No se encontraron subzonas para el filtro: \`${parts.slice(1).join(' ')}\`.`, timestamp: new Date().toISOString() }]);
         }
       } else {
         const currentLocId = character.exploration?.currentLocationId || 'valle_de_los_retos';
         const loc = worldLocations[currentLocId];
         const creatureIds = loc?.availableCreatureIds || [];
         const creatureNames = creatureIds.map(id => {
           const cr = creatureDatabase[id];
            if (!cr) return `${id} (No DB match)`;
            const disp = getCreatureDisplayLevels(cr, loc);
            return `${cr.name} (RPG Lvl: ${disp.rpgLevelText} | Classic: ${disp.classicLevelText})`;
         });
         const report = `**Subzone Creatures Debug:**\n\n- Subzone: ${loc?.name} (${currentLocId})\n- Total: ${creatureIds.length} creatures\n- List:\n${creatureNames.map(n => `  * ${n}`).join('\n')}`;
         setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: report, timestamp: new Date().toISOString() }]);
       }
       setInputText('');
       return;
    }

    if (text.startsWith('/debug-creature-level-display')) {
       const parts = text.split(' ');
       const arg = parts.slice(1).join(' ').trim().toLowerCase();
       
       // If no argument, set default to 'durotar'
       const filterZone = arg || 'durotar';
       
       const matchingLocs = Object.values(worldLocations).filter(loc => 
         loc.zoneId?.toLowerCase() === filterZone || 
         loc.id.toLowerCase() === filterZone ||
         loc.name?.toLowerCase().includes(filterZone) ||
         loc.wowZoneName?.toLowerCase() === filterZone
       );
       
       if (matchingLocs.length > 0) {
         let report = `### 📊 Audit of Creature Levels (Filter: "${filterZone}")\n\n`;
         report += `| Subzone (ID) | Game Lvl | Creature ID | Name | RPG Lvl | Classic Lvl | Source | Warning? |\n`;
         report += `| :--- | :---: | :--- | :--- | :---: | :---: | :--- | :--- |\n`;
         
         for (const loc of matchingLocs) {
           const subzoneId = loc.id;
           const subzoneGameLevel = loc.subzoneGameLevel;
           const creatureIds = loc.availableCreatureIds || [];
           
           if (creatureIds.length === 0) {
             report += `| **${loc.name}** (\`${subzoneId}\`) | ${subzoneGameLevel} | *Ninguna* | - | - | - | - | - |\n`;
           } else {
             for (const crId of creatureIds) {
               const cr = creatureDatabase[crId];
               if (!cr) {
                 report += `| **${loc.name}** (\`${subzoneId}\`) | ${subzoneGameLevel} | \`${crId}\` | *Missing DB Match* | - | - | - | ⚠️ Missing from DB! |\n`;
                 continue;
               }
               const disp = getCreatureDisplayLevels(cr, loc);
               const warning = (disp.rpgLevelText === 'N/A' || disp.source === 'missing') ? '⚠️ Cannot resolve RPG Level' : 'OK';
               report += `| **${loc.name}** (\`${subzoneId}\`) | ${subzoneGameLevel} | \`${cr.id}\` | ${cr.name} | **${disp.rpgLevelText}** | ${disp.classicLevelText} | *${disp.source}* | ${warning} |\n`;
             }
           }
         }
         
         setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: report, timestamp: new Date().toISOString() }]);
       } else {
         setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: `No se encontraron subzonas para el filtro de niveles: \`${filterZone}\`.`, timestamp: new Date().toISOString() }]);
       }
       setInputText('');
       return;
    }

    if (text.startsWith('/debug-bestiary-creature ')) {
       const cId = text.replace('/debug-bestiary-creature ', '').trim();
       const cr = creatureDatabase[cId];
       if (cr) {
         const stats = cr.fullProfile?.statProfile;
         const attacks = cr.fullProfile?.attacks || [];
         const abilities = cr.fullProfile?.abilities || [];
         const disp = getCreatureDisplayLevels(cr);
         
         const report = `### 🐲 Bestiary Debug: **${cr.name}** \`[${cr.id}]\`
- **Especie**: ${cr.speciesId}
- **Rango**: ${cr.rank || 'common'}
- **RPG Level**: ${disp.rpgLevelText}
- **Classic Level**: ${disp.classicLevelText}
- **Display Source**: ${disp.source}
- **Rol en Combate**: ${cr.futureCombatRole || 'N/A'}
- **Subzonas**: ${cr.subzoneIds?.join(', ') || 'None'}
- **Dificultad**: ${cr.difficultyRank || 'low'}

#### 📊 Estadísticas Base:
* **Puntos de Vida (HP)**: ${stats?.hitPoints || 'N/A'}
* **Clase de Armadura (AC)**: ${stats?.armorClass || 'N/A'}
* **Velocidad**: ${stats?.speed || 'N/A'}
* **Atributos**: STR ${stats?.abilityScores?.str || 10} | DEX ${stats?.abilityScores?.dex || 10} | CON ${stats?.abilityScores?.con || 10} | INT ${stats?.abilityScores?.int || 10} | WIS ${stats?.abilityScores?.wis || 10} | CHA ${stats?.abilityScores?.cha || 10}
* **Sentidos**: ${stats?.senses?.join(', ') || 'N/A'}

#### ⚔️ Ataques:
${attacks.map(att => `* **${att.name}** (${att.type}): ${att.hitDamage} de daño ${att.damageType}. ${att.description}`).join('\n') || 'Ninguno'}

#### ⚡ Habilidades Especiales:
${abilities.map(ab => `* **${ab.name}** (${ab.type}): ${ab.description}`).join('\n') || 'Ninguna'}

#### 📖 Descripción & Atlas:
* *${cr.description}*
* **Comportamiento**: ${cr.behavior}
* **Ecológico**: ${cr.fullProfile?.ecologyNotes || 'N/A'}
* **Táctico**: ${cr.fullProfile?.tacticalNotes || 'N/A'}`;

         setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: report, timestamp: new Date().toISOString() }]);
       } else {
         setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: `No se encontró la criatura \`${cId}\` en el Bestiario.`, timestamp: new Date().toISOString() }]);
       }
       setInputText('');
       return;
    }

    if (text === '/debug-gm-location-context') {
       const currentLocId = character.exploration?.currentLocationId || 'valle_de_los_retos';
       const currentLoc = worldLocations[currentLocId];
       const mappedCreaturesList = (currentLoc?.availableCreatureIds || []).map(id => creatureDatabase[id]).filter(Boolean).map(v => ({ id: v.id, name: v.name, aliases: getAliasesForVariant(v), rank: v.rank }));
       const ctx = {
         currentLocationId: currentLoc?.id,
         currentLocationName: currentLoc?.name,
         connectedLocations: currentLoc?.connectedLocationIds || [],
         currentLocationCreatureVariants: mappedCreaturesList,
         availableServices: currentLoc?.availableServices || [],
         forbiddenServices: currentLoc?.forbiddenServices || [],
         hostileZone: currentLoc?.factionControl === 'hostile'
       };
       const report = `**GM Location Context Debug:**\n\n\`\`\`json\n${JSON.stringify(ctx, null, 2)}\n\`\`\``;
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: report, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text === '/debug-current-location') {
       const currentLocId = character.exploration?.currentLocationId || 'valle_de_los_retos';
       const loc = worldLocations[currentLocId];
       const report = `**Current Location Debug:**\n
- **currentSubzone**: \`${currentLocId}\`
- **currentZone**: \`${loc?.zoneId || 'Unknown'}\`
- **atlasLocation**: \`${currentLocId}\` (Sincronizado vía useEffect)
- **gmLocation**: \`${currentLocId}\` (Contexto activo)
- **selectedLocation**: (Manejo interno de UI, forzado a \`${currentLocId}\` al actualizar)`;
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: report, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text.startsWith('/debug-route-to ')) {
       const currentLocId = character.exploration?.currentLocationId || 'valle_de_los_retos';
       const targetId = text.replace('/debug-route-to ', '').trim();
       if (!worldLocations[targetId]) {
          setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: `Target '${targetId}' no existe.`, timestamp: new Date().toISOString() }]);
          setInputText('');
          return;
       }
       const { findRoute } = await import('../utils/worldUtils');
       const path = findRoute(currentLocId, targetId);
       let report = `**Route Debug: ${currentLocId} -> ${targetId}**\n\n`;
       if (path.length > 0) {
          report += `- **Ruta encontrada** (${path.length} subzonas)\n- **Camino:** \`${path.map(p => p.id).join(' -> ')}\``;
       } else {
          report += `- **Ruta inalcanzable**`;
       }
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: report, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text === '/debug-travel-graph') {
       const currentLocId = character.exploration?.currentLocationId || 'valle_de_los_retos';
       const connected = worldLocations[currentLocId]?.connectedLocationIds || [];
       let report = `**Travel Graph Debug (Desde ${currentLocId}):**\n\n`;
       report += `Conexiones directas inmediatas: \`${connected.join(', ')}\``;
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: report, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text.startsWith('/debug-travel-cost ')) {
       const targetId = text.replace('/debug-travel-cost ', '').trim();
       const { findRoute, getTravelTimeBetweenAdjacent } = await import('../utils/worldUtils');
       
       const fromId = character.exploration?.currentLocationId || '';

       if (!fromId) {
          setInputText('');
          return;
       }

       const path = findRoute(fromId, targetId);
       let report = `**Auditoría de Costo de Viaje:**\n\n`;
       report += `Ruta solicitada: ${fromId} -> ${targetId}\n\n`;

       if (path.length < 2) {
           report += `Destino no conectado o ruta no encontrada.\n`;
           setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'system', content: report, timestamp: new Date().toISOString() }]);
           setInputText('');
           return;
       }

       let totalMinsBase = 0;
       report += `**Segmentos:**\n`;
       for (let i = 0; i < path.length - 1; i++) {
           const a = path[i];
           const b = path[i+1];
           let cost = getTravelTimeBetweenAdjacent(a.id, b.id);
           totalMinsBase += cost;
           report += `- ${a.name} -> ${b.name}: ${cost} min ${cost === 45 ? '(fallback)' : ''}\n`;
       }
       
       const fatigue = character.survival?.fatigue || 0;
       const multiplier = fatigue >= 80 ? 1.25 : 1.0;
       
       report += `\n**Resumen:**\n`;
       report += `- Duración base esperada: ${totalMinsBase} min\n`;
       report += `- Fatiga actual: ${fatigue} -> Multiplicador: x${multiplier}\n`;
       
       const finalMins = Math.ceil(totalMinsBase * multiplier);
       report += `- Tiempo total esperado: ${finalMins} min\n`;
       
       report += `- Consumo proyectado de Hambre: ${Math.ceil((6/60) * finalMins)}\n`;
       report += `- Consumo proyectado de Sed: ${Math.ceil((12/60) * finalMins)}\n`;
       report += `- Ganancia proyectada de Fatiga: ${Math.ceil((12/60) * finalMins)}\n`;
       
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'system', content: report, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text === '/debug-travel-time') {
        const wt = character.worldTime;
        const subzone = worldLocations[character.exploration?.currentLocationId || ''];
        const fatigue = character.survival?.fatigue || 0;
        const multiplier = fatigue >= 80 ? 1.25 : 1.0;
        const isNight = wt ? (wt.hour >= 20 || wt.hour < 5) : false;

        let report = `**Diagnóstico de Viaje/Tiempo:**\n\n`;
        report += `- Subzona actual: ${subzone?.name || 'Desconocida'} (${subzone?.id || '?'})\n`;
        report += `- Hora actual: ${wt ? `Día ${wt.day} • ${wt.hour.toString().padStart(2, '0')}:${wt.minute.toString().padStart(2, '0')}` : 'No inicializado'}\n`;
        report += `- Fatiga actual: ${fatigue}\n`;
        report += `- Multiplicador de viaje activo: x${multiplier}\n`;
        report += `- Modificador nocturno activo (+10% combate): ${isNight ? 'SÍ' : 'NO'}\n`;
        
        setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'system', content: report, timestamp: new Date().toISOString() }]);
        setInputText('');
        return;
    }

    if (text.startsWith('/debug-travel-event-roll ')) {
       const targetId = text.replace('/debug-travel-event-roll ', '').trim();
       if (!worldLocations[targetId]) {
          setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: `Target '${targetId}' no existe.`, timestamp: new Date().toISOString() }]);
          setInputText('');
          return;
       }
       const { findRoute } = await import('../utils/worldUtils');
       const { rollTravelEventsForRoute } = await import('../utils/travelEventSystem');
       const path = findRoute(character.exploration!.currentLocationId, targetId);
       const result = rollTravelEventsForRoute(path, character.exploration!, character.level, false);
       let report = `**Travel Event Roll Debug:**\n\n- Interrupted: ${result.interrupted}\n- Final Location: ${result.finalSubzoneId}\n`;
       if (result.interruptionEvent) {
          report += `- Event Type: ${result.interruptionEvent.type}\n- Description: ${result.interruptionEvent.description}`;
       }
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: report, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text === '/debug-pending-destination') {
       const pDest = character.exploration?.pendingDestinationId;
       const msg = pDest ? `Pending Destination is: ${pDest}` : `No pending destination.`;
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: msg, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text === '/debug-last-travel-resolution') {
        const lastRes = (window as any).__LAST_TRAVEL_RESOLUTION;
        let msg = '';
        if (!lastRes) {
            msg = 'No travel resolution data found (you need to travel first).';
        } else {
            msg = `**Last Travel Resolution:**\n\n`;
            msg += `- Route Path: \`[${lastRes.routePath?.join(', ')}]\`\n`;
            msg += `- Destination (Target): \`${lastRes.destination}\`\n`;
            msg += `- Interruption Point: \`${lastRes.interruptionPoint}\`\n`;
            msg += `- Current Location: \`${lastRes.currentLocation}\`\n`;
            msg += `- Pending Destination: \`${lastRes.pendingDestination}\`\n`;
            msg += `- GM Narrative Target MUST BE: \`${lastRes.gmNarrativeTarget}\`\n`;
        }
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: msg, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text === '/debug-clear-pending-destination') {
       const newChar = { ...character };
       newChar.exploration = { ...newChar.exploration!, pendingDestinationId: undefined };
       setCharacter(newChar);
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: `Pending destination cleared globally.`, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text === '/debug-creature-knowledge') {
       const ck = character.exploration?.creatureKnowledgeById || {};
       let msg = '**Creature Knowledge State:**\n';
       for (const [id, rec] of Object.entries(ck)) {
           msg += `- **${id}**: ${rec.state} (Seen: ${rec.timesSeen}, Fought: ${rec.timesFought}, Defeated: ${rec.timesDefeated})\n`;
       }
       if (Object.keys(ck).length === 0) msg += 'No knowledge yet.';
       
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: msg, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text.startsWith('/debug-creature ')) {
       const cId = text.replace('/debug-creature ', '').trim();
       const rec = character.exploration?.creatureKnowledgeById?.[cId];
       const msg = rec ? `**Knowledge for ${cId}:**\n- State: ${rec.state}\n- Times Seen: ${rec.timesSeen}\n- Times Fought: ${rec.timesFought}\n- Times Defeated: ${rec.timesDefeated}` : `No knowledge for ${cId}.`;
       
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: msg, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text === '/debug-last-defeated-creature') {
       const last = (window as any).__LAST_DEFEATED_CREATURE;
       const msg = last ? `Last defeated creature was: ${last}` : `No creature has been defeated in this session.`;
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: msg, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text === '/debug-travel-audit') {
       const report = `**Travel Audit:**\nEl auditorio completo ahora se corre usando \`/debug-travel-cost [destId]\`. Puedes usar \`/debug-travel-time\` para el multiplicador actual. Todo está rutado a handleInitiateTravel.\n\nTambién puedes simular viajes iniciados por el GM porque ahora el GM emitirá ACTION:INITIATE_TRAVEL que el motor capturará.`;
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: report, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    if (text === '/debug-rest-inn' || text === '/debug-rest-camp') {
        const isInn = text === '/debug-rest-inn';
        const loc = worldLocations[character.exploration?.currentLocationId || ''];
        
        if (isInn && !loc?.regionTags?.includes('city') && !loc?.availableServices?.includes('inn')) {
             setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: `No hay posada ni ciudad segura disponible aquí para descansar con este comando.`, timestamp: new Date().toISOString() }]);
             setInputText('');
             return;
        }

        const { advanceTime } = await import('../utils/survivalUtils');
        const hHourly = 1.5;
        const tHourly = 2.5;
        
        let tempChar = { ...character };
        if (!tempChar.survival) tempChar.survival = { hunger: 100, thirst: 100, fatigue: 100 };
        
        tempChar.survival.fatigue = isInn ? 0 : Math.max(0, tempChar.survival.fatigue - 70);

        const res = advanceTime(tempChar, 480, Math.ceil(hHourly * 8), Math.ceil(tHourly * 8), 0, loc);

        const st = res.character.survival!;
        const wt = res.character.worldTime!;
        const report = `**Descanso Completado (${isInn ? 'Posada' : 'Campamento'})**\nHas dormido 8 horas.\n- Hora actual: Día ${wt.day} • ${wt.hour.toString().padStart(2, '0')}:${wt.minute.toString().padStart(2, '0')}\n- Fatiga resultante: ${st.fatigue}/100\n- Hambre actual: ${st.hunger}/100\n- Sed actual: ${st.thirst}/100\n\n*(Nota: A futuro esto regenerará Vida y disparará eventos nocturnos si es campamento)*.`;
        
        setCharacter(res.character);
        setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: report, timestamp: new Date().toISOString() }]);
        setInputText('');
        return;
    }

    if (text.startsWith('/debug')) {
       setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'gm', content: `Comando debug no reconocido: \`${text}\`. (Interceptado localmente)`, timestamp: new Date().toISOString() }]);
       setInputText('');
       return;
    }

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: text, timestamp: new Date().toISOString() };
    setChatHistory(prev => [...prev, userMsg]);
    setInputText('');

    // Decrease survival stats on standard action
    const updatedCharacter: Character = {
       ...character,
       survival: {
          hunger: Math.max(0, (character.survival?.hunger || 100) - 5),
          thirst: Math.max(0, (character.survival?.thirst || 100) - 5),
          fatigue: Math.max(0, (character.survival?.fatigue || 100) - 5),
       }
    };
    setCharacter(updatedCharacter);

    await triggerGmTurn(text, updatedCharacter);
  };

  const askOracle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oracleInput.trim()) return;

    if (getRemainingRequests() <= 0) {
      const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: oracleInput, timestamp: new Date().toISOString() };
      const sysMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'oracle', content: `**[SISTEMA]**\nNo te quedan llamadas al Oráculo/GM por hoy (0/${getDailyLimit()}).\n\nPor favor, espera al reinicio diario.`, timestamp: new Date().toISOString() };
      setOracleHistory(prev => [...prev, userMsg, sysMsg]);
      setOracleInput('');
      return;
    }

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: oracleInput, timestamp: new Date().toISOString() };
    setOracleHistory(prev => [...prev, userMsg]);
    setOracleInput('');
    setIsOracleLoading(true);

    try {
      const hist = oracleHistory.map(m => `${m.role}: ${m.content}`).join('\n');
      const question = `History:\n${hist}\nUser: ${userMsg.content}`;
      const apiSettings = getApiSettings();
      const res = await fetch('/api/oracle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          question,
          personalKey: apiSettings.usePersonalKey ? apiSettings.apiKey : undefined,
          personalModel: apiSettings.usePersonalKey ? apiSettings.model : undefined
        })
      });
      const data = await res.json();
      if (!res.ok) {
         if (res.status === 429 || (data.error && String(data.error).includes('RESOURCE_EXHAUSTED')) || (data.error && String(data.error).includes('429'))) {
           throw new Error('429_EXHAUSTED');
         }
         throw new Error(data.error || 'Server error occurred');
      }

      consumeBudget();
      setApiBudget(getRemainingRequests());

      const oracleMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'oracle', content: data.text.trim(), timestamp: new Date().toISOString() };
      setOracleHistory(prev => [...prev, oracleMsg]);

    } catch (err: any) {
      console.error(err);
      if (err.message === '429_EXHAUSTED' || (err.message && String(err.message).includes('429'))) {
         const oracleErrorMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'oracle', content: `**[SYSTEM ERROR]**\nCuota de la API agotada. Se ha alcanzado el límite gratuito diario.\n\nIntenta de nuevo más tarde o mañana.`, timestamp: new Date().toISOString() };
         setOracleHistory(prev => [...prev, oracleErrorMsg]);
         setOracleInput(userMsg.content); // Restore input
      } else {
         const oracleErrorMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'oracle', content: `**[SYSTEM ERROR]**\nHa ocurrido un error de conexión con el Oráculo o se ha superado la cuota de la API.\n\n\`${err.message || err.toString()}\``, timestamp: new Date().toISOString() };
         setOracleHistory(prev => [...prev, oracleErrorMsg]);
      }
    } finally {
      setIsOracleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0c0d10] text-[#d1d5db] flex flex-col font-sans relative">
      
      {showSaveToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 bg-[#161920] border border-[#d4af37]/40 text-[#f3cf6d] px-4 py-2 text-xs font-bold uppercase tracking-widest rounded-full shadow-[0_0_15px_rgba(212,175,55,0.2)] z-50 animate-in fade-in slide-in-from-top-4 duration-300">
          ✓ Partida guardada
        </div>
      )}

      {/* Header */}
      <header className="flex items-center justify-between px-4 md:px-6 h-16 bg-[#161920] border-b border-[#2d323d] shadow-lg sticky top-0 z-10 w-full overflow-x-auto">
        <div className="flex items-center gap-3 mr-4">
          <div className="w-10 h-10 min-w-[2.5rem] bg-gradient-to-br from-[#d4af37] to-[#8a6d1d] rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.3)] border border-[#f3cf6d]">
            <span className="text-black font-black text-xl">W</span>
          </div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold text-[#f3cf6d] leading-none uppercase tracking-wider">Warcraft 5e</h1>
            <p className="text-[10px] text-[#94a3b8] uppercase tracking-[0.2em] truncate relative max-w-[200px]">{character.name} - {character.charClass}</p>
          </div>
          <div className="ml-2 flex items-center px-2 py-1 bg-[#0c0d10] border border-[#2d323d] rounded text-[10px] uppercase font-bold tracking-widest whitespace-nowrap">
            <span className={apiBudget <= 5 ? (apiBudget === 0 ? 'text-red-500' : 'text-amber-500') : 'text-[#64748b]'}>
              GM: {apiBudget}/{getDailyLimit()}
            </span>
          </div>
        </div>
        <nav className="flex gap-1 h-full pt-2 flex-nowrap">
          <button onClick={() => setActiveTab('diario')} className={`flex items-center gap-1.5 px-4 md:px-6 h-full border-b-2 font-medium text-xs md:text-sm transition-all whitespace-nowrap outline-none ${activeTab === 'diario' ? 'border-[#d4af37] bg-[#1e232d] text-[#f3cf6d] font-semibold' : 'border-transparent hover:bg-[#1e232d] hover:text-white text-[#94a3b8]'}`}>
            <MessageSquare size={16} /> <span className="hidden md:inline">DIARIO</span>
          </button>
          <button onClick={() => setActiveTab('hoja')} className={`flex items-center gap-1.5 px-4 md:px-6 h-full border-b-2 font-medium text-xs md:text-sm transition-all whitespace-nowrap outline-none ${activeTab === 'hoja' ? 'border-[#d4af37] bg-[#1e232d] text-[#f3cf6d] font-semibold' : 'border-transparent hover:bg-[#1e232d] hover:text-white text-[#94a3b8]'}`}>
            <Shield size={16} /> <span className="hidden md:inline">PERSONAJE</span>
          </button>
          <button onClick={() => setActiveTab('mochila')} className={`flex items-center gap-1.5 px-4 md:px-6 h-full border-b-2 font-medium text-xs md:text-sm transition-all whitespace-nowrap outline-none ${activeTab === 'mochila' ? 'border-[#d4af37] bg-[#1e232d] text-[#f3cf6d] font-semibold' : 'border-transparent hover:bg-[#1e232d] hover:text-white text-[#94a3b8]'}`}>
            <Backpack size={16} /> <span className="hidden md:inline">MOCHILA</span>
          </button>
          <button onClick={() => setActiveTab('atlas')} className={`flex items-center gap-1.5 px-4 md:px-6 h-full border-b-2 font-medium text-xs md:text-sm transition-all whitespace-nowrap outline-none ${activeTab === 'atlas' ? 'border-[#d4af37] bg-[#1e232d] text-[#f3cf6d] font-semibold' : 'border-transparent hover:bg-[#1e232d] hover:text-white text-[#94a3b8]'}`}>
            <MapIcon size={16} /> <span className="hidden md:inline">ATLAS</span>
          </button>
          <button onClick={() => setActiveTab('codice')} className={`flex items-center gap-1.5 px-4 md:px-6 h-full border-b-2 font-medium text-xs md:text-sm transition-all whitespace-nowrap outline-none ${activeTab === 'codice' ? 'border-[#d4af37] bg-[#1e232d] text-[#f3cf6d] font-semibold' : 'border-transparent hover:bg-[#1e232d] hover:text-white text-[#94a3b8]'}`}>
            <Book size={16} /> <span className="hidden md:inline">CÓDICE</span>
          </button>
          {DEBUG_ITEM_BROWSER && (
             <button onClick={() => setActiveTab('debugItems')} className={`flex items-center gap-1.5 px-4 md:px-6 h-full border-b-2 font-medium text-xs md:text-sm transition-all whitespace-nowrap outline-none ml-auto text-red-500 ${activeTab === 'debugItems' ? 'border-red-500 bg-[#1e232d] font-semibold' : 'border-transparent hover:bg-[#1e232d] hover:text-red-400'}`}>
                <Bug size={16} /> <span className="hidden lg:inline">CATÁLOGO DEBUG</span>
             </button>
          )}
          <div className="flex bg-[#1e232d] ml-auto h-full items-center px-2 py-2 gap-1 border-l border-[#2d323d] shrink-0">
             <button 
                onClick={() => setShowApiSettings(true)} 
                className="p-2 text-[#94a3b8] hover:text-[#d4af37] bg-[#161920] hover:bg-[#0c0d10] border border-[#2d323d] rounded transition-all"
                title="Ajustes de API"
             >
                <Settings size={16} />
             </button>
             <button
                onClick={() => {
                   if (currentSlotId) {
                      saveGame(currentSlotId, character, chatHistory, playtimeRef.current);
                   }
                   onReset();
                }}
                className="px-3 py-2 text-xs font-bold text-[#e2e8f0] bg-red-900/30 hover:bg-red-900/80 border border-red-900/50 rounded transition-all uppercase tracking-wider"
                title="Guardar y Salir"
             >
                Salir
             </button>
          </div>
        </nav>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-5xl mx-auto p-4 md:p-6 flex flex-col h-[calc(100vh-4rem)]">
        
        {/* Diario (Chat) Tab */}
        {activeTab === 'diario' && (
          <div className="flex flex-col h-full bg-[#161920] border border-[#2d323d] rounded-lg overflow-hidden relative shadow-2xl w-full">
             <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#d4af37] to-transparent opacity-50"></div>
             <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
                {chatHistory.length === 0 && (
                   <div className="text-center text-[#94a3b8] italic mt-10">
                      La aventura está por comenzar en {currentLocationString}. Escribe al Game Master para iniciar.
                   </div>
                )}
                {chatHistory.map(msg => (
                  <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : msg.role === 'system' ? 'justify-center' : 'justify-start'}`}>
                    {msg.role === 'system' ? (
                       <div className="bg-[#161920]/80 border border-[#d4af37]/40 px-4 py-2 rounded-full text-xs text-[#f3cf6d] italic shadow-lg">
                          <Markdown>{msg.content}</Markdown>
                       </div>
                    ) : (
                       <div className={`max-w-[85%] md:max-w-[80%] rounded-xl p-4 border text-sm leading-relaxed ${msg.role === 'user' ? 'bg-[#0c0d10] border-[#2d323d] text-[#d1d5db] rounded-tr-none' : 'bg-[#1e232d] border-[#2d323d] text-[#e2e8f0] rounded-tl-none shadow-lg'}`}>
                          {msg.role === 'gm' && <div className="text-[10px] font-bold text-[#d4af37] mb-2 uppercase tracking-wide">Game Master</div>}
                          {msg.role === 'user' && <div className="text-[10px] font-bold text-[#94a3b8] mb-2 uppercase text-right">{character.name}</div>}
                          <div className="markdown-body prose prose-invert max-w-none text-sm leading-relaxed">
                            <Markdown>{msg.content}</Markdown>
                          </div>
                       </div>
                    )}
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                     <div className="bg-[#1e232d] border border-[#2d323d] rounded-xl rounded-tl-none p-4 text-[#94a3b8] italic text-sm animate-pulse">
                        El Game Master está escribiendo...
                     </div>
                  </div>
                )}
                <div ref={chatEndRef} />
             </div>
             <div className="p-3 md:p-4 bg-[#161920] border-t border-[#2d323d]">
               <form onSubmit={sendAction} className="relative flex items-center">
                 <input 
                   type="text" 
                   value={inputText}
                   onChange={e => setInputText(e.target.value)}
                   disabled={isLoading}
                   placeholder="Describe tu acción..."
                   className="w-full bg-[#0c0d10] border border-[#2d323d] rounded-full py-3 px-4 md:px-6 pr-24 text-sm text-[#d1d5db] focus:outline-none focus:border-[#d4af37] transition-colors disabled:opacity-50 shadow-inner"
                 />
                 <div className="absolute right-2 flex gap-1">
                   <button type="submit" disabled={isLoading} className="px-3 md:px-4 py-1.5 bg-[#d4af37] text-black text-xs font-bold rounded-full hover:bg-[#f3cf6d] transition-colors uppercase disabled:opacity-50">
                     Enviar
                   </button>
                 </div>
               </form>
             </div>
          </div>
        )}

        {/* Hoja de Personaje Tab */}
        {activeTab === 'hoja' && (
          <div className="bg-[#161920] border border-[#2d323d] rounded-xl p-6 md:p-8 shadow-xl max-w-4xl mx-auto w-full overflow-y-auto flex flex-col gap-8">
             {/* Main Info */}
             <div className="flex flex-col md:flex-row justify-between items-start md:items-end pb-6 border-b border-[#2d323d] gap-6">
               <div>
                  <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">{character.name}</h2>
                  <div className="flex items-center gap-3">
                    <p className="text-base md:text-lg text-[#f3cf6d]">{character.race} {character.charClass}</p>
                    <span className="bg-[#d4af37] text-black font-black px-2 py-0.5 rounded text-sm shadow-[0_0_8px_rgba(212,175,55,0.4)]">Nv. {character.level || 1}</span>
                  </div>
                  <p className="text-[10px] text-[#94a3b8] uppercase tracking-[0.2em] mt-1">{character.faction}</p>
                  {/* Level Controls for testing */}
                  <div className="flex items-center gap-2 mt-4">
                     <button onClick={() => handleLevelChange(-1)} className="px-2 py-1 bg-[#2d323d] hover:bg-[#3f4756] text-white text-xs rounded border border-[#3f4756]">- Nvl</button>
                     <button onClick={() => handleLevelChange(1)} className="px-2 py-1 bg-[#2d323d] hover:bg-[#3f4756] text-white text-xs rounded border border-[#3f4756]">+ Nvl</button>
                  </div>
               </div>
               
               <div className="w-full md:w-64 space-y-4">
                  {/* HP Bar */}
                  <div className="bg-[#0c0d10] p-4 rounded-lg border border-[#2d323d]">
                    <div className="flex justify-between items-center mb-2">
                       <span className="text-[10px] text-red-500 font-bold uppercase tracking-wider flex items-center gap-1"><Heart size={12}/> Puntos de Golpe</span>
                       <span className="text-sm font-bold text-white">{character.hp} / {character.maxHp}</span>
                    </div>
                    <div className="w-full h-2.5 bg-[#161920] rounded-full border border-white/5 relative overflow-hidden">
                       <div className="h-full bg-gradient-to-r from-red-600 to-red-400 rounded-full shadow-[0_0_8px_rgba(239,68,68,0.4)] transition-all duration-300" style={{ width: `${Math.max(0, Math.min(100, (character.hp / character.maxHp) * 100))}%` }}></div>
                    </div>
                  </div>
                  {/* Combate */}
                  <div className="grid grid-cols-2 gap-3">
                     <div className="bg-[#0c0d10] p-3 rounded-lg border border-[#2d323d] flex flex-col items-center justify-center">
                        <span className="text-[10px] text-[#94a3b8] font-bold uppercase tracking-wider flex items-center gap-1 mb-1"><Shield size={10}/> Armadura</span>
                        <span className="text-xl font-bold text-white">{calculateArmorClass(character)}</span>
                     </div>
                     <div className="bg-[#0c0d10] p-3 rounded-lg border border-[#2d323d] flex flex-col items-center justify-center">
                        <span className="text-[10px] text-[#94a3b8] font-bold uppercase tracking-wider flex items-center gap-1 mb-1"><Swords size={10}/> Daño Base</span>
                        <span className="text-sm font-bold text-white tracking-widest text-center">{calculateWeaponDamage(character)}</span>
                     </div>
                  </div>
                  {/* Descansos */}
                  <div className="flex gap-2">
                     <button onClick={shortRest} className="flex-1 bg-[#2d323d] hover:bg-[#3f4756] text-white text-[10px] font-bold py-2 rounded uppercase tracking-widest border border-[#3f4756] transition-colors">D. Corto</button>
                     <button onClick={longRest} className="flex-1 bg-[#2d323d] hover:bg-[#3f4756] text-white text-[10px] font-bold py-2 rounded uppercase tracking-widest border border-[#3f4756] transition-colors">D. Largo</button>
                  </div>
               </div>
             </div>

             {/* Hoja Tabs Navigator */}
             <div className="flex overflow-x-auto gap-2 border-b border-[#2d323d] pb-4 scrollbar-thin scrollbar-thumb-[#3f4756] scrollbar-track-transparent">
               {['Personaje', 'Chamán', 'Weapon Strikes', 'Libro de Hechizos'].map((tab) => (
                 <button
                   key={tab}
                   onClick={() => setHojaTab(tab as any)}
                   className={`px-4 py-2 rounded text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors border ${
                     hojaTab === tab 
                       ? 'bg-[#1e232d] text-[#f3cf6d] border-[#d4af37]/50' 
                       : 'bg-[#0c0d10] text-[#94a3b8] border-[#2d323d] hover:bg-[#161920] hover:text-[#d1d5db]'
                   }`}
                 >
                   {tab}
                 </button>
               ))}
             </div>

             {/* Tab Content */}
             <div>
                {hojaTab === 'Personaje' && (
                  <div className="grid grid-cols-1 gap-6">
                    {/* Col 1: Attributes & Resources */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Recursos */}
                      <div className="bg-[#1e232d] p-5 rounded-lg border border-[#2d323d] shadow-lg">
                        <h3 className="text-sm font-bold text-[#f3cf6d] mb-4 flex items-center gap-2 uppercase tracking-widest"><Zap size={14}/>Recursos Activos</h3>
                        <div className="space-y-4">
                           {character.resources?.totemistUses && (
                             <div className="bg-[#0c0d10] p-4 rounded border border-[#2d323d]">
                                <ResourcePips 
                                   label="Usos de Totemista" 
                                   current={character.resources.totemistUses.current} 
                                   max={character.resources.totemistUses.max} 
                                   filledIcon="🗿" 
                                   emptyIcon="◌" 
                                   colorClass="text-[#60a5fa]" 
                                />
                             </div>
                           )}
                           {character.resources?.maelstrom && (
                             <div className="bg-[#0c0d10] p-4 rounded border border-[#2d323d]">
                                <ResourcePips 
                                   label="Puntos Maelstrom" 
                                   current={character.resources.maelstrom.current} 
                                   max={character.resources.maelstrom.max} 
                                   filledIcon="⚡" 
                                   emptyIcon="◌" 
                                   colorClass="text-[#d4af37]" 
                                />
                             </div>
                           )}
                           {character.resources?.spellSlots && Object.keys(character.resources.spellSlots).length > 0 && (
                             <div className="bg-[#0c0d10] p-4 rounded border border-[#2d323d]">
                                <span className="text-[10px] font-black text-[#94a3b8] uppercase tracking-widest block mb-2">Spell Slots</span>
                                <div className="space-y-3">
                                   {Object.entries(character.resources.spellSlots)
                                     .filter(([_, info]) => info.max > 0)
                                     .map(([lvl, info]) => (
                                       <ResourcePips 
                                          key={lvl}
                                          label={`Nivel ${lvl}`} 
                                          current={info.current} 
                                          max={info.max} 
                                          filledIcon="✦" 
                                          emptyIcon="◌" 
                                          colorClass="text-purple-400" 
                                       />
                                   ))}
                                </div>
                             </div>
                           )}
                           {!character.resources?.spellSlots && !character.resources?.totemistUses && (
                             <div className="text-xs text-[#94a3b8] italic">Sin recursos mágicos.</div>
                           )}
                        </div>
                      </div>

                      {/* Attributes */}
                      <div className="bg-[#1e232d] p-5 rounded-lg border border-[#2d323d] shadow-lg">
                        <h3 className="text-sm font-bold text-[#f3cf6d] flex items-center gap-2 uppercase tracking-widest mb-4"><Activity size={14}/>Atributos Base</h3>
                        <div className="grid grid-cols-2 gap-3">
                          {(Object.entries(character.attributes)).map(([key, val]) => {
                            const mod = Math.floor((val - 10) / 2);
                            const modStr = mod >= 0 ? `+${mod}` : `${mod}`;
                            
                            return (
                            <div key={key} className="bg-[#0c0d10] py-3 rounded border border-[#2d323d] flex flex-col items-center justify-center">
                               <span className="text-[10px] font-bold text-[#94a3b8] uppercase mb-1">{key}</span>
                               <span className="text-2xl font-black text-white">{val}</span>
                               <span className="mt-1 text-[10px] font-bold w-6 h-6 rounded-full bg-[#161920] flex items-center justify-center border border-[#3f4756] text-[#d1d5db]">{modStr}</span>
                            </div>
                          )})}
                        </div>
                      </div>
                      {/* Dynamic Class Setup for Shaman depending on level */}
                      {character.charClass === 'Shaman' && (
                         <div className="bg-[#0c0d10] border border-[#d4af37]/30 rounded-lg p-5">
                            <h3 className="text-sm font-bold text-[#d4af37] mb-4 flex items-center gap-2 uppercase tracking-widest"><Sparkles size={14}/>Configuración Chamánica</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                               {character.level >= 2 && (
                                  <div>
                                     <label className="block text-[10px] font-bold text-[#94a3b8] uppercase mb-2">Afinidad Elemental (Nvl 2)</label>
                                     {character.classChoices?.shamanAttunement ? (
                                        <div className="bg-[#161920] border border-[#2d323d] rounded p-3 flex items-center gap-3">
                                           <div className="w-8 h-8 rounded bg-[#1e232d] flex items-center justify-center border border-[#3f4756]">
                                              <img src={getIconUrl(attunementsDatabase[character.classChoices.shamanAttunement as keyof typeof attunementsDatabase]?.iconKey || '')} alt="" className="w-6 h-6 rounded" onError={(e) => e.currentTarget.style.display='none'} />
                                           </div>
                                           <div>
                                             <div className="text-xs font-bold text-white uppercase">{attunementsDatabase[character.classChoices.shamanAttunement as keyof typeof attunementsDatabase]?.name || character.classChoices.shamanAttunement}</div>
                                             <div className="text-[10px] text-[#94a3b8]">Elección Permanente</div>
                                           </div>
                                        </div>
                                     ) : (
                                        <button onClick={() => setIsSelectingAttunement(true)} className="w-full bg-[#1e232d] hover:bg-[#d4af37] text-[#d4af37] hover:text-black border border-[#d4af37] py-2 px-4 rounded text-xs font-bold uppercase transition-colors outline-none shadow-md">
                                           Elegir Afinidad Elemental
                                        </button>
                                     )}
                                  </div>
                               )}
                               {character.level >= 3 && (
                                  <div>
                                     <label className="block text-[10px] font-bold text-[#94a3b8] uppercase mb-2">Vínculo Chamánico (Nvl 3)</label>
                                     {character.classChoices?.shamanBinding ? (
                                        <div className="bg-[#161920] border border-[#2d323d] rounded p-3 flex items-center gap-3">
                                           <div className="w-8 h-8 rounded bg-[#1e232d] flex items-center justify-center border border-[#3f4756]">
                                              <img src={getIconUrl(bindingsDatabase[character.classChoices.shamanBinding as keyof typeof bindingsDatabase]?.iconKey || '')} alt="" className="w-6 h-6 rounded" onError={(e) => e.currentTarget.style.display='none'} />
                                           </div>
                                           <div>
                                             <div className="text-xs font-bold text-white uppercase">{bindingsDatabase[character.classChoices.shamanBinding as keyof typeof bindingsDatabase]?.name || character.classChoices.shamanBinding}</div>
                                             <div className="text-[10px] text-[#94a3b8]">Elección Permanente</div>
                                           </div>
                                        </div>
                                     ) : (
                                        <button onClick={() => setIsSelectingBinding(true)} className="w-full bg-[#1e232d] hover:bg-[#d4af37] text-[#d4af37] hover:text-black border border-[#d4af37] py-2 px-4 rounded text-xs font-bold uppercase transition-colors outline-none shadow-md">
                                           Elegir Vínculo Chamánico
                                        </button>
                                     )}
                                  </div>
                               )}
                            </div>
                         </div>
                      )}
                    </div>

                    <div className="space-y-6">
                      {/* Rasgos Raciales */}
                      <div className="bg-[#1e232d] p-5 rounded-lg border border-[#2d323d] shadow-lg">
                        <h3 className="text-sm font-bold text-[#f3cf6d] flex items-center gap-2 uppercase tracking-widest mb-4"><Star size={14}/>Rasgos de Raza: {character.race}</h3>
                        <div className="grid grid-cols-1 gap-4">
                            {generateRacialTraits(character.race).map((t, i) => (
                                <ActionCard key={i} iconKey={t.iconKey} title={t.name} subtitle={`Nivel ${t.level} • ${t.type}`} effect={t.desc} />
                            ))}
                        </div>
                      </div>

                      {/* Supervivencia */}
                      <div className="bg-[#1e232d] p-5 rounded-lg border border-[#2d323d] shadow-lg">
                          <div className="flex justify-between items-center mb-4">
                              <h3 className="text-sm font-bold text-[#f3cf6d] flex items-center gap-2 uppercase tracking-widest"><Heart size={14}/>Supervivencia</h3>
                              {character.worldTime && (
                                <div className="bg-[#0c0d10] px-2 py-1 rounded text-[10px] text-[#94a3b8] font-mono border border-[#2d323d]">
                                   Día {character.worldTime.day} • {character.worldTime.hour.toString().padStart(2, '0')}:{character.worldTime.minute.toString().padStart(2, '0')}
                                </div>
                              )}
                          </div>
                          <div className="space-y-4">
                              {[
                                  { label: 'HAMBRE', icon: <Utensils size={10}/>, color: 'from-amber-700 to-amber-500', text: 'text-amber-500', val: character.survival?.hunger ?? 100, field: 'hunger' },
                                  { label: 'SED', icon: <Droplet size={10}/>, color: 'from-blue-700 to-blue-500', text: 'text-blue-500', val: character.survival?.thirst ?? 100, field: 'thirst' },
                                  { label: 'CANSANCIO', icon: <Moon size={10}/>, color: 'from-purple-700 to-purple-500', text: 'text-purple-500', val: character.survival?.fatigue ?? 0, field: 'fatigue' }
                              ].map(s => (
                                  <div key={s.label}>
                                      <div className="flex justify-between text-[10px] font-bold mb-1.5">
                                          <span className={`${s.text} flex items-center gap-2`}>{s.icon} {s.label}</span>
                                          <span className="text-zinc-400">{s.val}%</span>
                                      </div>
                                      <div className="w-full h-1.5 bg-[#0c0d10] rounded-full border border-white/5 overflow-hidden relative">
                                          <div className={`h-full bg-gradient-to-r ${s.color} rounded-full transition-all duration-300`} style={{ width: `${s.val}%` }}></div>
                                      </div>
                                  </div>
                              ))}
                          </div>
                          <div className="mt-5 flex gap-2">
                              <button onClick={() => setCharacter(p => ({...p, survival: {...(p.survival||{hunger:100,thirst:100,fatigue:0}), hunger: 100}}))} className="flex-1 bg-[#2d323d] hover:bg-[#3f4756] text-[10px] font-bold py-1.5 rounded text-[#fadb5f] border border-[#3f4756] transition-colors uppercase tracking-widest">Comer</button>
                              <button onClick={() => setCharacter(p => ({...p, survival: {...(p.survival||{hunger:100,thirst:100,fatigue:0}), thirst: 100}}))} className="flex-1 bg-[#2d323d] hover:bg-[#3f4756] text-[10px] font-bold py-1.5 rounded text-[#60a5fa] border border-[#3f4756] transition-colors uppercase tracking-widest">Beber</button>
                              <button onClick={() => setCharacter(p => ({...p, survival: {...(p.survival||{hunger:100,thirst:100,fatigue:0}), fatigue: 0}}))} className="flex-1 bg-[#2d323d] hover:bg-[#3f4756] text-[10px] font-bold py-1.5 rounded text-[#a855f7] border border-[#3f4756] transition-colors uppercase tracking-widest">Dormir</button>
                          </div>
                      </div>
                    </div>
                  </div>
                )}

                {hojaTab === 'Chamán' && (
                  <div className="space-y-6">
                    {/* Class */}
                    <div className="bg-[#1e232d] p-5 rounded-lg border border-[#2d323d] shadow-lg">
                       <h3 className="text-xl font-bold text-[#f3cf6d] mb-6 flex items-center gap-2 uppercase tracking-widest border-b border-[#2d323d] pb-3"><Zap size={18}/>Rasgos de Clase: {character.charClass}</h3>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           {generateClassTraits(character.charClass, character.level).map((t, i) => (
                               <ActionCard key={i} iconKey={t.iconKey} title={t.name} subtitle={`Nivel ${t.level} • ${t.type}`} effect={t.desc} />
                           ))}
                       </div>
                    </div>

                    {/* Attunement */}
                    {character.charClass === 'Shaman' && character.level >= 2 && character.classChoices?.shamanAttunement && (
                       <div className="bg-[#1e232d] p-5 rounded-lg border border-[#2d323d] shadow-lg group relative overflow-hidden">
                          {(() => {
                              const att = attunementsDatabase[character.classChoices.shamanAttunement as keyof typeof attunementsDatabase];
                              if (!att) return null;
                              return (
                                 <>
                                  <div className="absolute -top-10 -right-10 opacity-5 pointer-events-none transition-transform duration-700 group-hover:scale-110">
                                     <img src={getIconUrl(att.iconKey)} alt={att.name} className="w-48 h-48 blur-sm grayscale opacity-30 mix-blend-screen" />
                                  </div>
                                  <div className="relative z-10 flex flex-col gap-4">
                                    <div className="flex items-center gap-3 border-b border-[#2d323d] pb-3">
                                       <img src={getIconUrl(att.iconKey)} alt={att.name} onError={(e) => { (e.target as HTMLImageElement).src = 'https://wow.zamimg.com/images/wow/icons/large/inv_misc_questionmark.jpg'; }} className="w-12 h-12 rounded border border-orange-500/50 shadow-[0_0_15px_rgba(249,115,22,0.2)]" />
                                       <div>
                                          <span className="text-[10px] text-orange-400 uppercase font-black tracking-widest block mb-0.5">Sintonización Elemental (Nivel 2)</span>
                                          <h4 className="text-lg font-bold text-white tracking-wide">{att.name}</h4>
                                       </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                       <ActionCard iconKey={att.iconKey} title="Beneficio Pasivo" effect={att.passive} />
                                       <ActionCard iconKey={att.totemPower.iconKey} title={`Poder de Tótem: ${att.totemPower.name}`} effect={att.totemPower.desc} />
                                       {character.level >= 9 && (
                                          <ActionCard iconKey={att.iconKey} title="Resistencia Despertada" subtitle="Mejora de Nivel 9" effect={att.resistance} />
                                       )}
                                    </div>
                                  </div>
                                 </>
                              )
                          })()}
                       </div>
                    )}

                    {/* Binding */}
                    {character.charClass === 'Shaman' && character.level >= 3 && character.classChoices?.shamanBinding && (
                       <div className="bg-[#1e232d] p-5 rounded-lg border border-[#2d323d] shadow-lg">
                          {(() => {
                             const binding = bindingsDatabase[character.classChoices.shamanBinding as keyof typeof bindingsDatabase];
                             if (!binding) return null;
                             return (
                                <>
                                  <div className="flex items-center gap-3 mb-4 border-b border-[#2d323d] pb-3">
                                     <img src={getIconUrl(binding.iconKey)} alt={binding.name} onError={(e) => { (e.target as HTMLImageElement).src = 'https://wow.zamimg.com/images/wow/icons/large/inv_misc_questionmark.jpg'; }} className="w-10 h-10 rounded border border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.2)]" />
                                     <div>
                                        <span className="text-[10px] text-purple-400 uppercase font-black tracking-widest block mb-0.5">Vínculo Chamánico (Nivel 3)</span>
                                        <h4 className="text-lg font-bold text-white tracking-wide">{binding.name}</h4>
                                     </div>
                                  </div>
                                  <p className="text-xs text-[#94a3b8] mb-4 italic px-2">{binding.desc}</p>
                                  
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      {binding.traits.filter(t => t.level <= character.level).map((t, i) => (
                                          <ActionCard key={i} iconKey={t.iconKey} title={t.name} subtitle={`Nivel ${t.level}`} effect={t.desc} />
                                      ))}
                                  </div>
                                </>
                             )
                          })()}
                       </div>
                    )}
                  </div>
                )}

                {hojaTab === 'Weapon Strikes' && (
                  <div className="bg-[#1e232d] p-5 rounded-lg border border-[#2d323d] shadow-lg">
                     {character.charClass === 'Shaman' && character.level >= 3 && character.classChoices?.shamanBinding === 'Enhancement' ? (
                        <>
                          <h3 className="text-xl font-bold text-[#f3cf6d] mb-6 flex items-center gap-2 uppercase tracking-widest border-b border-[#2d323d] pb-3"><Swords size={18}/>Weapon Strikes</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {Object.entries(weaponStrikesDatabase).filter(([_, ws]) => ws.reqLevel <= character.level).map(([k, ws]) => (
                                  <ActionCard
                                     key={k}
                                     iconKey={ws.id}
                                     title={ws.name}
                                     subtitle={`Strike (Nvl ${ws.reqLevel})`}
                                     cost={`${ws.cost} MS`}
                                     usage={ws.actionType}
                                     save={ws.save}
                                     effect={ws.desc}
                                  />
                              ))}
                          </div>
                        </>
                     ) : (
                        <p className="text-[#94a3b8] italic text-sm text-center py-12">No tienes acceso a Weapon Strikes. Requiere Chamán Mejora de nivel 3 o superior.</p>
                     )}
                  </div>
                )}

                {hojaTab === 'Libro de Hechizos' && (
                  <div className="bg-[#1e232d] p-5 rounded-lg border border-[#2d323d] shadow-lg">
                     <h3 className="text-xl font-bold text-[#f3cf6d] mb-6 flex items-center gap-2 uppercase tracking-widest border-b border-[#2d323d] pb-3"><Book size={18}/>Libro de Conocimiento Mágico</h3>
                     
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                       <div className="bg-[#0c0d10] border border-[#2d323d] rounded p-4 flex flex-col items-center justify-center relative overflow-hidden">
                          <span className="text-[10px] text-[#94a3b8] uppercase font-bold tracking-widest mb-2 z-10 relative">Cantrips (Nvl 0)</span>
                          <div className="flex items-center gap-3 z-10 relative">
                            <span className="text-3xl font-black text-white">{actualCantrips}</span>
                            <span className="text-[#3f4756] text-2xl font-light">/</span>
                            <span className="text-xl font-medium text-[#94a3b8]">{expectedCantrips}</span>
                          </div>
                          {actualCantrips === expectedCantrips ? (
                             <span className="mt-2 text-[10px] font-bold tracking-widest text-[#34d399] uppercase z-10 relative">Pass</span>
                          ) : (
                             <span className="mt-2 text-[10px] font-bold tracking-widest text-red-400 uppercase z-10 relative">Incompleto</span>
                          )}
                          <button onClick={() => setIsLearningSpell('cantrip')} disabled={actualCantrips >= expectedCantrips} className="mt-3 px-3 py-1 text-[10px] border border-[#d4af37] text-[#d4af37] rounded hover:bg-[#d4af37] hover:text-black font-bold uppercase transition-colors z-10 relative disabled:opacity-50 disabled:cursor-not-allowed">Aprender Cantrip</button>
                       </div>
                       <div className="bg-[#0c0d10] border border-[#2d323d] rounded p-4 flex flex-col items-center justify-center relative overflow-hidden">
                          <span className="text-[10px] text-[#94a3b8] uppercase font-bold tracking-widest mb-2 z-10 relative">Hechizos (Nvl 1+)</span>
                          <div className="flex items-center gap-3 z-10 relative">
                            <span className="text-3xl font-black text-white">{actualSpells}</span>
                            <span className="text-[#3f4756] text-2xl font-light">/</span>
                            <span className="text-xl font-medium text-[#94a3b8]">{expectedSpells}</span>
                          </div>
                          {bindingSpellsObjs.length > 0 && (
                            <span className="text-[10px] font-bold tracking-widest text-[#60a5fa] uppercase z-10 relative mt-1">
                               + {bindingSpellsObjs.length} Bonus
                            </span>
                          )}
                          {actualSpells === expectedSpells ? (
                             <span className="mt-2 text-[10px] font-bold tracking-widest text-[#34d399] uppercase z-10 relative">Pass</span>
                          ) : (
                             <span className="mt-2 text-[10px] font-bold tracking-widest text-red-400 uppercase z-10 relative">Incompleto</span>
                          )}
                          <button onClick={() => setIsLearningSpell('spell')} disabled={actualSpells >= expectedSpells} className="mt-3 px-3 py-1 text-[10px] border border-[#d4af37] text-[#d4af37] rounded hover:bg-[#d4af37] hover:text-black font-bold uppercase transition-colors z-10 relative disabled:opacity-50 disabled:cursor-not-allowed">Aprender Hechizo</button>
                       </div>
                     </div>

                     {isLearningSpell ? (
                        <div className="animate-in fade-in slide-in-from-top-4 duration-300">
                           <div className="flex justify-between items-center mb-6">
                              <h4 className="text-sm font-bold text-[#d4af37] uppercase tracking-widest flex items-center gap-2">
                                 <Sparkles size={16}/> Aprender nuevo {isLearningSpell === 'cantrip' ? 'Cantrip' : 'Hechizo'}
                              </h4>
                              <button onClick={() => setIsLearningSpell(false)} className="text-xs font-bold text-red-400 uppercase hover:text-red-300 transition-colors">Cancelar</button>
                           </div>
                           
                           {/* Filters */}
                           <div className="flex flex-wrap gap-2 mb-6 border-b border-[#2d323d] pb-4">
                               {isLearningSpell === 'spell' && (
                                   <select 
                                      value={spellFilterLevel} 
                                      onChange={e => setSpellFilterLevel(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                                      className="bg-[#0c0d10] border border-[#2d323d] text-xs text-[#d1d5db] font-bold p-2 hover:border-[#3f4756] uppercase tracking-wider rounded focus:outline-none"
                                   >
                                      <option value="all">Cualquier Nivel</option>
                                      {[1,2,3,4,5,6,7,8,9].map(n => <option key={n} value={n}>Nivel {n}</option>)}
                                   </select>
                               )}
                               <select 
                                  value={spellFilterSchool} 
                                  onChange={e => setSpellFilterSchool(e.target.value)}
                                  className="bg-[#0c0d10] border border-[#2d323d] text-xs text-[#d1d5db] font-bold p-2 hover:border-[#3f4756] uppercase tracking-wider rounded focus:outline-none"
                               >
                                  <option value="all">Todas las Escuelas</option>
                                  <option value="Evocación">Evocación</option>
                                  <option value="Abjuración">Abjuración</option>
                                  <option value="Transmutación">Transmutación</option>
                                  <option value="Conjuración">Conjuración</option>
                                  <option value="Adivinación">Adivinación</option>
                               </select>
                               <select 
                                  value={spellSort} 
                                  onChange={e => setSpellSort(e.target.value as 'level' | 'name')}
                                  className="bg-[#0c0d10] border border-[#2d323d] text-xs text-[#d1d5db] font-bold p-2 hover:border-[#3f4756] uppercase tracking-wider rounded focus:outline-none ml-auto"
                               >
                                  <option value="level">Ordenar por Nivel</option>
                                  <option value="name">Ordenar por Nombre</option>
                               </select>
                           </div>

                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {(() => {
                                 const maxSpellLevel = character.resources?.spellSlots ? Math.max(...Object.keys(character.resources.spellSlots).map(Number).filter(k => character.resources!.spellSlots![k].max > 0), 0) : 0;
                                 let availableSpells = Object.values(spellsDatabase).filter(s => {
                                    if (knownSpellKeys.includes(s.id)) return false;
                                    if (bindingSpellsObjs.some(bs => bs.id === s.id)) return false;

                                    if (isLearningSpell === 'cantrip') {
                                       if (s.level !== 0) return false;
                                    } else {
                                       if (s.level <= 0 || s.level > Math.max(1, maxSpellLevel)) return false;
                                       if (spellFilterLevel !== 'all' && s.level !== spellFilterLevel) return false;
                                    }
                                    
                                    if (spellFilterSchool !== 'all' && !s.school.includes(spellFilterSchool)) return false;
                                    
                                    return true;
                                 });

                                 availableSpells.sort((a, b) => {
                                    if (spellSort === 'level') {
                                        if (a.level !== b.level) return a.level - b.level;
                                        return a.name.localeCompare(b.name);
                                    }
                                    return a.name.localeCompare(b.name);
                                 });

                                 if (availableSpells.length === 0) return <p className="text-sm text-[#94a3b8] italic col-span-full">No hay hechizos disponibles con estos filtros.</p>;

                                 if (spellSort === 'level') {
                                     const groupedSpells = availableSpells.reduce((acc, spell) => {
                                         if (!acc[spell.level]) acc[spell.level] = [];
                                         acc[spell.level].push(spell);
                                         return acc;
                                     }, {} as Record<number, typeof availableSpells>);

                                     return Object.keys(groupedSpells).map(Number).sort((a,b) => a-b).map(lvl => (
                                         <div key={`group-${lvl}`} className="col-span-full mb-2">
                                            <div className="flex items-center gap-3 mb-4 mt-2">
                                                <h5 className="text-[11px] font-black text-[#34d399] uppercase tracking-widest border-b border-[#2d323d] pb-1 flex-1">
                                                   {lvl === 0 ? 'Cantrips Conocidos (Nivel 0)' : `Hechizos de Nivel ${lvl}`}
                                                </h5>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {groupedSpells[lvl].map(spell => (
                                                    <div key={spell.id} className="relative group flex flex-col h-full">
                                                       <ActionCard
                                                          iconKey={spell.id}
                                                          title={spell.name}
                                                          subtitle={`${spell.school} • Nivel ${spell.level}`}
                                                          cost={spell.cost}
                                                          usage={spell.castTime}
                                                          range={spell.range}
                                                          duration={spell.duration}
                                                          components={spell.components}
                                                          effect={spell.desc}
                                                          scaling={(spell as any).higherLevels}
                                                       />
                                                       <div className="absolute top-4 right-4 z-20">
                                                          <button onClick={() => learnSpell(spell.id)} disabled={actualCantrips >= expectedCantrips && spell.level === 0 || actualSpells >= expectedSpells && spell.level > 0} className="bg-[#34d399] text-black px-4 py-1.5 text-[10px] font-black uppercase rounded shadow-[0_0_10px_rgba(52,211,153,0.3)] hover:bg-[#10b981] hover:scale-105 active:scale-95 transition-all outline-none border border-[#059669] disabled:opacity-50 disabled:cursor-not-allowed">Aprender</button>
                                                       </div>
                                                    </div>
                                                ))}
                                            </div>
                                         </div>
                                     ));
                                 }

                                 return availableSpells.map(spell => (
                                    <div key={spell.id} className="relative group flex flex-col h-full">
                                       <ActionCard
                                          iconKey={spell.id}
                                          title={spell.name}
                                          subtitle={`${spell.school} • Nivel ${spell.level}`}
                                          cost={spell.cost}
                                          usage={spell.castTime}
                                          range={spell.range}
                                          duration={spell.duration}
                                          components={spell.components}
                                          effect={spell.desc}
                                          scaling={(spell as any).higherLevels}
                                       />
                                                       <div className="absolute top-4 right-4 z-20">
                                                          <button onClick={() => learnSpell(spell.id)} disabled={actualCantrips >= expectedCantrips && spell.level === 0 || actualSpells >= expectedSpells && spell.level > 0} className="bg-[#34d399] text-black px-4 py-1.5 text-[10px] font-black uppercase rounded shadow-[0_0_10px_rgba(52,211,153,0.3)] hover:bg-[#10b981] hover:scale-105 active:scale-95 transition-all outline-none border border-[#059669] disabled:opacity-50 disabled:cursor-not-allowed">Aprender</button>
                                                       </div>
                                    </div>
                                 ));
                              })()}
                           </div>
                        </div>
                     ) : (
                        <>
                         {bindingSpellsObjs.length > 0 && (
                            <div className="mb-6 last:mb-0 animate-in fade-in">
                               <div className="flex items-center gap-3 mb-4">
                                  <h5 className="text-[11px] font-black text-[#d4af37] uppercase tracking-widest border-b border-[#2d323d] pb-1 flex-1">
                                     🔥 Hechizos de Vínculo — {ATTUNEMENTS.find(a => a.id === shamanAttunement)?.name}
                                  </h5>
                               </div>
                               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  {bindingSpellsObjs.map((spell) => (
                                      <div key={`binding-${spell.id}`} className="relative group">
                                         <ActionCard
                                            iconKey={spell.id}
                                            title={spell.name}
                                            subtitle={`${spell.school} • Nivel ${spell.level}`}
                                            cost={spell.cost}
                                            usage={spell.castTime}
                                            range={spell.range}
                                            duration={spell.duration}
                                            components={spell.components}
                                            effect={spell.desc}
                                            scaling={(spell as any).higherLevels}
                                         />
                                      </div>
                                  ))}
                               </div>
                            </div>
                         )}
                         {knownSpellsObjs.length === 0 ? (
                            <p className="text-center text-[#94a3b8] italic py-12">No has aprendido ningún hechizo todavía.</p>
                         ) : (
                            [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(spellLevel => {
                               const levelSpells = knownSpellsObjs.filter(s => s.level === spellLevel);
                               if (levelSpells.length === 0) return null;
                               
                               return (
                                  <div key={spellLevel} className="mb-6 last:mb-0 animate-in fade-in">
                                     <div className="flex items-center gap-3 mb-4">
                                        <h5 className="text-[11px] font-black text-[#34d399] uppercase tracking-widest border-b border-[#2d323d] pb-1 flex-1">
                                           {spellLevel === 0 ? 'Cantrips Conocidos (Nivel 0)' : `Hechizos Conocidos de Nivel ${spellLevel}`}
                                        </h5>
                                     </div>
                                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                         {levelSpells.map((spell) => (
                                             <div key={spell.id} className="relative group">
                                                <ActionCard
                                                   iconKey={spell.id}
                                                   title={spell.name}
                                                   subtitle={`${spell.school} • Nivel ${spell.level}`}
                                                   cost={spell.cost}
                                                   usage={spell.castTime}
                                                   range={spell.range}
                                                   duration={spell.duration}
                                                   components={spell.components}
                                                   effect={spell.desc}
                                                   scaling={(spell as any).higherLevels}
                                                />
                                                <button onClick={() => forgetSpell(spell.id)} className="absolute top-2 right-2 text-[10px] bg-[#7f1d1d] hover:bg-[#991b1b] text-white border border-[#dc2626] px-2 py-0.5 rounded uppercase font-bold transition-all shadow-md z-20">Olvidar</button>
                                             </div>
                                         ))}
                                     </div>
                                  </div>
                               );
                           })
                        )}
                        </>
                     )}
                  </div>
                )}

             </div>
          </div>
        )}

        {/* Mochila Tab */}
        {activeTab === 'mochila' && (
          <div className="flex flex-col xl:flex-row gap-6 h-full max-w-6xl mx-auto w-full relative">
            
            {/* Tooltip Overlay (Desktop) */}
            {hoveredItem && (
               <div 
                  className="fixed pointer-events-none z-50 bg-[#0c0d10] border border-[#3f4756] rounded shadow-2xl p-3 w-64 text-sm"
                  style={{ top: hoveredItem.y + 15, left: hoveredItem.x + 15 }}
               >
                  <div className={`font-bold ${getRarityColor(hoveredItem.item.rarity)}`}>{hoveredItem.item.name}</div>
                  <div className="text-[#e2e8f0] text-[10px] uppercase font-bold tracking-wider mt-1">
                     {hoveredItem.item.itemType === 'accessory' ? 'Accesorio' : hoveredItem.item.itemType === 'armor' ? 'Pieza de armadura' : hoveredItem.item.itemType === 'weapon' ? 'Arma' : hoveredItem.item.itemType}
                     {hoveredItem.item.itemType === 'weapon' && (() => {
                        const wItem = hoveredItem.item as import('../types').WeaponItem;
                        const wFamilyNames: Record<string, string> = {
                           dagger: 'Daga', oneHandSword: 'Espada 1M', twoHandSword: 'Espada 2M',
                           oneHandAxe: 'Hacha 1M', twoHandAxe: 'Hacha 2M', oneHandMace: 'Maza 1M',
                           twoHandMace: 'Maza 2M', staff: 'Bastón', polearm: 'Arma de asta',
                           fistWeapon: 'Arma de puño', bow: 'Arco', crossbow: 'Ballesta',
                           gun: 'Arma de fuego', thrown: 'Arrojadiza', wand: 'Varita'
                        };
                        const wName = wFamilyNames[wItem.weaponFamily] || wItem.weaponFamily;
                        let handStr = '';
                        if (wItem.handedness === 'twoHand' && !wItem.weaponRangeType) handStr = ' - Dos manos';
                        if (wItem.handedness === 'oneHand' && !wItem.weaponRangeType) handStr = ' - Una mano';
                        if (wItem.handedness === 'ranged' || wItem.weaponRangeType) handStr = ` - A distancia`;
                        return ` - ${wName}${handStr}`;
                     })()}
                     {hoveredItem.item.itemType === 'armor' && ` - ${{ cloth: 'Tela', leather: 'Cuero', mail: 'Malla', plate: 'Placas' }[(hoveredItem.item as import('../types').ArmorItem).armorFamily] || (hoveredItem.item as import('../types').ArmorItem).armorFamily}`}
                  </div>
                  <div className="text-[#e2e8f0] text-xs mt-1 mb-2 leading-snug">{hoveredItem.item.shortDescription}</div>
                  
                  {hoveredItem.item.flavorDescription && <div className="text-[#d4af37] text-xs mt-1 italic leading-snug leading-[1.3] mb-2">{hoveredItem.item.flavorDescription}</div>}
                  
                  {hoveredItem.item.mechanicalDescription && <div className="text-[#94a3b8] text-xs font-mono leading-snug bg-black/30 p-1.5 rounded mb-2">{hoveredItem.item.mechanicalDescription}</div>}

                  {hoveredItem.item.itemType === 'weapon' && (hoveredItem.item as import('../types').WeaponItem).weaponRangeType && (
                     <div className="text-[#34d399] font-mono text-[10px] mt-1 bg-[#34d399]/10 border border-[#34d399]/20 p-1 rounded">
                        Daño: {(hoveredItem.item as import('../types').WeaponItem).damageDice} {(hoveredItem.item as import('../types').WeaponItem).damageType}<br/>
                        Munición requerida: { (hoveredItem.item as import('../types').WeaponItem).ammoTypeRequired === 'arrow' ? 'Flechas' : (hoveredItem.item as import('../types').WeaponItem).ammoTypeRequired === 'bolt' ? 'Virotes' : (hoveredItem.item as import('../types').WeaponItem).ammoTypeRequired === 'bullet' ? 'Balas' : 'Ninguna' }
                     </div>
                  )}

                  {hoveredItem.item.itemType === 'ammo' && (
                     <div className="text-[#34d399] font-mono text-[10px] mt-1 bg-[#34d399]/10 border border-[#34d399]/20 p-1 rounded">
                        Compatible con: { (hoveredItem.item as import('../types').AmmoItem).ammoType === 'arrow' ? 'Arcos' : (hoveredItem.item as import('../types').AmmoItem).ammoType === 'bolt' ? 'Ballestas' : (hoveredItem.item as import('../types').AmmoItem).ammoType === 'bullet' ? 'Armas de fuego' : 'Desconocido' }
                     </div>
                  )}

                  {(() => {
                     if (hoveredItem.item.itemType === 'armor' || hoveredItem.item.itemType === 'shield' || hoveredItem.item.itemType === 'weapon') {
                        const prof = canEquipItemByProficiency(hoveredItem.item, character);
                        if (prof.canEquip) {
                           return <div className="text-emerald-400 text-[10px] font-bold mt-1">✓ Utilizable por tu clase</div>;
                        } else {
                           return <div className="text-red-500 text-[10px] font-bold mt-1">✗ {prof.reason}</div>;
                        }
                     }
                     return null;
                  })()}

                  {(hoveredItem.item.itemType === 'armor' || hoveredItem.item.itemType === 'shield') && (
                     <div className="text-[#34d399] font-mono text-[10px] mt-1 bg-[#34d399]/10 border border-[#34d399]/20 p-1 rounded">
                        {getArmorPreview((hoveredItem.item as import('../types').ArmorItem | import('../types').ShieldItem), character).readableText}
                     </div>
                  )}
                  
                  {hoveredItem.item.sellValue > 0 && <div className="text-white mt-1 pt-2 border-t border-white/5 flex items-center justify-end gap-1 text-[10px]">Valor: {hoveredItem.item.sellValue} <Coins size={10} className="text-yellow-500 mb-[1px]"/></div>}
               </div>
            )}

            {/* Modal Overlay (Mobile/Touch) */}
            {selectedItem && (
               <div className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-4" onClick={() => setSelectedItem(null)}>
                  <div className="bg-[#161920] border border-[#3f4756] w-full max-w-sm rounded-xl p-5 relative" onClick={e => e.stopPropagation()}>
                     <button onClick={() => setSelectedItem(null)} className="absolute top-3 right-3 text-[#94a3b8] hover:text-white">✕</button>
                     <div className="flex gap-4 items-start mb-4">
                        <div className={`w-16 h-16 bg-[#0c0d10] border ${getRarityBorder(selectedItem.item.rarity)} rounded shrink-0 bg-cover bg-center`} style={{ backgroundImage: `url(${getIconUrl(selectedItem.item.iconKey)})` }}></div>
                        <div>
                           <div className={`font-bold text-lg leading-tight ${getRarityColor(selectedItem.item.rarity)}`}>{selectedItem.item.name}</div>
                           <div className="text-[#94a3b8] text-sm uppercase tracking-wider font-bold mt-1">
                              {selectedItem.item.itemType === 'accessory' ? 'Accesorio' : selectedItem.item.itemType === 'armor' ? 'Pieza de armadura' : selectedItem.item.itemType === 'weapon' ? 'Arma' : selectedItem.item.itemType}
                              {selectedItem.item.itemType === 'weapon' && (() => {
                                 const wItem = selectedItem.item as import('../types').WeaponItem;
                                 const wFamilyNames: Record<string, string> = {
                                    dagger: 'Daga', oneHandSword: 'Espada 1M', twoHandSword: 'Espada 2M',
                                    oneHandAxe: 'Hacha 1M', twoHandAxe: 'Hacha 2M', oneHandMace: 'Maza 1M',
                                    twoHandMace: 'Maza 2M', staff: 'Bastón', polearm: 'Arma de asta',
                                    fistWeapon: 'Arma de puño', bow: 'Arco', crossbow: 'Ballesta',
                                    gun: 'Arma de fuego', thrown: 'Arrojadiza', wand: 'Varita'
                                 };
                                 const wName = wFamilyNames[wItem.weaponFamily] || wItem.weaponFamily;
                                 let handStr = '';
                                 if (wItem.handedness === 'twoHand' && !wItem.weaponRangeType) handStr = ' - Dos manos';
                                 if (wItem.handedness === 'oneHand' && !wItem.weaponRangeType) handStr = ' - Una mano';
                                 if (wItem.handedness === 'ranged' || wItem.weaponRangeType) handStr = ` - A distancia`;
                                 return ` - ${wName}${handStr}`;
                              })()}
                              {selectedItem.item.itemType === 'armor' && ` - ${{ cloth: 'Tela', leather: 'Cuero', mail: 'Malla', plate: 'Placas' }[(selectedItem.item as import('../types').ArmorItem).armorFamily] || (selectedItem.item as import('../types').ArmorItem).armorFamily}`}
                           </div>
                        </div>
                     </div>
                     <div className="bg-[#0c0d10] p-3 rounded mb-4 text-sm text-[#e2e8f0] space-y-2">
                        <div className="leading-snug">{selectedItem.item.shortDescription}</div>
                        {selectedItem.item.flavorDescription && <div className="text-[#d4af37] italic leading-snug">{selectedItem.item.flavorDescription}</div>}
                        {selectedItem.item.mechanicalDescription && <div className="text-[#94a3b8] font-mono text-xs bg-black/40 p-2 rounded">{selectedItem.item.mechanicalDescription}</div>}
                        
                        {selectedItem.item.itemType === 'weapon' && (selectedItem.item as import('../types').WeaponItem).weaponRangeType && (
                           <div className="text-[#34d399] font-mono text-xs mt-2 bg-[#34d399]/10 border border-[#34d399]/20 p-2 rounded">
                              Daño: {(selectedItem.item as import('../types').WeaponItem).damageDice} {(selectedItem.item as import('../types').WeaponItem).damageType}<br/>
                              Munición requerida: { (selectedItem.item as import('../types').WeaponItem).ammoTypeRequired === 'arrow' ? 'Flechas' : (selectedItem.item as import('../types').WeaponItem).ammoTypeRequired === 'bolt' ? 'Virotes' : (selectedItem.item as import('../types').WeaponItem).ammoTypeRequired === 'bullet' ? 'Balas' : 'Ninguna' }
                           </div>
                        )}

                        {selectedItem.item.itemType === 'ammo' && (
                           <div className="text-[#34d399] font-mono text-xs mt-2 bg-[#34d399]/10 border border-[#34d399]/20 p-2 rounded">
                              Compatible con: { (selectedItem.item as import('../types').AmmoItem).ammoType === 'arrow' ? 'Arcos' : (selectedItem.item as import('../types').AmmoItem).ammoType === 'bolt' ? 'Ballestas' : (selectedItem.item as import('../types').AmmoItem).ammoType === 'bullet' ? 'Armas de fuego' : 'Desconocido' }
                           </div>
                        )}
                        
                        {(() => {
                           if (selectedItem.item.itemType === 'armor' || selectedItem.item.itemType === 'shield' || selectedItem.item.itemType === 'weapon') {
                              const prof = canEquipItemByProficiency(selectedItem.item, character);
                              if (prof.canEquip) {
                                 return <div className="text-emerald-400 text-xs font-bold mt-1">✓ Utilizable por tu clase</div>;
                              } else {
                                 return <div className="text-red-500 text-xs font-bold mt-1">✗ {prof.reason}</div>;
                              }
                           }
                           return null;
                        })()}

                        {(selectedItem.item.itemType === 'armor' || selectedItem.item.itemType === 'shield') && (
                           <div className="text-[#34d399] font-mono text-xs mt-2 bg-[#34d399]/10 border border-[#34d399]/20 p-2 rounded">
                              {getArmorPreview((selectedItem.item as import('../types').ArmorItem | import('../types').ShieldItem), character).readableText}
                           </div>
                        )}

                        {selectedItem.item.sellValue > 0 && <div className="text-right text-xs pt-2 border-t border-white/5 flex justify-end items-center gap-1">Valor Venta: {selectedItem.item.sellValue} <Coins size={10} className="text-yellow-500"/></div>}
                     </div>
                     <div className="grid grid-cols-2 gap-2">
                        {selectedItem.actionType === 'equipment' && (
                           <button onClick={() => { setCharacter(unequipItem(character, selectedItem.eqSlot!)); setSelectedItem(null); }} className="col-span-2 bg-red-900/80 hover:bg-red-700 text-white py-2 rounded font-bold transition-colors">Desequipar</button>
                        )}
                        {selectedItem.actionType === 'inventory' && (
                           <>
                              {selectedItem.item.itemType === 'consumable' && (
                                 <button onClick={() => { setCharacter(useConsumable(character, selectedItem.slotIndex!)); setSelectedItem(null); }} className="col-span-2 bg-[#059669] hover:bg-[#10b981] text-white py-2 rounded font-bold transition-colors">Usar</button>
                              )}
                              {selectedItem.item.itemType === 'armor' && (
                                 <button onClick={() => { setCharacter(equipItem(character, selectedItem.slotIndex!, (selectedItem.item as import('../types').ArmorItem).compatibleSlots[0])); setSelectedItem(null); }} className="col-span-2 bg-[#2563eb] hover:bg-[#3b82f6] text-white py-2 rounded font-bold transition-colors">Equipar</button>
                              )}
                              {selectedItem.item.itemType === 'accessory' && (
                                 <div className="col-span-2 grid grid-cols-2 gap-2">
                                    {(selectedItem.item as import('../types').AccessoryItem).compatibleSlots.map(slot => (
                                       <button key={slot} onClick={() => { setCharacter(equipItem(character, selectedItem.slotIndex!, slot)); setSelectedItem(null); }} className="bg-[#2563eb] hover:bg-[#3b82f6] text-white py-2 rounded font-bold transition-colors">
                                          {slot}
                                       </button>
                                    ))}
                                 </div>
                              )}
                              {selectedItem.item.itemType === 'weapon' && (
                                 <>
                                    {(selectedItem.item as import('../types').WeaponItem).compatibleSlots.includes('MainHand') ? (
                                       <button onClick={() => { setCharacter(equipItem(character, selectedItem.slotIndex!, 'MainHand')); setSelectedItem(null); }} className={`${(selectedItem.item as import('../types').WeaponItem).compatibleSlots.length === 1 ? 'col-span-2 ' : ''}bg-[#2563eb] hover:bg-[#3b82f6] text-white py-2 rounded font-bold transition-colors`}>Main Hand</button>
                                    ) : null}
                                    {(selectedItem.item as import('../types').WeaponItem).compatibleSlots.includes('OffHand') ? (
                                       <button onClick={() => { setCharacter(equipItem(character, selectedItem.slotIndex!, 'OffHand')); setSelectedItem(null); }} className={`${(selectedItem.item as import('../types').WeaponItem).compatibleSlots.length === 1 ? 'col-span-2 ' : ''}bg-[#2563eb] hover:bg-[#3b82f6] text-white py-2 rounded font-bold transition-colors`}>Off Hand</button>
                                    ) : null}
                                    {(selectedItem.item as import('../types').WeaponItem).compatibleSlots.includes('Ranged') ? (
                                       <button onClick={() => { setCharacter(equipItem(character, selectedItem.slotIndex!, 'Ranged')); setSelectedItem(null); }} className="col-span-2 bg-[#2563eb] hover:bg-[#3b82f6] text-white py-2 rounded font-bold transition-colors">Ranged</button>
                                    ) : null}
                                 </>
                              )}
                              {selectedItem.item.itemType === 'shield' && (
                                 <button onClick={() => { setCharacter(equipItem(character, selectedItem.slotIndex!, 'OffHand')); setSelectedItem(null); }} className="col-span-2 bg-[#2563eb] hover:bg-[#3b82f6] text-white py-2 rounded font-bold transition-colors">Equipar (Off Hand)</button>
                              )}
                              {selectedItem.item.itemType === 'ammo' && (
                                 <button disabled className="col-span-2 bg-[#1e232d] text-[#64748b] border border-[#2d323d] py-2 rounded font-bold cursor-not-allowed">Munición: no equipable</button>
                              )}
                           </>
                        )}
                     </div>
                  </div>
               </div>
            )}

            {/* Paperdoll (Equipment) */}
            <div className="bg-[#161920] border border-[#2d323d] rounded-xl p-6 shadow-xl flex-1 flex flex-col relative overflow-hidden min-h-[500px]">
              <h2 className="text-xl font-bold text-[#f3cf6d] mb-6 flex items-center gap-3 border-b border-[#2d323d] pb-2 z-10 relative"><Shield /> Personaje</h2>
              
              <div className="flex-1 flex justify-between relative z-10 pb-16">
                 {/* Left Column */}
                 <div className="flex flex-col gap-2">
                    {(['Head', 'Neck', 'Shoulders', 'Back', 'Chest', 'Wrists', 'Hands'] as import('../types').EquipmentSlot[]).map(slot => {
                       const itemId = character.equipment?.[slot as import('../types').EquipmentSlot];
                       const item = itemId ? itemsDatabase[itemId] : null;
                       const rB = getRarityBorder(item?.rarity);
                       return (
                          <div key={slot} 
                             onMouseEnter={e => item && setHoveredItem({ item, actionType: 'equipment', eqSlot: slot, x: e.clientX, y: e.clientY })}
                             onMouseLeave={() => setHoveredItem(null)}
                             onClick={() => item && setSelectedItem({ item, actionType: 'equipment', eqSlot: slot })}
                             className={`w-12 h-12 bg-[#0c0d10] border ${rB} rounded shadow-inner flex items-center justify-center cursor-pointer hover:border-[#f3cf6d] transition-colors relative group`}
                          >
                             {item ? (
                                <div className="absolute inset-0 bg-cover bg-center m-0.5 rounded-sm" style={{ backgroundImage: `url(${getIconUrl(item.iconKey)})` }}></div>
                             ) : (
                                <span className="text-[9px] uppercase text-[#3f4756] font-black">{slot.substring(0,4)}</span>
                             )}
                          </div>
                       )
                    })}
                 </div>

                 {/* Center Silhouette */}
                 <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                    <img src="https://wow.zamimg.com/images/wow/icons/large/class_shaman.jpg" alt="Silueta" className="w-64 h-64 object-contain mix-blend-screen scale-150 blur-[2px]" />
                 </div>

                 {/* Right Column */}
                 <div className="flex flex-col gap-2 items-end">
                    {(['Waist', 'Legs', 'Feet', 'Ring1', 'Ring2', 'Trinket1', 'Trinket2', 'Ranged'] as import('../types').EquipmentSlot[]).map(slot => {
                       const itemId = character.equipment?.[slot as import('../types').EquipmentSlot];
                       const item = itemId ? itemsDatabase[itemId] : null;
                       const rB = getRarityBorder(item?.rarity);
                       return (
                          <div key={slot} 
                             onMouseEnter={e => item && setHoveredItem({ item, actionType: 'equipment', eqSlot: slot, x: e.clientX, y: e.clientY })}
                             onMouseLeave={() => setHoveredItem(null)}
                             onClick={() => item && setSelectedItem({ item, actionType: 'equipment', eqSlot: slot })}
                             className={`w-12 h-12 bg-[#0c0d10] border ${rB} rounded shadow-inner flex items-center justify-center cursor-pointer hover:border-[#f3cf6d] transition-colors relative group`}
                          >
                             {item ? (
                                <div className="absolute inset-0 bg-cover bg-center m-0.5 rounded-sm" style={{ backgroundImage: `url(${getIconUrl(item.iconKey)})` }}></div>
                             ) : (
                                <span className="text-[9px] uppercase text-[#3f4756] font-black">{slot.substring(0,4)}</span>
                             )}
                          </div>
                       )
                    })}
                 </div>
              </div>

              {/* Bottom Weapons */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-4 z-10">
                  <div className="flex items-center gap-2 flex-col">
                     <span className="text-[10px] text-[#94a3b8] uppercase font-bold tracking-wider">Main Hand</span>
                     {(() => {
                        const slot = 'MainHand' as import('../types').EquipmentSlot;
                        const itemId = character.equipment?.[slot];
                        const item = itemId ? itemsDatabase[itemId] : null;
                        const rB = getRarityBorder(item?.rarity);
                        return (
                           <div 
                              onMouseEnter={e => item && setHoveredItem({ item, actionType: 'equipment', eqSlot: slot, x: e.clientX, y: e.clientY })}
                              onMouseLeave={() => setHoveredItem(null)}
                              onClick={() => item && setSelectedItem({ item, actionType: 'equipment', eqSlot: slot })}
                              className={`w-14 h-14 bg-[#0c0d10] border ${rB} rounded flex shadow-inner cursor-pointer hover:border-[#f3cf6d] transition-colors relative group`}
                           >
                              {item ? (
                                 <div className="absolute inset-0 bg-cover bg-center m-0.5 rounded-sm" style={{ backgroundImage: `url(${getIconUrl(item.iconKey)})` }}></div>
                              ) : null}
                           </div>
                        )
                     })()}
                  </div>
                  <div className="flex items-center gap-2 flex-col">
                     <span className="text-[10px] text-[#94a3b8] uppercase font-bold tracking-wider">Off Hand</span>
                     {(() => {
                        const mhSlot = 'MainHand' as import('../types').EquipmentSlot;
                        const mhItemId = character.equipment?.[mhSlot];
                        const mhItem = mhItemId ? itemsDatabase[mhItemId] : null;
                        const isMainHand2H = mhItem?.itemType === 'weapon' && (mhItem as import('../types').WeaponItem).handedness === 'twoHand';

                        const slot = 'OffHand' as import('../types').EquipmentSlot;
                        const itemId = character.equipment?.[slot];
                        const item = itemId ? itemsDatabase[itemId] : null;
                        
                        if (isMainHand2H) {
                           return (
                              <div className="w-14 h-14 bg-[#0c0d10] border border-red-900/50 rounded flex shadow-inner relative opacity-50 cursor-not-allowed items-center justify-center">
                                 <div className="text-red-900/50 font-bold text-2xl">X</div>
                              </div>
                           )
                        }

                        const rB = getRarityBorder(item?.rarity);
                        return (
                           <div 
                              onMouseEnter={e => item && setHoveredItem({ item, actionType: 'equipment', eqSlot: slot, x: e.clientX, y: e.clientY })}
                              onMouseLeave={() => setHoveredItem(null)}
                              onClick={() => item && setSelectedItem({ item, actionType: 'equipment', eqSlot: slot })}
                              className={`w-14 h-14 bg-[#0c0d10] border ${rB} rounded flex shadow-inner cursor-pointer hover:border-[#f3cf6d] transition-colors relative group`}
                           >
                              {item ? (
                                 <div className="absolute inset-0 bg-cover bg-center m-0.5 rounded-sm" style={{ backgroundImage: `url(${getIconUrl(item.iconKey)})` }}></div>
                              ) : null}
                           </div>
                        )
                     })()}
                  </div>
              </div>
            </div>

            {/* Bag (Inventory) */}
            <div className="bg-[#161920] border border-[#2d323d] rounded-xl p-6 shadow-xl xl:w-[420px] flex flex-col shrink-0 overflow-y-auto">
              <h2 className="text-xl font-bold text-[#f3cf6d] mb-6 flex items-center gap-3 border-b border-[#2d323d] pb-2"><Backpack /> Mochila</h2>
              
              {/* Currency */}
              <div className="bg-[#0c0d10] p-3 rounded border border-[#2d323d] mb-6 flex justify-end gap-4 text-sm font-bold shadow-inner">
                 <span className="text-white flex items-center gap-1">{character.inventory?.currency.gold || 0} <Coins size={14} className="text-yellow-500"/></span>
                 <span className="text-white flex items-center gap-1">{character.inventory?.currency.silver || 0} <Coins size={14} className="text-gray-400"/></span>
                 <span className="text-white flex items-center gap-1">{character.inventory?.currency.copper || 0} <Coins size={14} className="text-amber-700"/></span>
              </div>

              {/* Slots Grid */}
              <div className="grid grid-cols-4 gap-2 bg-[#0c0d10] p-4 rounded border border-[#2d323d] flex-fit shadow-inner min-h-[300px] content-start">
                 {character.inventory?.slots.map((slot, idx) => {
                    const item = slot.itemId ? itemsDatabase[slot.itemId] : null;

                    return (
                        <div key={idx} 
                           onMouseEnter={e => item && setHoveredItem({ item, actionType: 'inventory', slotIndex: idx, x: e.clientX, y: e.clientY })}
                           onMouseLeave={() => setHoveredItem(null)}
                           onClick={() => item && setSelectedItem({ item, actionType: 'inventory', slotIndex: idx })}
                           className={`relative group w-full pt-[100%] bg-[#1e232d] shadow-inner rounded border ${getRarityBorder(item?.rarity)} hover:border-[#f3cf6d] transition-colors cursor-pointer overflow-hidden`}
                        >
                           <div className="absolute inset-0 p-0.5 flex items-center justify-center">
                              {item ? (
                                  <div className="w-full h-full bg-cover bg-center rounded-sm" style={{ backgroundImage: `url(${getIconUrl(item.iconKey)})` }}>
                                     {slot.quantity > 1 && (
                                        <span className="absolute bottom-0 right-1 text-[11px] font-black text-white outline-text tracking-tighter" style={{ textShadow: '1px 1px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000' }}>
                                           {slot.quantity}
                                        </span>
                                     )}
                                  </div>
                              ) : (
                                  <span className="text-[#3f4756] text-xs font-bold">{idx + 1}</span>
                              )}
                           </div>
                        </div>
                    );
                 })}
              </div>
            </div>
          </div>
        )}

        {/* Atlas Tab */}
        {activeTab === 'atlas' && (
           <AtlasPanel 
              character={character} 
              onUpdateCharacter={setCharacter} 
              onSystemMessage={(msg) => setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'system', content: msg, timestamp: new Date().toISOString() }])}
              onInitiateTravel={handleInitiateTravel}
           />
        )}

        {/* Codex Tab */}
        {activeTab === 'codice' && (
          <div className="flex bg-[#161920] border border-[#2d323d] rounded-lg overflow-hidden relative shadow-2xl mx-auto w-full h-full max-w-5xl">
             <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#3b82f6] to-transparent opacity-50 z-10"></div>
             
             {/* Codex Sidebar */}
             <div className="w-48 md:w-56 bg-[#0c0d10] border-r border-[#2d323d] flex flex-col z-0 relative">
               <div className="p-4 border-b border-[#2d323d] flex items-center gap-3">
                 <Book className="text-[#60a5fa] flex-shrink-0" />
                 <div>
                    <h2 className="font-bold text-[#e2e8f0] text-sm hidden md:block">Códice</h2>
                    <p className="text-[10px] hidden md:block text-[#94a3b8] uppercase tracking-wider mt-1">Manual 5e</p>
                 </div>
               </div>
               <nav className="flex-1 p-3 space-y-2 overflow-y-auto">
                 <button onClick={() => setCodexView('oracle')} className={`w-full text-left px-3 py-2.5 rounded text-sm transition-colors uppercase tracking-wider text-[10px] md:text-xs font-bold ${codexView === 'oracle' ? 'bg-[#1e232d] text-[#60a5fa] border-l-2 border-[#3b82f6]' : 'text-[#94a3b8] hover:bg-[#1e232d] hover:text-[#d1d5db] border-l-2 border-transparent'}`}>Oráculo</button>
                 <button onClick={() => setCodexView('classes')} className={`w-full text-left px-3 py-2.5 rounded text-sm transition-colors uppercase tracking-wider text-[10px] md:text-xs font-bold ${codexView === 'classes' ? 'bg-[#1e232d] text-[#60a5fa] border-l-2 border-[#3b82f6]' : 'text-[#94a3b8] hover:bg-[#1e232d] hover:text-[#d1d5db] border-l-2 border-transparent'}`}>Clases</button>
                 <button onClick={() => setCodexView('races')} className={`w-full text-left px-3 py-2.5 rounded text-sm transition-colors uppercase tracking-wider text-[10px] md:text-xs font-bold ${codexView === 'races' ? 'bg-[#1e232d] text-[#60a5fa] border-l-2 border-[#3b82f6]' : 'text-[#94a3b8] hover:bg-[#1e232d] hover:text-[#d1d5db] border-l-2 border-transparent'}`}>Razas</button>
               </nav>
             </div>

             {/* Codex Content Area */}
             <div className="flex-1 flex flex-col overflow-hidden relative">
               {codexView === 'oracle' && (
                 <div className="flex flex-col h-full">
                   <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
                      {oracleHistory.length === 0 && (
                         <div className="text-center text-[#94a3b8] italic mt-10 text-sm">
                            Soy el oráculo. Consulta cualquier duda sobre las reglas del manual.
                         </div>
                      )}
                      {oracleHistory.map(msg => (
                        <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[85%] rounded-xl p-4 border text-sm leading-relaxed ${msg.role === 'user' ? 'bg-[#0c0d10] border-[#2d323d] text-[#d1d5db] rounded-tr-none' : 'bg-[#1e232d] border-[#2d323d] text-[#e2e8f0] rounded-tl-none shadow-lg'}`}>
                             {msg.role === 'oracle' && <div className="text-[10px] font-bold text-[#60a5fa] mb-2 uppercase tracking-wide">Oráculo</div>}
                             {msg.role === 'user' && <div className="text-[10px] font-bold text-[#94a3b8] mb-2 uppercase text-right">Tú</div>}
                             <div className="markdown-body prose prose-invert max-w-none prose-blue text-sm leading-relaxed">
                               <Markdown>{msg.content}</Markdown>
                             </div>
                          </div>
                        </div>
                      ))}
                      {isOracleLoading && (
                        <div className="flex justify-start">
                           <div className="bg-[#1e232d] border border-[#2d323d] rounded-xl rounded-tl-none p-4 text-[#94a3b8] italic text-sm animate-pulse">
                              El oráculo está buscando en el códice...
                           </div>
                        </div>
                      )}
                      <div ref={oracleEndRef} />
                   </div>
                   <div className="p-3 md:p-4 bg-[#161920] border-t border-[#2d323d]">
                     <form onSubmit={askOracle} className="relative flex items-center">
                       <input 
                         type="text" 
                         value={oracleInput}
                         onChange={e => setOracleInput(e.target.value)}
                         disabled={isOracleLoading}
                         placeholder="Ej. ¿Cómo funciona la clase de Chamán?"
                         className="w-full bg-[#0c0d10] border border-[#2d323d] rounded-full py-3 px-4 md:px-6 pr-28 text-sm text-[#d1d5db] focus:outline-none focus:border-[#3b82f6] transition-colors disabled:opacity-50 shadow-inner"
                       />
                       <div className="absolute right-2 flex gap-1">
                         <button type="submit" disabled={isOracleLoading} className="px-3 md:px-4 py-1.5 bg-[#3b82f6] text-white text-xs font-bold rounded-full hover:bg-[#60a5fa] transition-colors uppercase disabled:opacity-50 tracking-wider">
                           Consultar
                         </button>
                       </div>
                     </form>
                   </div>
                 </div>
               )}

               {codexView === 'classes' && (
                 <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
                   <h2 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#60a5fa] to-[#93c5fd] mb-6 border-b border-[#2d323d] pb-4">Clases Jugables</h2>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                      {CODEX_CLASES.map(cls => (
                        <div key={cls.id} className="bg-[#1e232d] p-5 rounded-lg border border-[#2d323d] shadow-sm hover:border-[#3b82f6]/50 transition-colors">
                           <h3 className="text-lg font-bold text-white tracking-wide">{cls.name}</h3>
                           <p className="text-[#94a3b8] text-sm mt-3 leading-relaxed">{cls.description}</p>
                        </div>
                      ))}
                   </div>
                 </div>
               )}

               {codexView === 'races' && (
                 <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
                   <h2 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#60a5fa] to-[#93c5fd] mb-6 border-b border-[#2d323d] pb-4">Razas de Azeroth</h2>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                      {CODEX_RAZAS.map(race => (
                        <div key={race.id} className="bg-[#1e232d] p-5 rounded-lg border border-[#2d323d] shadow-sm hover:border-[#3b82f6]/50 transition-colors">
                           <div className="flex justify-between items-start mb-3">
                             <h3 className="text-lg font-bold text-white tracking-wide">{race.name}</h3>
                             <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-widest border ${race.faction === 'Alianza' ? 'bg-[#3b82f6]/20 text-[#60a5fa] border-[#3b82f6]/30' : race.faction === 'Horda' ? 'bg-red-900/40 text-red-400 border-red-500/30' : 'bg-emerald-900/40 text-emerald-400 border-emerald-500/30'}`}>{race.faction}</span>
                           </div>
                           <p className="text-[#94a3b8] text-sm leading-relaxed">{race.description}</p>
                        </div>
                      ))}
                   </div>
                 </div>
               )}
             </div>
          </div>
        )}

      </main>

      {/* Shaman Attunement Selection Modal */}
      {isSelectingAttunement && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 overflow-y-auto">
          {confirmingSelection?.type === 'attunement' ? (
            <div className="bg-[#1e232d] border border-[#d4af37]/50 rounded-lg max-w-sm w-full p-6 text-center space-y-6 shadow-[0_0_50px_rgba(212,175,55,0.15)] animate-in zoom-in-95 duration-200">
               <div className="mx-auto w-16 h-16 rounded-full bg-[#161920] border-2 border-[#d4af37] flex items-center justify-center mb-4">
                  <Flame className="text-[#d4af37]" size={32} />
               </div>
               <div>
                  <h3 className="text-xl font-bold text-white mb-2">Decisión Permanente</h3>
                  <p className="text-sm text-[#94a3b8] leading-relaxed">
                     Esta elección será permanente para este personaje. No podrás cambiar tu Afinidad Elemental después. ¿Confirmar?
                  </p>
               </div>
               <div className="flex flex-col gap-3">
                  <button 
                     onClick={() => {
                        setCharacter(p => ({ ...p, classChoices: { ...p.classChoices, shamanAttunement: confirmingSelection.id } }));
                        setIsSelectingAttunement(false);
                        setConfirmingSelection(null);
                     }}
                     className="w-full bg-[#d4af37] text-black font-bold py-3 px-4 rounded uppercase tracking-wider hover:bg-[#ffe172] transition-colors"
                  >
                     Confirmar Elección
                  </button>
                  <button 
                     onClick={() => setConfirmingSelection(null)}
                     className="w-full bg-transparent text-[#94a3b8] hover:text-white font-bold py-2 px-4 uppercase tracking-wider text-sm transition-colors cursor-pointer"
                  >
                     Cancelar
                  </button>
               </div>
            </div>
          ) : (
            <div className="bg-[#161920] border border-[#2d323d] rounded-lg w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl animate-in slide-in-from-bottom-8 duration-300">
               <div className="p-6 border-b border-[#2d323d] flex justify-between items-center sticky top-0 bg-[#161920] z-10 rounded-t-lg">
                  <div>
                     <h2 className="text-2xl font-black text-[#d4af37] uppercase tracking-widest flex items-center gap-3">
                        <Sparkles /> Elegir Afinidad Elemental
                     </h2>
                     <p className="text-[#94a3b8] mt-1 text-sm">Selecciona tu conexión espiritual principal. Esta decisión determinará tus resistencias y poder de tótem.</p>
                  </div>
                  <button onClick={() => setIsSelectingAttunement(false)} className="text-[#94a3b8] hover:text-white border border-[#2d323d] hover:bg-[#1e232d] px-4 py-2 rounded text-xs font-bold uppercase transition-colors">
                     Cerrar
                  </button>
               </div>
               <div className="p-6 overflow-y-auto">
                  <div className="grid grid-cols-1 gap-6">
                     {ATTUNEMENTS.map(att => {
                        const dbInfo = attunementsDatabase[att.id as keyof typeof attunementsDatabase];
                        const bindingSpellsPreview = ELEMENTAL_BINDING_SPELLS[att.id];
                        
                        const themes: Record<string, any> = {
                           Air: {
                              theme: 'Especialista en movilidad, control de campo y evasión.',
                              playstyle: 'Ideal para jugadores que buscan dominar el viento, evitar ataques físicos y dictar el posicionamiento en combate.',
                              synEnhancement: 'Alta movilidad cuerpo a cuerpo y evasión táctica.',
                              synElemental: 'Tirador ágil con fuerte disrupción de área.',
                              synRestoration: 'Sanador inalcanzable con herramientas para reposicionar aliados.'
                           },
                           Earth: {
                              theme: 'Especialista en supervivencia, defensas extremas y control físico.',
                              playstyle: 'Ideal para jugadores que prefieren resistir embates frontales y anclar sus posiciones como muros implacables.',
                              synEnhancement: 'Tanque cuerpo a cuerpo y bloqueador de zonas.',
                              synElemental: 'Lanzador acorazado e inamovible.',
                              synRestoration: 'Soporte defensivo indestructible que protege la línea frontal.'
                           },
                           Fire: {
                              theme: 'Especialista en daño directo, agresión constante y presión ofensiva.',
                              playstyle: 'Ideal para jugadores que buscan eliminar enemigos rápidamente y potenciar ataques individuales de alto daño.',
                              synEnhancement: 'Alta explosión de daño cuerpo a cuerpo y ataques frenéticos.',
                              synElemental: 'Máximo potencial ofensivo mágico continuo.',
                              synRestoration: 'Curación agresiva con fuego de apoyo castigador.'
                           },
                           Water: {
                              theme: 'Especialista en flexibilidad continua, curación profunda y flujo mágico.',
                              playstyle: 'Ideal para jugadores tácticos que necesitan abundancia de herramientas, recursos compartidos y control del flujo del combate.',
                              synEnhancement: 'Luchador versátil con gran desgaste y supervivencia.',
                              synElemental: 'Lanzador adaptable con mayor repertorio mágico.',
                              synRestoration: 'Maestro sanador absoluto con máxima capacidad curativa.'
                           }
                        };
                        
                        const t = themes[att.id] || themes['Air'];

                        return (
                        <div key={att.id} className="bg-[#1e232d] border border-[#2d323d] rounded-lg p-6 flex flex-col hover:border-[#d4af37]/50 transition-colors shadow-lg">
                           <div className="flex items-start gap-4 mb-6 pb-6 border-b border-[#2d323d]">
                              <img src={getIconUrl(dbInfo.iconKey)} alt={att.name} className="w-16 h-16 rounded border border-[#3f4756] shadow-md" onError={e => e.currentTarget.style.display='none'} />
                              <div className="flex-1">
                                 <h3 className="text-2xl font-black text-white uppercase tracking-wider">{att.name}</h3>
                                 <p className="text-sm font-medium text-[#d4af37] italic mb-1">{t.theme}</p>
                                 <p className="text-xs text-[#94a3b8]">{t.playstyle}</p>
                              </div>
                           </div>
                           
                           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
                              {/* Beneficios */}
                              <div className="space-y-4">
                                 <h4 className="text-xs font-bold text-[#60a5fa] uppercase tracking-widest border-b border-[#2d323d] pb-2">Beneficios Base</h4>
                                 <div>
                                    <span className="text-[10px] text-[#64748b] font-bold uppercase tracking-wider block mb-1">Beneficio Pasivo</span>
                                    <p className="text-sm text-[#d1d5db]">{dbInfo.passive}</p>
                                 </div>
                                 <div className="bg-[#0c0d10] p-3 rounded border border-[#2d323d]">
                                    <span className="text-[10px] text-[#d4af37] font-bold uppercase tracking-wider block mb-1">Poder de Tótem: {dbInfo.totemPower.name}</span>
                                    <p className="text-xs text-[#94a3b8] italic">{dbInfo.totemPower.desc}</p>
                                 </div>
                                 <div>
                                    <span className="text-[10px] text-[#64748b] font-bold uppercase tracking-wider block mb-1">Poder Nivel 9</span>
                                    <p className="text-sm text-[#d1d5db]">{dbInfo.resistance}</p>
                                 </div>
                              </div>
                              
                              {/* Sinergias */}
                              <div className="space-y-4">
                                 <h4 className="text-xs font-bold text-[#34d399] uppercase tracking-widest border-b border-[#2d323d] pb-2">Sinergias de Vínculo</h4>
                                 <div>
                                    <span className="text-[10px] text-[#64748b] font-bold uppercase tracking-wider block mb-1">Con Vínculo: Mejora</span>
                                    <p className="text-xs text-[#d1d5db]">{t.synEnhancement}</p>
                                 </div>
                                 <div>
                                    <span className="text-[10px] text-[#64748b] font-bold uppercase tracking-wider block mb-1">Con Vínculo: Elemental</span>
                                    <p className="text-xs text-[#d1d5db]">{t.synElemental}</p>
                                 </div>
                                 <div>
                                    <span className="text-[10px] text-[#64748b] font-bold uppercase tracking-wider block mb-1">Con Vínculo: Restauración</span>
                                    <p className="text-xs text-[#d1d5db]">{t.synRestoration}</p>
                                 </div>
                              </div>
                              
                              {/* Vista previa Binding Spells */}
                              <div className="space-y-4">
                                 <h4 className="text-xs font-bold text-[#a78bfa] uppercase tracking-widest border-b border-[#2d323d] pb-2">Previsualización (Si eliges Elemental)</h4>
                                 {Object.entries(bindingSpellsPreview).map(([lvl, sIds]) => (
                                    <div key={lvl}>
                                       <span className="text-[10px] text-[#64748b] font-bold uppercase tracking-wider block mb-1">Al llegar a Nivel {lvl}</span>
                                       <p className="text-xs text-[#d1d5db]">
                                          {sIds.map(spellId => spellsDatabase[spellId as keyof typeof spellsDatabase]?.name || spellId).join(', ')}
                                       </p>
                                    </div>
                                 ))}
                              </div>
                           </div>
                           
                           <div className="mt-8 pt-4 border-t border-[#2d323d] flex justify-end">
                              <button 
                                 onClick={() => setConfirmingSelection({ type: 'attunement', id: att.id })}
                                 className="bg-[#161920] border border-[#d4af37]/50 text-[#d4af37] px-8 hover:bg-[#d4af37] hover:text-black py-2.5 rounded font-bold uppercase tracking-widest text-xs transition-colors"
                              >
                                 Seleccionar y Comprometer {att.name}
                              </button>
                           </div>
                        </div>
                     )})}
                  </div>
               </div>
            </div>
          )}
        </div>
      )}

      {/* Shaman Binding Selection Modal */}
      {isSelectingBinding && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 overflow-y-auto">
          {confirmingSelection?.type === 'binding' ? (
            <div className="bg-[#1e232d] border border-[#d4af37]/50 rounded-lg max-w-sm w-full p-6 text-center space-y-6 shadow-[0_0_50px_rgba(212,175,55,0.15)] animate-in zoom-in-95 duration-200">
               <div className="mx-auto w-16 h-16 rounded-full bg-[#161920] border-2 border-[#d4af37] flex items-center justify-center mb-4">
                  <Mountain className="text-[#d4af37]" size={32} />
               </div>
               <div>
                  <h3 className="text-xl font-bold text-white mb-2">Decisión Permanente</h3>
                  <p className="text-sm text-[#94a3b8] leading-relaxed">
                     Esta elección será permanente para este personaje. No podrás cambiar tu Vínculo Chamánico después. ¿Confirmar?
                  </p>
               </div>
               <div className="flex flex-col gap-3">
                  <button 
                     onClick={() => {
                        setCharacter(p => ({ ...p, classChoices: { ...p.classChoices, shamanBinding: confirmingSelection.id } }));
                        setIsSelectingBinding(false);
                        setConfirmingSelection(null);
                     }}
                     className="w-full bg-[#d4af37] text-black font-bold py-3 px-4 rounded uppercase tracking-wider hover:bg-[#ffe172] transition-colors"
                  >
                     Confirmar Elección
                  </button>
                  <button 
                     onClick={() => setConfirmingSelection(null)}
                     className="w-full bg-transparent text-[#94a3b8] hover:text-white font-bold py-2 px-4 uppercase tracking-wider text-sm transition-colors cursor-pointer"
                  >
                     Cancelar
                  </button>
               </div>
            </div>
          ) : (
            <div className="bg-[#161920] border border-[#2d323d] rounded-lg w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl animate-in slide-in-from-bottom-8 duration-300">
               <div className="p-6 border-b border-[#2d323d] flex justify-between items-center sticky top-0 bg-[#161920] z-10 rounded-t-lg">
                  <div>
                     <h2 className="text-2xl font-black text-[#d4af37] uppercase tracking-widest flex items-center gap-3">
                        <Mountain /> Elegir Vínculo Chamánico
                     </h2>
                     <p className="text-[#94a3b8] mt-1 text-sm">Elige tu especialización. Define tu rol de combate, progresión mágica y recursos.</p>
                  </div>
                  <button onClick={() => setIsSelectingBinding(false)} className="text-[#94a3b8] hover:text-white border border-[#2d323d] hover:bg-[#1e232d] px-4 py-2 rounded text-xs font-bold uppercase transition-colors">
                     Cerrar
                  </button>
               </div>
               <div className="p-6 overflow-y-auto">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                     {BINDINGS.map(bind => {
                        const dbInfo = bindingsDatabase[bind.id as keyof typeof bindingsDatabase];
                        
                        // Determinar datos variables según el vínculo
                        let isFullCaster = true;
                        let maxSlot = 'Nivel 9';
                        let specialResource = 'Ninguno';
                        let combatRole = '';
                        let roleIdeal = '';
                        
                        if (bind.id === 'Elemental') {
                           combatRole = 'Lanzador Ofensivo';
                           roleIdeal = 'Daño letal con magia elemental a distancia, control de masas y alto poder de invocación.';
                        } else if (bind.id === 'Enhancement') {
                           isFullCaster = false;
                           maxSlot = 'Nivel 5';
                           specialResource = 'Maelstrom Points';
                           combatRole = 'Combatiente Cuerpo a Cuerpo';
                           roleIdeal = 'Combinar ataques con armas infundidas y ráfagas mágicas, peleando en la línea frontal. Progresión Half Caster.';
                        } else if (bind.id === 'Restoration') {
                           combatRole = 'Sanador y Soporte';
                           roleIdeal = 'Curación poderosa, purgar enfermedades y proteger el alma de tus aliados en peligro.';
                        }

                        return (
                        <div key={bind.id} className="bg-[#1e232d] border border-[#2d323d] rounded-lg p-5 flex flex-col hover:border-[#d4af37]/50 transition-colors shadow-lg">
                           <div className="flex items-center gap-4 mb-4 border-b border-[#2d323d] pb-4">
                              <img src={getIconUrl(dbInfo?.iconKey || '')} alt={bind.name} className="w-12 h-12 rounded border border-[#3f4756] shadow-md" onError={e => e.currentTarget.style.display='none'} />
                              <div>
                                 <h3 className="text-xl font-black text-white uppercase tracking-wider">{bind.name}</h3>
                                 <p className="text-[10px] text-[#60a5fa] uppercase tracking-widest font-bold mt-1">{combatRole}</p>
                              </div>
                           </div>
                           <div className="space-y-4 flex-1">
                              <div>
                                 <p className="text-xs text-[#d1d5db] leading-relaxed italic">"{dbInfo?.desc || ''}"</p>
                              </div>
                              <div className="grid grid-cols-2 gap-2 text-xs border-t border-b border-[#2d323d] py-3">
                                 <div>
                                    <span className="text-[10px] text-[#64748b] font-bold uppercase tracking-wider block mb-1">Caster</span>
                                    <span className={isFullCaster ? 'text-purple-400 font-bold' : 'text-blue-400 font-bold'}>{isFullCaster ? 'Full Caster' : 'Half Caster'}</span>
                                 </div>
                                 <div>
                                    <span className="text-[10px] text-[#64748b] font-bold uppercase tracking-wider block mb-1">Max Slot</span>
                                    <span className="text-[#d1d5db] font-bold">{maxSlot}</span>
                                 </div>
                                 <div className="mt-1">
                                    <span className="text-[10px] text-[#64748b] font-bold uppercase tracking-wider block mb-1">Max Hechizos</span>
                                    <span className="text-[#d1d5db] font-bold">{isFullCaster ? '22 Conocidos' : '11 Conocidos'}</span>
                                 </div>
                                 <div className="mt-1">
                                    <span className="text-[10px] text-[#64748b] font-bold uppercase tracking-wider block mb-1">Recurso Especial</span>
                                    <span className={specialResource !== 'Ninguno' ? 'text-[#34d399] font-bold' : 'text-[#94a3b8]'}>{specialResource}</span>
                                 </div>
                                 {bind.id === 'Elemental' && (
                                     <div className="col-span-2 mt-1">
                                        <span className="text-[10px] text-[#a78bfa] font-bold uppercase tracking-wider block mb-1">Pasiva de Vínculo</span>
                                        <span className="text-[#d1d5db] font-bold">Hechizos Adicionales por Afinidad</span>
                                     </div>
                                 )}
                              </div>
                              <div>
                                 <span className="text-[10px] text-[#d4af37] font-bold uppercase tracking-wider block mb-2">Rasgos Principales</span>
                                 <ul className="text-xs text-[#d1d5db] space-y-1 pl-4 list-disc marker:text-[#3f4756]">
                                    {dbInfo.traits.map(t => <li key={t.name}>{t.name}</li>)}
                                 </ul>
                              </div>
                              <div className="bg-[#0c0d10] p-3 rounded border border-[#3f4756]">
                                 <span className="text-[10px] text-[#94a3b8] font-bold uppercase tracking-wider block mb-1">Ideal Para</span>
                                 <p className="text-[11px] text-[#e2e8f0] font-medium leading-relaxed">{roleIdeal}</p>
                              </div>
                           </div>
                           <div className="mt-6 pt-4 border-t border-[#2d323d]">
                              <button 
                                 onClick={() => setConfirmingSelection({ type: 'binding', id: bind.id })}
                                 className="w-full bg-[#161920] border border-[#d4af37]/50 text-[#d4af37] hover:bg-[#d4af37] hover:text-black py-2.5 rounded font-bold uppercase tracking-widest text-xs transition-colors"
                              >
                                 Seleccionar {bind.name}
                              </button>
                           </div>
                        </div>
                     )})}
                  </div>
               </div>
            </div>
          )}
        </div>
      )}
      
      {DEBUG_ITEM_BROWSER && activeTab === 'debugItems' && (
         <div className="flex-1 overflow-auto bg-[#0c0d10] p-4 md:p-8">
            <DebugItemBrowser character={character} onUpdateCharacter={setCharacter} />
         </div>
      )}

      {showApiSettings && <ApiSettingsModal onClose={() => setShowApiSettings(false)} />}
    </div>
  );
}

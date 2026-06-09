import React, { useState, useEffect } from 'react';
import { Character } from '../types';
import { ExplorationState } from '../data/world/worldTypes';
import { worldLocations, worldPois, worldRoutes, worldSegments } from '../data/world/worldDatabase';
import { getConnectedLocations, getPoisForLocation, getRouteBetween, getSegmentsForRoute, travelToLocation, discoverPoi, findRoute } from '../utils/worldUtils';
import { Map as MapIcon, Compass, MapPin, Footprints, Info, Sparkles, Navigation, Tent, Mountain, Store, Skull, Target, Pickaxe, Map, ChevronDown, ChevronRight, Activity, Moon, Sun, Users } from 'lucide-react';
import { speciesDatabase } from '../data/creatures/speciesDatabase';
import { creatureDatabase } from '../data/creatures/creatureDatabase';
import { getCreatureDisplayLevels } from '../utils/creatureLevelUtils';
import { rareSpawns } from '../data/creatures/rareSpawns';
import { eliteSpawns } from '../data/creatures/eliteSpawns';
import { bossSpawns } from '../data/creatures/bossSpawns';


interface Props {
  character: Character;
  onUpdateCharacter: (char: Character) => void;
  onSystemMessage?: (msg: string) => void;
  onInitiateTravel?: (fromId: string, toId: string) => void;
}

const getPoiIcon = (type: string) => {
   switch (type) {
      case 'camp': return <Tent size={14} className="text-orange-400" />;
      case 'cave': return <Mountain size={14} className="text-gray-400" />;
      case 'vendor': return <Store size={14} className="text-yellow-400" />;
      case 'danger': return <Skull size={14} className="text-red-400" />;
      case 'trainer': return <Target size={14} className="text-blue-400" />;
      case 'resource': return <Pickaxe size={14} className="text-green-400" />;
      case 'shrine': return <Sparkles size={14} className="text-purple-400" />;
      default: return <Map size={14} className="text-blue-300" />;
   }
};

export function AtlasPanel({ character, onUpdateCharacter, onSystemMessage, onInitiateTravel }: Props) {
  const exploration = character.exploration;

  if (!exploration) {
     return (
       <div className="flex flex-col items-center justify-center h-full text-center p-8">
          <MapIcon size={48} className="text-[#3f4756] mb-4" />
          <h2 className="text-xl font-bold text-[#94a3b8]">Diario Cartográfico Vacío</h2>
          <p className="text-[#64748b] mt-2">No tienes datos de exploración registrados.</p>
       </div>
     );
  }

  const [selectedLocationId, setSelectedLocationId] = useState<string>(exploration.currentLocationId);
  const [showDebug, setShowDebug] = useState(false);
  const [expandedRoutes, setExpandedRoutes] = useState<Record<string, boolean>>({});
  const [openAtlasCreatureId, setOpenAtlasCreatureId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedLocationId(exploration.currentLocationId);
  }, [exploration.currentLocationId]);

  const currentLocation = worldLocations[exploration.currentLocationId];

  const selectedLocation = worldLocations[selectedLocationId];

  const zoneLocations = Object.values(worldLocations).filter(l => l.zoneId === 'durotar');

  const handleTravel = (locId: string) => {
     if (onInitiateTravel) {
         onInitiateTravel(exploration.currentLocationId, locId);
     } else {
         const result = travelToLocation(exploration, locId);
         if (result.success && result.state) {
            onUpdateCharacter({
               ...character,
               exploration: result.state
            });
            setSelectedLocationId(result.state.currentLocationId);
            if (onSystemMessage) {
               onSystemMessage(`Has viajado a **${worldLocations[locId]?.name}**.`);
            }
         } else {
            alert(result.error);
         }
     }
  };

  const handleDiscoverPois = () => {
     const pois = getPoisForLocation(selectedLocationId);
     let newState = { ...exploration };
     pois.forEach(p => {
        if (!newState.discoveredPoiIds.includes(p.id)) {
           newState = discoverPoi(newState, p.id);
        }
     });
     onUpdateCharacter({
        ...character,
        exploration: newState
     });
  };

  const handleReset = () => {
     onUpdateCharacter({
        ...character,
        exploration: {
           ...exploration,
           currentLocationId: 'valle_de_los_retos'
        }
     });
     setSelectedLocationId('valle_de_los_retos');
  };

  const toggleRoute = (connId: string) => {
      setExpandedRoutes(prev => ({ ...prev, [connId]: !prev[connId] }));
  };

  const poisForSelected = selectedLocation ? getPoisForLocation(selectedLocation.id) : [];
  const discoveredPoisCount = poisForSelected.filter(p => exploration.discoveredPoiIds.includes(p.id)).length;

  // Bestiary & Ecology variables for Selected Location
  const subzoneCreatures = selectedLocation && selectedLocation.availableCreatureIds
    ? selectedLocation.availableCreatureIds.map(id => creatureDatabase[id]).filter(Boolean)
    : [];
  const commons = subzoneCreatures.filter(cv => cv.rank === 'common' || cv.rank === 'veteran');
  const rares = subzoneCreatures.filter(cv => cv.rank === 'rare');
  const elites = subzoneCreatures.filter(cv => cv.rank === 'elite');
  const bosses = subzoneCreatures.filter(cv => cv.rank === 'boss');

  const discoveredCommons = commons.filter(cv => (exploration.discoveredCreatureIds || []).includes(cv.id));
  const discoveredRares = rares.filter(cv => (exploration.discoveredCreatureIds || []).includes(cv.id));
  const discoveredElites = elites.filter(cv => (exploration.discoveredCreatureIds || []).includes(cv.id));
  const discoveredBosses = bosses.filter(cv => (exploration.discoveredCreatureIds || []).includes(cv.id));

  const discoveredSubzoneCreaturesCount = subzoneCreatures.filter(cv => (exploration.discoveredCreatureIds || []).includes(cv.id)).length;

  const renderProgressiveCreatureCard = (cv: typeof creatureDatabase[string]) => {
     const isDiscovered = (exploration.discoveredCreatureIds || []).includes(cv.id);
     const knowledgeRecord = exploration.creatureKnowledgeById?.[cv.id];
     const kbState = knowledgeRecord?.state || (isDiscovered ? 'seen' : 'unknown');

     const isExpanded = openAtlasCreatureId === cv.id;
     const species = speciesDatabase[cv.speciesId];
     const profile = cv.fullProfile;
     const levels = getCreatureDisplayLevels(cv, selectedLocation || undefined);

     const toggleExpand = () => {
        if (kbState === 'unknown') return; // Cannot expand unknown
        setOpenAtlasCreatureId(isExpanded ? null : cv.id);
     };

     if (kbState === 'unknown') {
        const rareSpawnRec = Object.values(rareSpawns).find(rs => rs.creatureVariantId === cv.id);
        const rumorText = cv.rank === 'rare' 
           ? (rareSpawnRec?.discoveryState.atlasRumorText || 'Se rumorean inusuales presencias raras en esta subzona.')
           : cv.rank === 'elite'
              ? 'Peligrosas fuerzas de asalto se asientan en las sombras. Se aconseja marchar en grupo.'
              : cv.rank === 'boss'
                 ? 'Un legendario comandante hostil guarnece la región. Investiga la zona y cumple misiones.'
                 : 'Una misteriosa criatura habita en esta región salvaje. Explora la zona para desvelarla.';

        return (
           <div key={cv.id} className="bg-[#0b0c10] p-4 rounded-lg border border-dashed border-[#2d323d] select-none text-left opacity-75">
              <div className="flex justify-between items-start">
                 <span className="text-xs font-bold text-gray-500 flex items-center gap-1.5 font-sans uppercase">
                    🔒 ??? (Fauna Desconocida)
                 </span>
                 <span className={`text-[7.5px] font-bold px-1.5 py-0.5 rounded uppercase font-mono bg-[#161920] border border-[#2d323d] ${cv.rank === 'rare' ? 'text-sky-500' : cv.rank === 'elite' ? 'text-red-500' : cv.rank === 'boss' ? 'text-purple-400' : 'text-gray-500'}`}>
                    {cv.rank}
                 </span>
              </div>
              <p className="text-[11px] text-gray-500 italic mt-2 leading-relaxed font-sans">
                 "{rumorText}"
              </p>
              <div className="text-[9px] text-[#424b5d] pt-2 border-t border-[#1a1e27] mt-2 font-mono flex justify-between">
                 <span>Lvl RPG {levels.rpgLevelText} · Classic {levels.classicLevelText}</span>
                 <span>Peligro: {cv.difficultyRank}</span>
              </div>
           </div>
        );
     }

     // IS DISCOVERED (SEEN, FOUGHT, or DEFEATED)
     return (
        <div 
           key={cv.id} 
           className={`rounded-lg border text-left flex flex-col justify-between transition-all bg-[#0c0d10] ${
              isExpanded ? 'border-[#d4af37]/50' : 'border-[#2d323d] hover:border-[#3a4151]'
           }`}
        >
           {/* Header block with click toggling for seen/fought/defeated */}
           <div 
              onClick={toggleExpand}
              className="p-3.5 cursor-pointer select-none space-y-2 flex flex-col justify-between"
           >
              <div className="flex justify-between items-start">
                 <div className="space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                       <span className={`text-xs font-black font-sans leading-none ${cv.rank === 'boss' ? 'text-purple-300' : cv.rank === 'elite' ? 'text-red-400' : cv.rank === 'rare' ? 'text-sky-300' : cv.rank === 'veteran' ? 'text-yellow-400' : 'text-[#e2e8f0]'}`}>
                          {cv.name} {cv.rank === 'veteran' && '★'}
                       </span>
                       <span className={`text-[7.5px] font-bold px-1 py-0.5 rounded leading-none uppercase font-mono ${
                          kbState === 'defeated' ? 'bg-green-950/40 text-green-400 border border-green-500/20' :
                          kbState === 'fought' ? 'bg-orange-955/35 text-orange-400 border border-orange-500/20' :
                          'bg-amber-955/35 text-amber-500 border border-amber-500/20'
                       }`}>
                          {kbState}
                       </span>
                    </div>
                    <span className="text-[8px] font-mono text-gray-500 block uppercase">Clase: {species?.baseRole || 'Ecosistema de Durotar'}</span>
                 </div>

                 <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase font-mono ${
                    cv.rank === 'rare' 
                       ? 'bg-[#0070dd]/10 text-sky-400 border border-[#0070dd]/20' 
                       : cv.rank === 'elite'
                          ? 'bg-red-950/40 text-red-400 border border-red-500/30'
                          : cv.rank === 'boss'
                             ? 'bg-purple-950/40 text-purple-300 border border-purple-500/30'
                             : 'bg-[#161920] text-[#94a3b8] border border-[#2d323d]'
                 }`}>
                    {cv.rank}
                 </span>
              </div>

              {/* Description - always visible since seen is unlocked */}
              <p className="text-[11px] text-[#94a3b8] leading-relaxed font-sans">{cv.description}</p>

              {/* Status and interactive arrow */}
              <div className="flex justify-between items-center text-[9px] text-[#64748b] font-mono pt-1">
                 <div>
                    <span>Lvl RPG {levels.rpgLevelText} · Classic {levels.classicLevelText}</span>
                    <span className="mx-1.5">•</span>
                    <span className="text-orange-400">{cv.difficultyRank} Peligro</span>
                 </div>
                 <div className="text-[9px] font-sans text-[#f3cf6d] hover:text-white transition-colors flex items-center gap-1">
                    <span>{isExpanded ? 'Ocultar info ▲' : 'Expandir info ▼'}</span>
                 </div>
              </div>
           </div>

           {/* Details panel when expanded */}
           {isExpanded && (
              <div className="px-4 pb-4 space-y-3 pt-3 border-t border-[#1f232d] bg-[#101217]/50">
                 
                 {/* FOUGHT OR DEFEATED: Displays basic combat information */}
                 {(kbState === 'fought' || kbState === 'defeated') ? (
                    <>
                       {/* Behavior block */}
                       <div className="text-[10px] text-[#94a3b8] bg-[#161920]/70 p-2 rounded border border-[#2d323d]/50 font-serif leading-relaxed">
                          <strong className="text-[#a1a1aa] font-sans text-[8px] tracking-wide uppercase font-black block mb-0.5">Comportamiento Observado:</strong>
                          "{cv.behavior}"
                       </div>

                       {/* STATS: PROGRESSIVE BLOCK */}
                       {kbState === 'defeated' ? (
                          /* DEFEATED: Full stat values unlocked */
                          <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-sans">
                             <div className="bg-[#161920] p-1.5 rounded border border-[#222733]">
                                <div className="text-gray-500 uppercase font-mono text-[8px]">Hit Points (HP)</div>
                                <div className="text-white font-extrabold text-sm font-mono">{profile?.statProfile.hitPoints || '???'}</div>
                             </div>
                             <div className="bg-[#161920] p-1.5 rounded border border-[#222733]">
                                <div className="text-gray-500 uppercase font-mono text-[8px]">Armor Class (AC)</div>
                                <div className="text-white font-extrabold text-sm font-mono">{profile?.statProfile.armorClass || '???'}</div>
                             </div>
                             <div className="bg-[#161920] p-1.5 rounded border border-[#222733]">
                                <div className="text-gray-500 uppercase font-mono text-[8px]">Velocidad</div>
                                <div className="text-white font-semibold text-[10px] truncate">{profile?.statProfile.speed || '???'}</div>
                             </div>
                          </div>
                       ) : (
                          /* FOUGHT ONLY: State block is locked */
                          <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-sans opacity-70">
                             <div className="bg-[#111319] p-1.5 rounded border border-[#222733]/50">
                                <div className="text-gray-600 uppercase font-mono text-[8px]">Hit Points</div>
                                <div className="text-[#64748b] text-[10px] italic">🔒 Vence una vez</div>
                             </div>
                             <div className="bg-[#111319] p-1.5 rounded border border-[#222733]/50">
                                <div className="text-gray-600 uppercase font-mono text-[8px]">Armor Class</div>
                                <div className="text-[#64748b] text-[10px] italic">🔒 Vence una vez</div>
                             </div>
                             <div className="bg-[#111319] p-1.5 rounded border border-[#222733]/50">
                                <div className="text-gray-650 uppercase font-mono text-[8px]">Velocidad</div>
                                <div className="text-[#64748b] text-[10px] italic">🔒 Vence una vez</div>
                             </div>
                          </div>
                       )}

                       {/* ATTRIBUTES: PROGRESSIVE BLOCK */}
                       {kbState === 'defeated' && profile?.statProfile.abilityScores ? (
                          <div className="bg-[#151821] p-2 rounded border border-[#222733] space-y-1">
                             <span className="text-[8px] font-black tracking-wider uppercase text-gray-500 font-sans block">Estructura Atribucional:</span>
                             <div className="grid grid-cols-6 gap-0.5 text-center font-mono">
                                {Object.entries(profile.statProfile.abilityScores).map(([attr, val]) => {
                                   const key = attr.toUpperCase();
                                   const valNum = val as number;
                                   const modifier = Math.floor((valNum - 10) / 2);
                                   const modStr = modifier >= 0 ? `+${modifier}` : `${modifier}`;
                                   return (
                                      <div key={attr} className="bg-[#161920] py-0.5 rounded border border-[#2d323d]/40">
                                         <div className="text-[7px] text-gray-400 leading-none">{key}</div>
                                         <div className="text-white font-bold text-[9px] leading-tight">{valNum}</div>
                                         <div className="text-[8px] text-[#f3cf6d] leading-none">{modStr}</div>
                                      </div>
                                   );
                                })}
                             </div>
                          </div>
                       ) : (
                          kbState === 'fought' && (
                             <div className="bg-[#151821]/50 p-2.5 rounded border border-[#2d323d]/40 text-center text-[10px] text-gray-500 italic">
                                🔒 Atributos D&D bloqueados. Derrota al enemigo para analizar su fisiología.
                             </div>
                          )
                       )}

                       {/* SENSES AND DAMAGE MODIFIERS */}
                       {kbState === 'defeated' && (
                          <div className="text-[10px] font-mono space-y-0.5 leading-none">
                             {profile?.statProfile.senses && (
                                <div><span className="text-gray-500">Sentidos:</span> <span className="text-gray-300">{profile.statProfile.senses.join(', ')}</span></div>
                             )}
                             {profile?.statProfile.skills && (
                                <div><span className="text-gray-500">Habilidades:</span> <span className="text-gray-300">{profile.statProfile.skills.join(', ')}</span></div>
                             )}
                             {profile?.statProfile.damageResistances && profile.statProfile.damageResistances.length > 0 && (
                                <div><span className="text-amber-400">Resistencias:</span> <span className="text-amber-200">{profile.statProfile.damageResistances.join(', ')}</span></div>
                             )}
                          </div>
                      )}

                       {/* ATTACKS LIST */}
                       {profile?.attacks && profile.attacks.length > 0 && (
                          <div className="space-y-1.5">
                             <div className="text-[9px] font-black uppercase text-rose-450 tracking-wider">Técnicas de Ataque:</div>
                             <div className="space-y-1">
                                {profile.attacks.map((atk, ai) => (
                                   <div key={ai} className="bg-[#111319] p-2 rounded border border-[#222733] space-y-1 font-sans">
                                      <div className="flex justify-between font-mono text-[10px]">
                                         <span className="text-white font-bold">{atk.name}</span>
                                         {kbState === 'defeated' ? (
                                            <span className="text-rose-400 font-bold">+{atk.attackBonus} hit / {atk.hitDamage} {atk.damageType}</span>
                                         ) : (
                                            <span className="text-gray-500 italic">🔒 Daños Ocultos (Falta derrotar)</span>
                                         )}
                                      </div>
                                      {atk.description && <p className="text-[9.5px] text-[#8e9cae] italic leading-tight">{atk.description}</p>}
                                   </div>
                                ))}
                             </div>
                          </div>
                       )}

                       {/* SPECIAL ABILITIES */}
                       {profile?.abilities && profile.abilities.length > 0 && (
                          <div className="space-y-1.5 border-t border-[#1f232d] pt-2">
                             <div className="text-[9px] font-black uppercase text-purple-400 tracking-wider">Habilidades del Ecosistema:</div>
                             <div className="space-y-1">
                                {profile.abilities.map((abi, ai) => (
                                   <div key={ai} className="bg-[#111319] p-2 rounded border border-[#222733] space-y-0.5 font-sans">
                                      <div className="flex justify-between font-mono text-[9px]">
                                         <span className="text-[#d1d5db] font-bold">{abi.name}</span>
                                         <span className="text-purple-400 uppercase text-[8px]">{abi.type}</span>
                                      </div>
                                      <p className="text-[9.5px] text-[#8e9cae] leading-tight">{abi.description}</p>
                                   </div>
                                ))}
                             </div>
                          </div>
                       )}

                       {/* TACTICAL NOTES: Unlocked at Defeated */}
                       {kbState === 'defeated' && profile?.tacticalNotes && (
                          <div className="text-[10px] space-y-1 border-t border-[#1f232d] pt-2 font-sans">
                             <span className="text-[8px] font-black tracking-wider uppercase text-[#d4af37]">Notas Tácticas y Foco:</span>
                             <p className="text-[#a1a1aa] italic leading-tight">{profile.tacticalNotes}</p>
                          </div>
                       )}
                    </>
                 ) : (
                    /* SEEN STATE ONLY: Show locking messages and general tips */
                    <div className="space-y-2 text-[10px] text-gray-400 font-sans">
                       <div className="bg-[#111319] p-2.5 rounded border border-[#2d323d] text-center italic text-[#8e9cae]">
                          "Has avistado a esta bestia salvaje en su hábitat. Para desbloquear sus estadísticas defensivas, comportamientos alimenticios y ataques principales, debes enfrentarla en combate."
                       </div>
                       <div className="grid grid-cols-2 gap-2 text-center opacity-60">
                          <div className="bg-[#111319] p-1.5 rounded border border-[#2d323d]/50">
                             <span className="text-gray-500 uppercase font-mono text-[7px] block">Hit Points</span>
                             <span className="text-gray-600 font-bold">🔒 Desconocido</span>
                          </div>
                          <div className="bg-[#111319] p-1.5 rounded border border-[#2d323d]/50">
                             <span className="text-gray-500 uppercase font-mono text-[7px] block">Armor Class</span>
                             <span className="text-gray-600 font-bold">🔒 Desconocido</span>
                          </div>
                       </div>
                    </div>
                 )}

                 {/* Progressive Badge Summary at the bottom */}
                 <div className="border-t border-[#1f232d] pt-1.5 text-[8.5px] uppercase tracking-wider font-mono text-gray-500 flex justify-between">
                    <span>Ecosistema: Kalimdor</span>
                    <span>Knowledge State: <strong className="text-amber-400 font-bold">{kbState}</strong></span>
                 </div>
              </div>
           )}
        </div>
     );
  };

  return (

    <div className="flex h-full bg-[#0c0d10] border border-[#2d323d] rounded-xl overflow-hidden shadow-2xl relative w-full">
      <div className="w-1/3 bg-[#161920] border-r border-[#2d323d] flex flex-col h-full overflow-y-auto">
         <div className="p-4 border-b border-[#2d323d]">
            <h2 className="text-lg font-bold text-[#f3cf6d] flex items-center gap-2 uppercase tracking-wide">
               <MapIcon size={18}/> Registro Geográfico
            </h2>
            <div className="text-[10px] text-[#94a3b8] uppercase tracking-wider mt-1">
               Kalimdor &gt; Durotar
            </div>
         </div>
         <div className="flex-1 p-2 space-y-1">
            {zoneLocations.map(loc => {
               const isCurrent = loc.id === exploration.currentLocationId;
               const isVisited = exploration.visitedLocationIds.includes(loc.id);
               const isSelected = loc.id === selectedLocationId;
               
               return (
                  <button 
                     key={loc.id} 
                     onClick={() => setSelectedLocationId(loc.id)}
                     className={`w-full text-left px-3 py-2 rounded flex items-center justify-between transition-colors ${isSelected ? 'bg-[#1e232d] border border-[#d4af37]/30' : 'hover:bg-[#1e232d]/50 border border-transparent'} ${!isVisited && !isCurrent ? 'opacity-50' : 'opacity-100'}`}
                  >
                     <div className="flex items-center gap-2">
                        {isCurrent ? <MapPin size={14} className="text-red-400" /> : <div className="w-3" />}
                        <span className={`text-sm font-medium ${isCurrent ? 'text-white' : isVisited ? 'text-[#d1d5db]' : 'text-[#64748b]'}`}>{loc.name}</span>
                     </div>
                     {!isVisited && !isCurrent && <span className="text-[10px] text-[#64748b] uppercase tracking-widest leading-none bg-[#0c0d10] px-1.5 py-0.5 rounded border border-[#2d323d]">Desconocido</span>}
                  </button>
               )
            })}
         </div>
      </div>

      <div className="w-2/3 flex flex-col h-full overflow-y-auto bg-gradient-to-br from-[#0c0d10] to-[#161920]">
         {selectedLocation ? (
            <div className="flex-1 p-6 space-y-6 flex flex-col">
               <div>
                 <div className="flex justify-between items-start mb-2">
                    <h3 className="text-3xl font-black text-white">{selectedLocation.name}</h3>
                    <div className="flex flex-col items-end gap-1">
                       <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-widest border ${selectedLocation.factionControl === 'horde' ? 'bg-red-900/40 text-red-400 border-red-500/30' : selectedLocation.factionControl === 'alliance' ? 'bg-blue-900/40 text-blue-400 border-blue-500/30' : 'bg-yellow-900/40 text-yellow-500 border-yellow-500/30'}`}>
                         {selectedLocation.factionControl}
                       </span>
                       <span className="text-xs font-bold text-[#94a3b8] bg-[#1e232d] px-2 py-0.5 rounded border border-[#3f4756]">
                         Nivel: {selectedLocation.subzoneGameLevel}
                       </span>
                    </div>
                 </div>
                 <p className="text-[#94a3b8] italic text-sm border-l-2 border-[#d4af37] pl-3 mb-4">{selectedLocation.shortDescription}</p>
                 <p className="text-[#d1d5db] text-sm leading-relaxed">{selectedLocation.description}</p>

                  {/* Subzone Telemetry Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3 my-4 bg-[#111319] p-3 rounded-lg border border-[#2d323d]">
                     <div>
                        <div className="text-[10px] text-[#64748b] uppercase tracking-wider font-bold">Bioma</div>
                        <div className="text-xs font-semibold text-[#e2e8f0] truncate">{selectedLocation.biome || 'Desierto / Sabana'}</div>
                     </div>
                     <div>
                        <div className="text-[10px] text-[#64748b] uppercase tracking-wider font-bold">Peligro</div>
                        <div className="text-xs font-semibold text-red-500">{selectedLocation.dangerLevel || 'Bajo'}</div>
                     </div>
                     <div>
                        <div className="text-[10px] text-[#64748b] uppercase tracking-wider font-bold text-sky-400/80 flex items-center gap-0.5"><Sun size={10}/> Clima</div>
                        <div className="text-xs font-semibold text-[#e2e8f0] truncate">{selectedLocation.climateProfile || 'Seco templado'}</div>
                     </div>
                     <div>
                        <div className="text-[10px] text-[#64748b] uppercase tracking-wider font-bold text-amber-500/80 flex items-center gap-0.5"><Activity size={10}/> Temp</div>
                        <div className="text-xs font-semibold text-yellow-500 truncate">{selectedLocation.temperatureProfile || 'Templado'}</div>
                     </div>
                     {character.worldTime && (
                       <div>
                          <div className="text-[10px] text-[#64748b] uppercase tracking-wider font-bold text-purple-400/80 flex items-center gap-0.5"><Moon size={10}/> Hora Actual</div>
                          <div className="text-[10px] font-semibold text-purple-300">
                            Día {character.worldTime.day} • {character.worldTime.hour.toString().padStart(2, '0')}:{character.worldTime.minute.toString().padStart(2, '0')} • {
                              { dawn: 'Amanecer', morning: 'Mañana', noon: 'Mediodía', afternoon: 'Tarde', dusk: 'Atardecer', night: 'Noche', midnight: 'Medianoche' }[character.worldTime.timeOfDay]
                            }
                          </div>
                       </div>
                     )}
                  </div>
                 
                 <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-[#2d323d]">
                     <div className="bg-[#161920] border border-[#2d323d] px-3 py-1.5 rounded flex items-center gap-2">
                         <Compass size={14} className="text-[#f3cf6d]" />
                         <span className="text-xs text-[#94a3b8]">POIs: <strong className="text-white">{discoveredPoisCount}/{poisForSelected.length}</strong></span>
                     </div>
                     <div className="bg-[#161920] border border-[#2d323d] px-3 py-1.5 rounded flex items-center gap-2">
                         <Skull size={14} className="text-red-400" />
                         <span className="text-xs text-[#94a3b8]">Criaturas: <strong className="text-white">{discoveredSubzoneCreaturesCount}/{subzoneCreatures.length}</strong></span>
                     </div>
                     <div className="bg-[#161920] border border-[#2d323d] px-3 py-1.5 rounded flex items-center gap-2">
                         <Pickaxe size={14} className="text-green-400" />
                         <span className="text-xs text-[#94a3b8]">Recursos: <strong className="text-white">{exploration.discoveredResourceIds.length}/?</strong></span>
                     </div>
                 </div>
               </div>
               
               {/* Travel Route Planning Panel */}
               {selectedLocation.id !== exploration.currentLocationId && (() => {
                  const path = findRoute(exploration.currentLocationId, selectedLocation.id);
                  const hasRoute = path.length >= 2;
                  const routeStepsCount = path.length > 0 ? path.length - 1 : 0;
                  const estimatedDistance = path.length > 0 ? `${(path.length - 1) * 350} yardas` : 'N/A';
                  
                  const routeSegmentsRisk = path.slice(1).map(loc => {
                     const danger = loc.dangerLevel || '';
                     if (danger.toLowerCase().includes('alto') || loc.id.includes('cueva') || loc.id.includes('roca_calavera')) return 'high';
                     if (danger.toLowerCase().includes('medio')) return 'medium';
                     return 'low';
                  });
                  const maxRisk = routeSegmentsRisk.includes('high') ? 'Alto' : routeSegmentsRisk.includes('medium') ? 'Medio' : 'Bajo';

                  return (
                     <div className="bg-[#111319] border border-dashed border-[#d4af37]/40 p-4 rounded-lg space-y-3 mb-4">
                        <div className="flex justify-between items-center pb-2 border-b border-[#2d323d]">
                           <span className="text-xs font-bold uppercase text-[#d4af37] tracking-wider flex items-center gap-1.5 font-sans">
                              <Navigation size={14} className="text-[#d4af37] animate-pulse" /> Panel de Planificación de Ruta
                           </span>
                           <span className="text-[10px] text-[#94a3b8] uppercase font-mono bg-green-950/40 px-1.5 py-0.5 rounded border border-green-500/20 text-green-400 font-mono">
                              Listo para Viajar
                           </span>
                        </div>
                        
                        {hasRoute ? (
                           <div className="space-y-3">
                              <div className="grid grid-cols-3 gap-3">
                                 <div className="bg-[#161920] border border-[#2d323d] p-3 rounded">
                                    <div className="text-[10px] text-[#64748b] uppercase font-bold tracking-wider mb-1 font-sans">Distancia Est.</div>
                                    <div className="text-xs font-semibold text-white font-mono">{estimatedDistance}</div>
                                 </div>
                                 <div className="bg-[#161920] border border-[#2d323d] p-3 rounded">
                                    <div className="text-[10px] text-[#64748b] uppercase font-bold tracking-wider mb-1 font-sans">Tramos</div>
                                    <div className="text-xs font-semibold text-white font-mono">{routeStepsCount} {routeStepsCount === 1 ? 'nodo' : 'nodos'}</div>
                                 </div>
                                 <div className="bg-[#161920] border border-[#2d323d] p-3 rounded">
                                    <div className="text-[10px] text-[#64748b] uppercase font-bold tracking-wider mb-1 font-sans">Peligro del Camino</div>
                                    <div className={`text-xs font-bold font-sans ${maxRisk === 'Alto' ? 'text-red-400 font-extrabold' : maxRisk === 'Medio' ? 'text-yellow-400' : 'text-green-400'}`}>{maxRisk}</div>
                                 </div>
                              </div>
                              
                              <div className="bg-[#0c0d10] p-3 rounded border border-[#2d323d] space-y-2">
                                 <div className="text-[10px] text-[#64748b] uppercase font-bold tracking-wider flex items-center gap-1 font-sans">
                                    <Footprints size={10}/> Itinerario de Navegación
                                 </div>
                                 <div className="flex flex-wrap items-center gap-2">
                                    {path.map((loc, idx) => (
                                       <React.Fragment key={loc.id}>
                                          {idx > 0 && <span className="text-[#64748b] text-[10px] font-bold">➔</span>}
                                          <span className={`text-[11px] px-2 py-0.5 rounded border font-medium font-sans ${loc.id === exploration.currentLocationId ? 'bg-blue-950/40 text-blue-300 border-blue-500/30' : loc.id === selectedLocation.id ? 'bg-yellow-950/40 text-[#f3cf6d] border-[#d4af37]/30' : 'bg-[#161920] text-[#94a3b8] border-[#2d323d]'}`}>
                                             {loc.name}
                                          </span>
                                       </React.Fragment>
                                    ))}
                                 </div>
                              </div>
                              
                              <button 
                                 onClick={() => handleTravel(selectedLocation.id)} 
                                 className="w-full bg-[#d4af37] hover:bg-[#b8942d] text-[#000] font-black text-xs uppercase py-2.5 rounded shadow-lg transition-all transform hover:scale-[1.01] active:translate-y-0.5 flex items-center justify-center gap-1.5 cursor-pointer font-sans"
                              >
                                 <Footprints size={14} /> Iniciar Recorrido a {selectedLocation.name}
                              </button>
                           </div>
                        ) : (
                           <div className="text-red-400 text-xs font-sans">No se pudo estimar una ruta por tierra segura en este momento.</div>
                        )}
                     </div>
                  );
               })()}
               
               {selectedLocation.id === exploration.currentLocationId && (
                  <div className="flex flex-col gap-3 mb-4">
                     <div className="bg-blue-950/25 border border-blue-500/30 p-3 rounded-lg flex items-center justify-between">
                        <span className="text-xs text-blue-300 font-bold flex items-center gap-1.5 font-sans">
                           <MapPin size={14} className="text-blue-400 animate-bounce" /> Actualmente te encuentras en este territorio.
                        </span>
                        <span className="text-[10px] bg-blue-900/40 text-blue-400 border border-blue-500/30 px-1.5 py-0.5 rounded font-mono uppercase">Estable</span>
                     </div>
                     {exploration.pendingDestinationId && worldLocations[exploration.pendingDestinationId] && (
                        <div className="bg-[#1e3a8a]/20 border border-[#3b82f6]/40 p-3 rounded-lg flex flex-col gap-2 relative overflow-hidden">
                           <div className="absolute right-0 top-0 opacity-10 pt-2 pr-2">
                             <Navigation size={48} className="text-[#3b82f6] animate-pulse" />
                           </div>
                           <h4 className="text-xs font-bold text-[#60a5fa] uppercase tracking-wider relative z-10">Viaje Interrumpido</h4>
                           <p className="text-[#93c5fd] font-sans text-xs relative z-10 leading-relaxed max-w-[85%]">
                              Tienes un trayecto pendiente dirigido a <strong>{worldLocations[exploration.pendingDestinationId]?.name || 'Destino Desconocido'}</strong>. Puedes usar <code>/resume-travel</code> o pulsar los botones en la terminal para decidir.
                           </p>
                        </div>
                     )}
                  </div>
               )}

               <div className="grid grid-cols-2 gap-4 flex-1">
                  <div className="bg-[#14171f] border border-[#2d323d] rounded p-4 flex flex-col font-sans">
                     <h4 className="text-[10px] text-[#d4af37] font-bold uppercase tracking-widest mb-3 flex items-center gap-1">
                        <Navigation size={12}/> Territorios Colindantes ({selectedLocation.connectedLocationIds.length})
                     </h4>
                     <ul className="space-y-2 flex-1 overflow-y-auto">
                        {selectedLocation.connectedLocationIds.map(connId => {
                           const connLoc = worldLocations[connId];
                           if (!connLoc) return null;
                           const isCurrentLoc = exploration.currentLocationId === selectedLocationId;

                           return (
                              <li key={connId} className="flex items-center justify-between bg-[#0c0d10] p-2.5 rounded border border-[#2d323d] hover:border-[#3f4756] transition-colors">
                                 <div className="flex flex-col gap-0.5 cursor-pointer" onClick={() => setSelectedLocationId(connId)}>
                                    <span className="text-xs font-semibold text-[#d1d5db] hover:text-[#d4af37] transition-colors">{connLoc.name}</span>
                                    <div className="flex gap-1.5 text-[9px] text-[#64748b] uppercase tracking-wide">
                                       <span>{connLoc.biome || 'Terreno'}</span>
                                       <span>•</span>
                                       <span>Riesgo: {connLoc.dangerLevel || 'Bajo'}</span>
                                    </div>
                                    {showDebug && (
                                       <span className="text-[8px] text-[#f43f5e] font-mono mt-0.5 bg-red-950/40 border border-red-500/20 px-1 rounded inline-block self-start">
                                          source: {connLoc.source} ({connLoc.canonical ? 'Canónico' : 'Derivado'})
                                       </span>
                                    )}
                                 </div>
                                 {isCurrentLoc && (
                                    <button onClick={() => handleTravel(connId)} className="bg-[#d4af37]/10 hover:bg-[#d4af37]/20 border border-[#d4af37]/30 text-[#f3cf6d] px-2 py-1 rounded flex items-center gap-1 transition-all text-[11px] font-bold">
                                       <Footprints size={11} /> Ir
                                    </button>
                                 )}
                              </li>
                           );
                        })}
                     </ul>
                  </div>

                  <div className="bg-[#1e232d] border border-[#2d323d] rounded p-4 flex flex-col">
                     <h4 className="text-[10px] text-[#d4af37] font-bold uppercase tracking-widest mb-3 flex items-center gap-1"><Compass size={12}/> Puntos de Interés</h4>
                     <ul className="space-y-2 flex-1 overflow-y-auto pr-1">
                        {poisForSelected.map(poi => {
                           const isDiscovered = exploration.discoveredPoiIds.includes(poi.id);
                           return (
                              <li key={poi.id} className="bg-[#0c0d10] p-2.5 rounded border border-[#2d323d] flex gap-3 items-start flex-col">
                                 <div className="flex gap-3 items-start w-full">
                                   <div className="mt-0.5 bg-[#161920] p-1.5 rounded-full border border-[#2d323d]">
                                       {isDiscovered ? getPoiIcon(poi.type) : <Map size={14} className="text-[#3f4756]" />}
                                   </div>
                                   {isDiscovered ? (
                                      <div className="flex flex-col">
                                         <span className="text-[#d1d5db] font-bold text-sm">{poi.name}</span>
                                         <span className="text-[10px] text-[#d4af37] uppercase tracking-widest mt-0.5 mb-1">{poi.type}</span>
                                         <span className="text-[#94a3b8] text-xs leading-relaxed">{poi.shortDescription}</span>
                                      </div>
                                   ) : (
                                      <div className="flex flex-col justify-center h-full">
                                         <span className="text-[#64748b] font-bold text-sm italic">???</span>
                                         <span className="text-[10px] text-[#3f4756] uppercase tracking-widest mt-0.5">Desconocido</span>
                                      </div>
                                   )}
                                 </div>
                                 
                                 {showDebug && isDiscovered && (
                                     <div className="text-[8px] bg-red-900/30 text-red-400 mt-1 px-1 rounded uppercase self-start ml-9">
                                        {poi.source} {poi.canonical ? '(Canonical)' : '(Derived)'}
                                     </div>
                                 )}
                              </li>
                           );
                        })}
                     </ul>
                  </div>

                  <div className="bg-[#1e232d] border border-[#2d323d] rounded p-4 flex flex-col md:col-span-2">
                     <h4 className="text-[10px] text-[#d4af37] font-bold uppercase tracking-widest mb-3 flex items-center gap-1"><Compass size={12}/> Servicios Disponibles</h4>
                     {selectedLocation.availableServices && selectedLocation.availableServices.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                           {selectedLocation.availableServices.map(svc => (
                              <span key={svc} className="text-xs bg-[#2d323d] border border-[#3f4756] px-2 py-1 rounded text-[#cbd5e1] font-semibold tracking-wide">
                                 {svc}
                              </span>
                           ))}
                        </div>
                     ) : (
                        <div className="text-xs text-[#64748b] italic w-full text-center py-4 bg-[#0c0d10] rounded border border-[#2d323d]">
                           Sin servicios disponibles
                        </div>
                     )}
                  </div>
               </div>
               
               {/* --- SECCIÓN DE BESTIARIO REGIONAL --- */}
               <div className="bg-[#111319] border border-[#2d323d] rounded-lg p-5 space-y-4">
                  <div className="flex justify-between items-center border-b border-[#2d323d] pb-3">
                     <div>
                        <h4 className="text-sm font-black text-white flex items-center gap-2 uppercase tracking-wider">
                           <Skull className="text-red-400" size={16} /> Bestiario Regional & Ecología
                        </h4>
                        <p className="text-[10px] text-[#64748b] mt-0.5 font-sans">Fauna y amenazas conocidas de {selectedLocation.name}</p>
                     </div>
                     <div className="flex gap-2 text-[9px] font-mono flex-wrap">
                        <span className="bg-[#161920] px-2 py-0.5 rounded border border-[#2d323d] text-emerald-400 flex items-center gap-1 font-sans">
                           Comunes: <strong className="text-white font-mono">{discoveredCommons.length}/{commons.length}</strong>
                        </span>
                        <span className="bg-[#161920] px-2 py-0.5 rounded border border-[#2d323d] text-sky-400 flex items-center gap-1 font-sans">
                           Raros: <strong className="text-white font-mono">{discoveredRares.length}/{rares.length}</strong>
                        </span>
                        <span className="bg-[#161920] px-2 py-0.5 rounded border border-[#2d323d] text-red-400 flex items-center gap-1 font-sans">
                           Élites: <strong className="text-white font-mono">{discoveredElites.length}/{elites.length}</strong>
                        </span>
                     </div>
                  </div>

                  {/* Grid de Bestias */}
                  <div className="space-y-4">
                     {/* --- COMUNES Y VETERANOS --- */}
                     <div>
                        <h5 className="text-[10px] text-[#94a3b8] font-bold uppercase tracking-wider mb-2">Criaturas Comunes y Veteranas</h5>
                        {commons.length === 0 ? (
                           <div className="text-xs text-[#55637a] italic font-sans">No hay registros de fauna común para esta subzona.</div>
                        ) : (
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {commons.map(cv => renderProgressiveCreatureCard(cv))}
                           </div>
                        )}
                     </div>

                     {/* --- RARAS --- */}
                     <div>
                        <h5 className="text-[10px] text-[#0070dd] font-bold uppercase tracking-wider mb-2">Amenazas Raras</h5>
                        {rares.length === 0 ? (
                           <div className="text-[11px] text-[#55637a] italic font-sans">No hay rumores de criaturas raras conocidas en esta ubicación.</div>
                        ) : (
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {rares.map(cv => {
                                 const isDiscovered = (exploration.discoveredCreatureIds || []).includes(cv.id);
                                 const rsRecord = Object.values(rareSpawns).find(rs => rs.creatureVariantId === cv.id);
                                 
                                 if (!isDiscovered && rsRecord?.discoveryState.hiddenByDefault && !rsRecord?.discoveryState.atlasRumorText) {
                                    return null;
                                  }

                                 return renderProgressiveCreatureCard(cv);
                              })}
                           </div>
                        )}
                     </div>

                     {/* --- ELITES --- */}
                     <div>
                        <h5 className="text-[10px] text-red-400 font-bold uppercase tracking-wider mb-2">Amenazas Élite (Peligro)</h5>
                        {elites.length === 0 ? (
                           <div className="text-[11px] text-[#55637a] italic font-sans">No se registran avistamientos élites en este territorio de Durotar.</div>
                        ) : (
                           <div className="space-y-2">
                              {elites.map(cv => {
                                 const isDiscovered = (exploration.discoveredCreatureIds || []).includes(cv.id);
                                 const isDangerSubzone = selectedLocation.dangerLevel !== 'Bajo';

                                 if (!isDiscovered && !isDangerSubzone) {
                                    return null;
                                 }

                                 return renderProgressiveCreatureCard(cv);
                              })}
                           </div>
                        )}
                     </div>

                     {/* --- JEFES --- */}
                     <div>
                        <h5 className="text-[10px] text-purple-400 font-bold uppercase tracking-wider mb-2">Objetivos de Historia y Jefes</h5>
                        {bosses.length === 0 ? (
                           <div className="text-[11px] text-[#55637a] italic font-sans">No hay comandantes militares de asedio registrados en esta ubicación.</div>
                        ) : (
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {bosses.map(cv => {
                                 const isDiscovered = (exploration.discoveredCreatureIds || []).includes(cv.id);
                                 const hasDiscoveredPoi = poisForSelected.some(poi => exploration.discoveredPoiIds.includes(poi.id));

                                 if (!isDiscovered && !hasDiscoveredPoi) {
                                    return null;
                                 }

                                 return renderProgressiveCreatureCard(cv);
                              })}
                           </div>
                        )}
                     </div>
                  </div>
               </div>

               <div className="mt-4 border-t border-[#2d323d] pt-4">
                  <div className="flex justify-between items-center mb-2">
                     <h4 className="text-[10px] font-bold uppercase text-[#94a3b8] tracking-widest flex items-center gap-1 cursor-pointer hover:text-white" onClick={() => setShowDebug(!showDebug)}>
                        <Info size={12}/> Metadatos (Debug) {showDebug ? '▼' : '▶'}
                     </h4>
                  </div>
                  
                  {showDebug && (
                     <div className="bg-[#0c0d10] p-3 rounded border border-[#2d323d]">
                        <div className="flex gap-2 text-[10px] text-[#f3cf6d] mb-2 uppercase font-mono bg-[#161920] p-1 border border-[#3f4756]">
                           <span className="text-red-400 px-1">{selectedLocation.source}</span>
                           <span>|</span>
                           <span className={selectedLocation.canonical ? 'text-green-400' : 'text-orange-400'}>
                             {selectedLocation.canonical ? 'Canonical' : 'Derived'}
                           </span>
                           {selectedLocation.wowZoneName && (
                              <>
                                <span>|</span>
                                <span className="text-[#94a3b8]">WoW: {selectedLocation.wowZoneName}</span>
                              </>
                           )}
                           {selectedLocation.wowSubzoneName && (
                              <>
                                <span>/</span>
                                <span className="text-[#94a3b8]">{selectedLocation.wowSubzoneName}</span>
                              </>
                           )}
                        </div>
                        <div className="flex flex-wrap gap-1 mb-4">
                           {selectedLocation.lootRegionTags.map(t => <span key={`l-${t}`} className="text-[9px] bg-blue-900/30 text-blue-400 border border-blue-500/30 px-1.5 py-0.5 rounded">loot:{t}</span>)}
                           {selectedLocation.creaturePoolTags.map(t => <span key={`c-${t}`} className="text-[9px] bg-red-900/30 text-red-400 border border-red-500/30 px-1.5 py-0.5 rounded">creature:{t}</span>)}
                           {selectedLocation.resourcePoolTags.map(t => <span key={`r-${t}`} className="text-[9px] bg-green-900/30 text-green-400 border border-green-500/30 px-1.5 py-0.5 rounded">res:{t}</span>)}
                        </div>
                        <div className="flex gap-2">
                            {exploration.currentLocationId === selectedLocationId && (
                               <button onClick={handleDiscoverPois} className="bg-purple-900/50 hover:bg-purple-800/50 text-purple-300 text-[10px] font-bold uppercase border border-purple-500/30 px-3 py-1.5 rounded transition-colors flex items-center gap-1">
                                  <Sparkles size={12}/> Descubrir POIs actuales
                               </button>
                            )}
                            <button onClick={handleReset} className="bg-orange-900/50 hover:bg-orange-800/50 text-orange-300 text-[10px] font-bold uppercase border border-orange-500/30 px-3 py-1.5 rounded transition-colors">
                               Reset a Starter
                            </button>
                        </div>
                     </div>
                  )}
               </div>
            </div>
         ) : (
            <div className="flex items-center justify-center h-full text-[#64748b] text-sm">
               Selecciona una ubicación.
            </div>
         )}
      </div>
    </div>
  );
}

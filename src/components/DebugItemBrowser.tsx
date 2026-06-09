import React, { useState, useMemo } from 'react';
import { itemsDatabase } from '../data/itemsDatabase';
import { Character, AnyItem, ItemType } from '../types';
import { validateItemDefinition, addItemToInventory, getArmorPreview, equipItem } from '../utils/inventoryUtils';
import { Coins, AlertTriangle, CheckCircle, PackageSearch, Dices, MapPin, Compass, Skull, Pickaxe, Footprints, Database, GitCompare, Landmark, Wind, Thermometer, Globe, ArrowRight } from 'lucide-react';
import { RandomItemPreviewPanel } from './RandomItemPreviewPanel';
import { worldLocations } from '../data/world/worldDatabase';
import { findRoute, canTravelBetween } from '../utils/worldUtils';
import { speciesDatabase } from '../data/creatures/speciesDatabase';
import { creatureDatabase } from '../data/creatures/creatureDatabase';
import { rareSpawns } from '../data/creatures/rareSpawns';
import { eliteSpawns } from '../data/creatures/eliteSpawns';
import { bossSpawns } from '../data/creatures/bossSpawns';
import { updateCreatureKnowledgeForPlayer, validateCreatureDatabase, getCreaturesForSubzone, recordCreatureFought, recordCreatureDefeated } from '../utils/creatureUtils';

interface DebugItemBrowserProps {
  character: Character;
  onUpdateCharacter: (char: Character) => void;
}

export const DebugItemBrowser: React.FC<DebugItemBrowserProps> = ({ character, onUpdateCharacter }) => {
  const [activeTab, setActiveTab] = useState<'catalog' | 'random' | 'world' | 'bestiary'>('catalog');
  const [filterType, setFilterType] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Bestiary Simulator States
  const [selectedSubzoneId, setSelectedSubzoneId] = useState<string>('valle_de_los_retos');
  const [selectedRank, setSelectedRank] = useState<string>('all');
  const [selectedSourceFilter, setSelectedSourceFilter] = useState<string>('all');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [expandedCvId, setExpandedCvId] = useState<string | null>(null);
  
  const validationReport = useMemo(() => validateCreatureDatabase(), []);

  // World Graph Debugger States
  const [worldSearch, setWorldSearch] = useState('');

  const [inspectLocId, setInspectLocId] = useState<string>('valle_de_los_retos');
  const [routeStartId, setRouteStartId] = useState<string>('valle_de_los_retos');
  const [routeEndId, setRouteEndId] = useState<string>('aldea_senjin');

  const itemList = useMemo(() => {
    return Object.values(itemsDatabase).filter(item => {
      if (filterType !== 'All') {
        if (filterType === 'weapon-ranged') {
          if (item.itemType !== 'weapon' || !(item as import('../types').WeaponItem).weaponRangeType) return false;
        } else if (['bow', 'crossbow', 'gun', 'thrown', 'wand'].includes(filterType)) {
          if (item.itemType !== 'weapon' || (item as import('../types').WeaponItem).weaponFamily !== filterType) return false;
        } else if (['dagger', 'oneHandSword', 'twoHandSword', 'oneHandAxe', 'twoHandAxe', 'oneHandMace', 'twoHandMace', 'staff', 'polearm', 'fistWeapon'].includes(filterType)) {
          if (item.itemType !== 'weapon' || (item as import('../types').WeaponItem).weaponFamily !== filterType) return false;
        } else if (filterType === 'ammo-any') {
          if (item.itemType !== 'ammo') return false;
        } else if (['arrow', 'bolt', 'bullet'].includes(filterType)) {
          if (item.itemType !== 'ammo' || (item as import('../types').AmmoItem).ammoType !== filterType) return false;
        } else if (item.itemType !== filterType) {
          return false;
        }
      }
      if (searchTerm && !item.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    });
  }, [filterType, searchTerm]);

  const filteredVariants = useMemo(() => {
    return Object.values(creatureDatabase).filter(cv => {
      // 1. Filter by selected subzone
      if (selectedSubzoneId && !cv.subzoneIds.includes(selectedSubzoneId)) {
        return false;
      }
      // 2. Filter by rank
      if (selectedRank !== 'all') {
         if (cv.rank !== selectedRank) return false;
      }
      // 3. Filter by source / canonical
      if (selectedSourceFilter !== 'all') {
         if (selectedSourceFilter === 'canonical' && !cv.canonical) return false;
         if (selectedSourceFilter === 'derived' && cv.canonical) return false;
      }
      return true;
    });
  }, [selectedSubzoneId, selectedRank, selectedSourceFilter]);

  const handleDiscoverCreature = (variantId: string, subzoneId: string) => {
    if (!character.exploration) return;
    const result = updateCreatureKnowledgeForPlayer(character.exploration, variantId, subzoneId, 'seen');
    if (result.success && result.state) {
      onUpdateCharacter({
         ...character,
         exploration: result.state
      });
      setFeedback(`¡Simulado éxito! Registrada la criatura '${creatureDatabase[variantId]?.name}' en tus avistamientos (Estado: seen).`);
    } else {
      setFeedback(`Error: ${result.error || "Ocurrió un error al simular."}`);
    }
  };

  const handleFightCreature = (variantId: string, subzoneId: string) => {
    if (!character.exploration) return;
    const updatedExplor = recordCreatureFought(character.exploration, variantId, subzoneId);
    onUpdateCharacter({
       ...character,
       exploration: updatedExplor
    });
    setFeedback(`¡Simulado combate! El personaje se enfrentó a '${creatureDatabase[variantId]?.name}' (Estado: fought).`);
  };

  const handleDefeatCreature = (variantId: string, subzoneId: string) => {
    if (!character.exploration) return;
    const updatedExplor = recordCreatureDefeated(character.exploration, variantId, subzoneId);
    onUpdateCharacter({
       ...character,
       exploration: updatedExplor
    });
    setFeedback(`¡Simulado victoria! El personaje derrotó a '${creatureDatabase[variantId]?.name}' (Estado: defeated).`);
  };

  const handleAddItem = (itemId: string) => {
    const newInventory = addItemToInventory({ ...character.inventory! }, itemId, 1);
    onUpdateCharacter({ ...character, inventory: newInventory });
  };

  const clearInventory = () => {
    onUpdateCharacter({ ...character, inventory: { slots: Array(16).fill({ itemId: null, quantity: 0 }), currency: { copper: 0, silver: 0, gold: 0 } } });
  };

  return (
    <div className="flex flex-col h-full bg-[#161920] border border-red-500/50 rounded-xl shadow-2xl mx-auto w-full max-w-6xl overflow-hidden p-6 gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-red-500 flex items-center gap-2">
            <PackageSearch /> Catálogo de Prueba (DEBUG)
          </h2>
          <p className="text-sm text-gray-400 mt-1">Simulador de objetos y pruebas de UI.</p>
        </div>
        <div className="flex bg-[#0c0d10] border border-[#2d323d] rounded p-1">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`px-4 py-1.5 rounded text-xs font-bold transition-all ${activeTab === 'catalog' ? 'bg-[#1e232d] text-white border border-[#3f4756]' : 'text-gray-500 hover:text-gray-300 border border-transparent'}`}
          >
            Catálogo Completo
          </button>
          <button
            onClick={() => setActiveTab('random')}
            className={`px-4 py-1.5 rounded text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'random' ? 'bg-[#2563eb]/20 text-blue-300 border border-blue-500/30' : 'text-gray-500 hover:text-gray-300 border border-transparent'}`}
          >
            <Dices size={13} /> Preview Aleatoria
          </button>
          <button
            onClick={() => setActiveTab('world')}
            className={`px-4 py-1.5 rounded text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'world' ? 'bg-red-950 text-red-400 border border-red-500/40' : 'text-gray-500 hover:text-gray-300 border border-transparent'}`}
          >
            <Globe size={13} /> 🌎 Red Geográfica
          </button>
          <button
            onClick={() => setActiveTab('bestiary')}
            className={`px-4 py-1.5 rounded text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'bestiary' ? 'bg-red-400/20 text-red-400 border border-red-500/30' : 'text-gray-500 hover:text-gray-300 border border-transparent'}`}
          >
            <Skull size={13} /> 💀 Bestiary Debug
          </button>
        </div>
        <button 
          onClick={clearInventory}
          className="bg-red-500/20 hover:bg-red-500/30 text-red-500 border border-red-500/50 px-4 py-2 rounded text-sm font-bold transition-colors"
        >
          Limpiar Inventario
        </button>
      </div>

      {activeTab === 'catalog' && (
        <>
          <div className="flex flex-col md:flex-row gap-4 items-center bg-[#0c0d10] p-4 rounded border border-[#2d323d]">
            <input 
              type="text" 
              placeholder="Buscar objeto..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[#1e232d] border border-[#3f4756] p-2 rounded text-sm text-white w-full md:w-64 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
            />
            <select 
              value={filterType} 
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-[#1e232d] border border-[#3f4756] p-2 rounded text-sm text-white w-full md:w-48 focus:outline-none focus:border-red-500"
            >
              <option value="All">Todos los Tipos</option>
              <option value="weapon">Weapon</option>
              <option value="dagger">- Dagas</option>
              <option value="oneHandSword">- Espadas 1M</option>
              <option value="twoHandSword">- Espadas 2M</option>
              <option value="oneHandAxe">- Hachas 1M</option>
              <option value="twoHandAxe">- Hachas 2M</option>
              <option value="oneHandMace">- Mazas 1M</option>
              <option value="twoHandMace">- Mazas 2M</option>
              <option value="staff">- Bastones</option>
              <option value="polearm">- Armas de asta</option>
              <option value="fistWeapon">- Armas de puño</option>
              <option value="weapon-ranged">- Armas a distancia (Cualquiera)</option>
              <option value="bow">-- Arcos</option>
              <option value="crossbow">-- Ballestas</option>
              <option value="gun">-- Armas de fuego</option>
              <option value="thrown">-- Arrojadizas</option>
              <option value="wand">-- Varitas</option>
              <option value="shield">Shield</option>
              <option value="armor">Armor</option>
              <option value="accessory">Accessory</option>
              <option value="consumable">Consumable</option>
              <option value="ammo-any">Munición</option>
              <option value="arrow">- Flechas</option>
              <option value="bolt">- Virotes</option>
              <option value="bullet">- Balas</option>
              <option value="material">Material</option>
              <option value="junk">Junk</option>
            </select>
          </div>

          <div className="flex-1 overflow-y-auto w-full grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {itemList.map(item => {
              const isValid = validateItemDefinition(item);
              return (
                <div key={item.id} className="bg-[#0c0d10] border border-[#2d323d] rounded p-4 flex flex-col gap-3 relative">
                  <div className="flex items-start gap-4">
                    <div 
                      className={`w-12 h-12 rounded shrink-0 bg-cover bg-center border border-gray-600`}
                    >
                      <span className="text-[10px] text-gray-500 break-words flex items-center justify-center h-full text-center leading-tight p-1">{item.iconKey}</span>
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-white text-lg leading-none mb-1">{item.name}</div>
                      <div className="text-[#94a3b8] text-xs uppercase font-bold tracking-wider">
                         {item.itemType}
                         {item.itemType === 'weapon' && (item as import('../types').WeaponItem).handedness === 'twoHand' && ' - Dos manos'}
                         {item.itemType === 'weapon' && (item as import('../types').WeaponItem).handedness === 'oneHand' && ' - Una mano'}
                         {item.itemType === 'armor' && ` - ${{ cloth: 'Tela', leather: 'Cuero', mail: 'Malla', plate: 'Placas' }[(item as import('../types').ArmorItem).armorFamily] || (item as import('../types').ArmorItem).armorFamily}`}
                      </div>
                      {!isValid && <div className="text-red-500 text-[10px] flex items-center gap-1 mt-1"><AlertTriangle size={12}/> Definition Incompleta</div>}
                    </div>
                    <div className="flex flex-col gap-1 items-end">
                       <button 
                         onClick={() => handleAddItem(item.id)}
                         className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded text-xs font-bold transition-colors w-full"
                       >
                         Añadir +1
                       </button>
                       {item.itemType === 'weapon' && (item as import('../types').WeaponItem).weaponRangeType && (
                         <button 
                           onClick={() => {
                             const maxSlots = character.inventory?.slots.length || 16;
                             const emptyIdx = character.inventory?.slots.findIndex(s => s.itemId === null);
                             if (emptyIdx !== undefined && emptyIdx !== -1) {
                                const newInv = addItemToInventory(JSON.parse(JSON.stringify(character.inventory!)), item.id, 1);
                                const tempChar = { ...character, inventory: newInv };
                                onUpdateCharacter(equipItem(tempChar, emptyIdx, 'Ranged'));
                             } else {
                                alert('Inventario lleno');
                             }
                           }}
                           className="bg-[#2563eb] hover:bg-[#3b82f6] text-white px-3 py-1.5 rounded text-[10px] font-bold transition-colors w-full"
                         >
                           Equipar Ranged
                         </button>
                       )}
                       {item.itemType === 'ammo' && (
                         <div className="text-[10px] text-gray-500 font-bold bg-[#1e232d] px-2 py-1 rounded w-full text-center">
                           Munición: no equipable
                         </div>
                       )}
                    </div>
                  </div>

                  <div className="bg-[#161920] rounded p-2 text-xs space-y-1">
                    <div className="text-gray-300">{item.shortDescription}</div>
                    {item.flavorDescription && <div className="text-[#d4af37] italic">{item.flavorDescription}</div>}
                    {item.mechanicalDescription && <div className="text-[#94a3b8] font-mono mt-2 bg-black/50 p-1.5 rounded">{item.mechanicalDescription}</div>}
                  </div>

                  {(item.itemType === 'armor' || item.itemType === 'shield') && (
                     <div className="bg-emerald-900/20 border border-emerald-500/20 rounded p-2 text-[10px] font-mono text-emerald-400">
                        {getArmorPreview((item as import('../types').ArmorItem | import('../types').ShieldItem), character).readableText}
                     </div>
                  )}
                  
                  <div className="flex flex-wrap gap-2 text-[10px] items-center pt-2 border-t border-white/5 mt-auto">
                     {(item as any).compatibleSlots && <span className="bg-gray-800 text-gray-300 px-1.5 py-0.5 rounded">Slots: {(item as any).compatibleSlots.join(', ')}</span>}
                     {item.stackable && <span className="bg-gray-800 text-gray-300 px-1.5 py-0.5 rounded">Stack: {item.maxStack}</span>}
                     {(item as any).sourceTags?.includes('debug') && <span className="bg-orange-900 text-orange-300 px-1.5 py-0.5 rounded">DEBUG ITEM</span>}
                     <span className="ml-auto text-gray-400 flex items-center gap-1">Valor: {item.sellValue} <Coins size={10} className="text-yellow-500"/></span>
                  </div>
                </div>
              );
            })}
            {itemList.length === 0 && (
              <div className="col-span-full py-12 text-center text-gray-500">
                No se encontraron objetos.
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === 'random' && (
        <RandomItemPreviewPanel character={character} onUpdateCharacter={onUpdateCharacter} />
      )}

      {activeTab === 'world' && (() => {
        // Find route for selected debugger endpoints
        const dbgPath = findRoute(routeStartId, routeEndId);
        const dbgCanTravel = canTravelBetween(routeStartId, routeEndId);
        const allLocEntries = Object.values(worldLocations);
        
        // Filter locator search
        const filteredLocs = allLocEntries.filter(loc => 
          loc.name.toLowerCase().includes(worldSearch.toLowerCase()) || 
          loc.id.toLowerCase().includes(worldSearch.toLowerCase()) || 
          (loc.wowSubzoneName && loc.wowSubzoneName.toLowerCase().includes(worldSearch.toLowerCase()))
        );

        const inspectedLoc = worldLocations[inspectLocId] || worldLocations['valle_de_los_retos'];

        return (
          <div className="flex-1 flex flex-col gap-6 overflow-hidden md:min-h-[500px]">
             
             {/* Section columns */}
             <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 overflow-hidden">
                
                {/* Connection Explorer Tab (5 cols) */}
                <div className="lg:col-span-5 bg-[#0c0d10] p-4 rounded-lg border border-[#2d323d] flex flex-col gap-4 overflow-y-auto">
                   <div>
                      <h3 className="text-sm font-black uppercase text-red-500 tracking-wider flex items-center gap-1.5 border-b border-[#2d323d] pb-2">
                         <GitCompare size={14}/> Explorador de Conexiones
                      </h3>
                      <p className="text-[11px] text-gray-400 mt-1">Inspecciona y calcula rutas BFS entre cualquier par de subzonas de la red.</p>
                   </div>

                   <div className="grid grid-cols-2 gap-3 bg-[#161920] p-3 rounded border border-[#2d323d]">
                      <div>
                         <label className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block mb-1">Origen (A)</label>
                         <select 
                            value={routeStartId} 
                            onChange={(e) => setRouteStartId(e.target.value)}
                            className="bg-[#0c0d10] border border-[#3f4756] py-1.5 px-2 rounded text-xs text-white w-full focus:outline-none focus:border-red-500"
                         >
                            {allLocEntries.map(l => (
                               <option key={`start-${l.id}`} value={l.id}>{l.name}</option>
                            ))}
                         </select>
                      </div>
                      <div>
                         <label className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block mb-1">Destino (B)</label>
                         <select 
                            value={routeEndId} 
                            onChange={(e) => setRouteEndId(e.target.value)}
                            className="bg-[#0c0d10] border border-[#3f4756] py-1.5 px-2 rounded text-xs text-white w-full focus:outline-none focus:border-red-500"
                         >
                            {allLocEntries.map(l => (
                               <option key={`end-${l.id}`} value={l.id}>{l.name}</option>
                            ))}
                         </select>
                      </div>
                   </div>

                   {/* Connection results card */}
                   <div className="bg-[#161920] border border-[#2d323d] rounded-lg p-4 space-y-3">
                      <div className="flex justify-between items-center bg-[#0c0d10] p-2 rounded border border-[#2d323d]">
                         <span className="text-xs font-mono font-bold text-gray-400 uppercase">Resultado de Ruta</span>
                         <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${dbgCanTravel ? 'bg-green-950/40 text-green-400 border-green-500/30' : 'bg-red-950/40 text-red-400 border-red-500/30'}`}>
                            {dbgCanTravel ? 'Conectado ✓' : 'Aislado ✗'}
                          </span>
                      </div>

                      {dbgCanTravel ? (
                         <div className="space-y-3">
                            <div className="bg-[#0c0d10] p-3 rounded border border-[#2d323d] space-y-2">
                               <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                                  <Compass size={11} className="text-red-400" /> Trazado de Subzonas Calculado ({dbgPath.length - 1} pasos)
                                </div>
                                
                                <div className="flex flex-col gap-1.5 relative border-l-2 border-red-500/30 ml-2 pl-4 py-2">
                                   {dbgPath.map((node, i) => (
                                      <div key={`path-step-${node.id}`} className="relative mb-2 last:mb-0">
                                         <div className={`absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border-2 ${i === 0 ? 'bg-blue-400 border-blue-600' : i === dbgPath.length - 1 ? 'bg-green-400 border-green-600' : 'bg-red-400 border-red-600'}`} />
                                         <span 
                                            onClick={() => setInspectLocId(node.id)}
                                            className="text-xs font-semibold text-white/95 hover:text-red-400 cursor-pointer transition-colors"
                                         >
                                            {node.name}
                                         </span>
                                         <span className="text-[9px] text-[#64748b] font-mono ml-2">ID: {node.id}</span>
                                      </div>
                                   ))}
                                </div>
                            </div>

                            <div className="bg-[#0c0d10] p-3 rounded border border-[#2d323d] space-y-2">
                               <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                                  <Database size={11} className="text-red-400" /> Contexto Inyectado para el GameMaster (GM)
                               </div>
                               <div className="text-[11px] font-mono text-gray-300 bg-black/40 p-2.5 rounded space-y-1 max-h-40 overflow-y-auto leading-normal">
                                  <div>currentLocationId: "{routeStartId}"</div>
                                  <div>destinationId: "{routeEndId}"</div>
                                  <div>routeSteps: [</div>
                                  {dbgPath.map((node, idx) => (
                                     <div key={`gm-node-${node.id}`} className="pl-4 text-red-300">
                                        &#123; name: "{node.name}", type: "{node.canonical ? 'canonical' : 'derived'}", biome: "{node.biome}", level: "{node.subzoneGameLevel}" &#125;{idx < dbgPath.length - 1 && ","}
                                     </div>
                                  ))}
                                  <div>]</div>
                               </div>
                            </div>
                         </div>
                      ) : (
                         <div className="p-4 text-center rounded border border-[#d97706]/25 bg-[#d97706]/10 text-[#d97706] text-xs leading-normal">
                            No existe conexión por tierra o mar programada entre estas ubicaciones.
                            La red de Durotar no puede calcular un camino continuo.
                         </div>
                      )}
                   </div>
                </div>

                {/* Subzones Database Grid Navigator (7 cols) */}
                <div className="lg:col-span-7 bg-[#0c0d10] p-4 rounded-lg border border-[#2d323d] flex flex-col gap-4 overflow-hidden">
                   <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-[#2d323d] pb-2">
                      <h3 className="text-sm font-black uppercase text-red-400 tracking-wider flex items-center gap-1.5">
                         <Database size={14}/> Base de Datos de Durotar
                      </h3>
                      <div className="text-[10px] text-gray-500 font-mono">
                         Total Subzonas: {allLocEntries.length} | Canónicas: {allLocEntries.filter(l => l.canonical).length}
                      </div>
                   </div>

                   {/* Search input */}
                   <input 
                      type="text" 
                      placeholder="Filtrar por nombre o ID técnico..." 
                      value={worldSearch}
                      onChange={(e) => setWorldSearch(e.target.value)}
                      className="bg-[#161920] border border-[#2d323d] p-2 rounded text-xs text-white focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 w-full"
                   />

                   {/* List selector and details inspector side-by-side */}
                   <div className="grid grid-cols-5 gap-4 flex-1 overflow-hidden min-h-[350px]">
                      
                      {/* Navigator List */}
                      <div className="col-span-2 border-r border-[#2d323d] pr-2 space-y-1 overflow-y-auto">
                         {filteredLocs.map(l => (
                            <button
                               key={l.id}
                               onClick={() => setInspectLocId(l.id)}
                               className={`w-full text-left px-2 py-1.5 rounded flex flex-col gap-0.5 transition-colors ${inspectLocId === l.id ? 'bg-red-950/40 border border-red-500/30 font-bold' : 'hover:bg-[#161920]/60 border border-transparent border-b-[#2d323d]/25'}`}
                            >
                               <span className={`text-xs font-semibold ${inspectLocId === l.id ? 'text-white' : 'text-gray-300'}`}>{l.name}</span>
                               <span className="text-[9px] text-[#64748b] font-mono leading-none">{l.id}</span>
                            </button>
                         ))}
                      </div>

                      {/* Technical details inspector */}
                      <div className="col-span-3 overflow-y-auto bg-[#111319] p-3 rounded border border-[#2d323d] space-y-4">
                         {/* ATLAS & BESTIARY CORE PERSONAJE DEBUGGER */}
                         <div className="bg-[#1c1917] p-3.5 rounded-xl border border-red-500/30 space-y-3 shadow-md">
                            <div className="flex items-center gap-1.5 border-b border-red-500/20 pb-1.5">
                               <Skull size={14} className="text-red-400" />
                               <span className="text-[10px] font-black uppercase text-red-500 tracking-wider font-sans">
                                  Panel de Atlas & Bestiario (Personaje)
                               </span>
                            </div>
                            
                            <div className="space-y-2 font-sans text-xs">
                               <div className="flex justify-between items-center text-[11px]">
                                  <span className="text-gray-400 font-mono">currentLocationId:</span>
                                  <span className="text-white font-mono bg-[#0c0d10] px-2 py-0.5 rounded border border-[#2d323d]">{character.exploration?.currentLocationId || 'valle_de_los_retos'}</span>
                               </div>
                               
                               <div className="flex justify-between items-center text-[11px]">
                                  <span className="text-gray-400">Subzona Activa:</span>
                                  <span className="text-amber-500 font-bold">{worldLocations[character.exploration?.currentLocationId || 'valle_de_los_retos']?.name || 'Valle de los Retos'}</span>
                               </div>

                               {(() => {
                                  const activeLocId = character.exploration?.currentLocationId || 'valle_de_los_retos';
                                  const activeLocExpected = getCreaturesForSubzone(activeLocId);
                                  const activeLocDiscovered = (character.exploration?.discoveredCreatureIds || []).filter(cid => {
                                     const v = creatureDatabase[cid];
                                     return v && v.subzoneIds.includes(activeLocId);
                                  });

                                  return (
                                     <div className="space-y-2.5 mt-2 pt-2 border-t border-[#2d323d]/50">
                                        <div className="flex justify-between items-center bg-[#0c0d10] px-2.5 py-1.5 rounded border border-[#2d323d] text-[10px] font-mono">
                                           <span className="text-gray-300 font-bold">Progreso :</span>
                                           <span className="text-green-400 font-bold font-sans text-xs">{activeLocDiscovered.length} / {activeLocExpected.length} ({activeLocExpected.length > 0 ? Math.round((activeLocDiscovered.length / activeLocExpected.length) * 100) : 0}%)</span>
                                        </div>

                                        <div className="space-y-1">
                                           <span className="text-[9px] uppercase font-bold text-gray-500 tracking-wider block">Criaturas Esperadas en Durotar ({activeLocExpected.length}):</span>
                                           <div className="flex flex-col gap-1 select-none max-h-32 overflow-y-auto pr-1">
                                              {activeLocExpected.map(c => {
                                                 const isDiscSub = (character.exploration?.discoveredCreatureIds || []).includes(c.id);
                                                 return (
                                                    <div key={`debug-subcreature-${c.id}`} className="flex justify-between items-center bg-[#15171e] px-2 py-1 rounded text-[10px] border border-[#20242f]/50">
                                                       <span className="text-gray-300 font-medium">{c.name} <strong className="text-[8px] text-gray-400">({c.id})</strong></span>
                                                       <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase leading-none font-sans ${isDiscSub ? 'bg-green-950/40 text-green-400 border border-green-500/20' : 'bg-gray-900 text-gray-500 border border-[#2d323d]'}`}>
                                                          {isDiscSub ? 'Descubierto' : '???'}
                                                       </span>
                                                    </div>
                                                 );
                                              })}
                                              {activeLocExpected.length === 0 && (
                                                 <span className="text-[10px] text-gray-500 italic">No hay criaturas catalogadas para este bioma.</span>
                                              )}
                                           </div>
                                        </div>

                                        <div className="space-y-1">
                                           <span className="text-[9px] uppercase font-bold text-gray-500 tracking-wider block">Descubiertos [currentLocationId]:</span>
                                           <div className="flex flex-wrap gap-1">
                                              {activeLocDiscovered.map(cid => (
                                                 <span key={`raw-disc-${cid}`} className="bg-emerald-900/30 text-emerald-300 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[9px] font-mono">
                                                    {cid}
                                                 </span>
                                              ))}
                                              {activeLocDiscovered.length === 0 && (
                                                 <span className="text-[10px] text-gray-500 italic font-sans">0 descubiertas.</span>
                                              )}
                                           </div>
                                        </div>
                                     </div>
                                  );
                               })()}
                            </div>
                         </div>

                         {inspectedLoc ? (
                            <div className="space-y-4">
                               <div>
                                  <div className="flex items-start justify-between">
                                     <h4 className="text-sm font-bold text-white leading-tight">{inspectedLoc.name}</h4>
                                     <span className={`text-[9px] font-black uppercase font-mono px-1.5 py-0.5 rounded border leading-none ${inspectedLoc.canonical ? 'bg-green-950/40 text-green-400 border-green-500/30' : 'bg-red-950/40 text-red-500 border-red-500/30'}`}>
                                        {inspectedLoc.canonical ? 'Canónico' : 'Derivado'}
                                     </span>
                                  </div>
                                  <div className="text-[9px] text-[#64748b] font-mono mt-0.5">ID: {inspectedLoc.id}</div>
                               </div>

                               <p className="text-[#94a3b8] italic text-xs leading-normal border-l-2 border-red-500/40 pl-2 bg-[#161920] p-1.5 rounded-r">{inspectedLoc.shortDescription}</p>

                               <div className="grid grid-cols-2 gap-2 text-[10px] font-sans">
                                  <div className="bg-[#161920] p-2 rounded border border-[#2d323d] gap-1 flex flex-col">
                                     <span className="text-[#64748b] uppercase text-[8px] font-bold tracking-widest">Bioma / Map Zona</span>
                                     <span className="text-gray-300 font-medium">{inspectedLoc.biome || 'Desert'} / {inspectedLoc.wowZoneName || 'Durotar'}</span>
                                  </div>
                                  <div className="bg-[#161920] p-2 rounded border border-[#2d323d] gap-1 flex flex-col">
                                     <span className="text-[#64748b] uppercase text-[8px] font-bold tracking-widest">Riesgo / Rango</span>
                                     <span className="text-gray-300 font-medium">{inspectedLoc.dangerLevel || 'Bajo'} / {inspectedLoc.subzoneGameLevel || '1'}</span>
                                  </div>
                                  <div className="bg-[#161920] p-2 rounded border border-[#2d323d] gap-1 flex flex-col">
                                     <span className="text-[#64748b] uppercase text-[8px] font-bold tracking-widest flex items-center gap-0.5">Clima</span>
                                     <span className="text-[#f3cf6d] font-medium">{inspectedLoc.climateProfile || 'Warm Dry'}</span>
                                  </div>
                                  <div className="bg-[#161920] p-2 rounded border border-[#2d323d] gap-1 flex flex-col">
                                     <span className="text-[#64748b] uppercase text-[8px] font-bold tracking-widest flex items-center gap-0.5">Temp</span>
                                     <span className="text-yellow-500 font-medium">{inspectedLoc.temperatureProfile || 'Hot'}</span>
                                  </div>
                                </div>

                               <div className="space-y-2">
                                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider block">Metadatos POI / Loot y Criaturas (Debug)</span>
                                  
                                  <div className="space-y-1.5">
                                     <div className="bg-[#161920] p-1.5 rounded text-[10px] flex items-center justify-between border border-[#2d323d]">
                                        <span className="text-[#64748b] font-mono">factionControl:</span>
                                        <span className="text-white font-bold uppercase">{inspectedLoc.factionControl || 'Neutral'}</span>
                                     </div>
                                     <div className="bg-[#161920] p-1.5 rounded text-[10px] flex flex-col gap-1 border border-[#2d323d]">
                                        <span className="text-[#64748b] font-mono block">lootRegionTags:</span>
                                        <div className="flex flex-wrap gap-1">
                                           {inspectedLoc.lootRegionTags?.map(t => (
                                              <span key={`dbg-lt-${t}`} className="bg-blue-900/40 text-blue-300 border border-blue-500/30 px-1 py-0.5 rounded text-[9px] font-mono">"{t}"</span>
                                           )) || <span className="text-[#64748b] italic">Ninguno</span>}
                                        </div>
                                     </div>
                                     <div className="bg-[#161920] p-1.5 rounded text-[10px] flex flex-col gap-1 border border-[#2d323d]">
                                        <span className="text-[#64748b] font-mono block">creaturePoolTags:</span>
                                        <div className="flex flex-wrap gap-1">
                                           {inspectedLoc.creaturePoolTags?.map(t => (
                                              <span key={`dbg-cr-${t}`} className="bg-red-900/40 text-red-300 border border-red-500/30 px-1 py-0.5 rounded text-[9px] font-mono">"{t}"</span>
                                           )) || <span className="text-[#64748b] italic">Ninguno</span>}
                                        </div>
                                     </div>
                                     <div className="bg-[#161920] p-1.5 rounded text-[10px] flex flex-col gap-1 border border-[#2d323d]">
                                        <span className="text-[#64748b] font-mono block">resourcePoolTags:</span>
                                        <div className="flex flex-wrap gap-1">
                                           {inspectedLoc.resourcePoolTags?.map(t => (
                                              <span key={`dbg-rs-${t}`} className="bg-green-900/40 text-green-300 border border-green-500/30 px-1 py-0.5 rounded text-[9px] font-mono">"{t}"</span>
                                           )) || <span className="text-[#64748b] italic">Ninguno</span>}
                                        </div>
                                     </div>
                                  </div>
                               </div>

                               <div className="space-y-1.5 border-t border-[#2d323d] pt-3 font-sans">
                                  <span className="text-[10px] font-bold text-gray-400 uppercase block tracking-wider">Conexiones Directas ({inspectedLoc.connectedLocationIds.length})</span>
                                  <div className="flex flex-wrap gap-1.5">
                                     {inspectedLoc.connectedLocationIds.map(cid => (
                                        <span 
                                           key={`direct-conn-${cid}`} 
                                           onClick={() => setInspectLocId(cid)}
                                           className="bg-[#2d323d] hover:bg-[#3f4756] cursor-pointer text-white px-2 py-0.5 rounded text-[10px] transition-colors border border-[#3f4756]"
                                        >
                                           ➔ {worldLocations[cid]?.name || cid}
                                        </span>
                                     ))}
                                  </div>
                               </div>
                            </div>
                         ) : (
                            <div className="text-gray-500 text-xs text-center py-12 font-sans">Selecciona una ubicación.</div>
                         )}
                      </div>
                   </div>
                </div>
             </div>
          </div>
        );
      })()}

      {activeTab === 'bestiary' && (
         <div className="flex flex-col gap-6 font-sans text-left">
            <div className="bg-[#0c0d10] p-4 rounded border border-[#2d323d] flex flex-wrap gap-4 items-center justify-between">
               <div className="flex gap-4 flex-wrap items-center">
                  {validationReport.passed ? (
                     <div className="flex items-center gap-1 bg-emerald-950/20 text-amber-500 border border-emerald-500/20 px-2.5 py-1 rounded text-[10px] font-mono font-bold leading-none">
                        ✦ INTEGRIDAD: 100% OK
                     </div>
                  ) : (
                     <div className="flex items-center gap-1 bg-red-950/20 text-red-400 border border-red-500/20 px-2.5 py-1 rounded text-[10px] font-mono font-bold leading-none">
                        ⚠️ ERROR EN INTEGRIDAD ({validationReport.errors.length})
                     </div>
                   )}
                  <div>
                     <span className="text-[10px] text-[#64748b] uppercase font-bold block mb-1">Subzona Filtro</span>
                     <select 
                        value={selectedSubzoneId} 
                        onChange={(e) => setSelectedSubzoneId(e.target.value)}
                        className="bg-[#161920] border border-[#2d323d] text-white text-xs rounded px-3 py-1.5 focus:outline-none focus:border-red-500 font-sans"
                     >
                        {Object.values(worldLocations).map(loc => (
                           <option key={loc.id} value={loc.id}>{loc.name} (Lvl {loc.subzoneGameLevel})</option>
                        ))}
                     </select>
                  </div>
                  <div>
                     <span className="text-[10px] text-[#64748b] uppercase font-bold block mb-1">Filtro de Rango</span>
                     <select 
                        value={selectedRank} 
                        onChange={(e) => setSelectedRank(e.target.value)}
                        className="bg-[#161920] border border-[#2d323d] text-white text-xs rounded px-3 py-1.5 focus:outline-none focus:border-red-500 font-sans"
                     >
                        <option value="all">Todos los rangos</option>
                        <option value="common">Común</option>
                        <option value="veteran">Veterano</option>
                        <option value="rare">Raro Spawn</option>
                        <option value="elite">Élite</option>
                        <option value="boss">Jefe de Campaña</option>
                     </select>
                  </div>
                  <div>
                     <span className="text-[10px] text-[#64748b] uppercase font-bold block mb-1">Origen / Canónico</span>
                     <select 
                        value={selectedSourceFilter} 
                        onChange={(e) => setSelectedSourceFilter(e.target.value)}
                        className="bg-[#161920] border border-[#2d323d] text-white text-xs rounded px-3 py-1.5 focus:outline-none focus:border-red-500 font-sans"
                     >
                        <option value="all">Todos los orígenes</option>
                        <option value="canonical">Sólo WoW Canónico</option>
                        <option value="derived">Sólo Derivados / Nuevos</option>
                     </select>
                  </div>
               </div>

               <div className="flex gap-2">
                  <button 
                     onClick={() => {
                        if (character.exploration) {
                           onUpdateCharacter({
                              ...character,
                              exploration: {
                                 ...character.exploration,
                                 discoveredCreatureIds: []
                              }
                           });
                           setFeedback("Lista de descubrimientos de criaturas restablecida.");
                        }
                     }}
                     className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 px-3 py-1.5 rounded text-xs font-bold transition-all uppercase font-sans"
                  >
                     Reset Descubrimientos
                  </button>
               </div>
            </div>

            {feedback && (
               <div className="bg-amber-950/20 text-amber-500 text-xs px-4 py-2.5 rounded border border-amber-500/20 flex justify-between items-center font-sans">
                  <span>{feedback}</span>
                  <button onClick={() => setFeedback(null)} className="text-amber-500 hover:text-white text-[10px] uppercase font-bold">Cerrar</button>
               </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
               {/* Columna 1: Especies Base */}
               <div className="bg-[#111319] border border-[#2d323d] rounded-xl p-4 flex flex-col h-[550px] overflow-hidden">
                  <div className="border-b border-[#2d323d] pb-2 mb-3 flex justify-between items-center">
                     <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5 font-sans">
                        <Database size={13} className="text-[#94a3b8]" /> Catálogo de Especies ({Object.keys(speciesDatabase).length})
                     </h3>
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-3 pr-1.5 scrollbar-thin">
                     {Object.values(speciesDatabase).map(sp => (
                        <div key={sp.id} className="bg-[#0c0d10] p-3 rounded border border-[#2d323d] space-y-1">
                           <div className="flex justify-between items-start">
                              <span className="text-xs font-bold text-gray-200">{sp.name}</span>
                              <span className="text-[8px] bg-[#161920] px-1 py-0.5 rounded text-gray-400 font-mono uppercase">{sp.creatureType}</span>
                           </div>
                           <p className="text-[10px] text-[#64748b] leading-relaxed">{sp.baseDescription}</p>
                           <div className="flex gap-2 text-[8px] font-mono text-[#94a3b8] pt-1 border-t border-[#1d1f27]">
                              <span>Rol: {sp.baseRole}</span>
                              <span>•</span>
                              <span>Tamaño: {sp.size}</span>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>

               {/* Columna 2 & 3: Lista de Variantes filtradas */}
               <div className="lg:col-span-2 bg-[#111319] border border-[#2d323d] rounded-xl p-4 flex flex-col h-[550px] overflow-hidden text-left">
                  <div className="border-b border-[#2d323d] pb-2 mb-3 flex justify-between items-center flex-wrap gap-2">
                     <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5 font-sans">
                        <Skull size={13} className="text-red-400 animate-pulse" /> Variantes y Simulador ({filteredVariants.length})
                     </h3>
                     <span className="text-[9px] text-gray-400 bg-[#0c0d10] px-2 py-0.5 rounded border border-[#2d323d] font-sans">
                        Subzona seleccionada: <strong className="text-white">{worldLocations[selectedSubzoneId]?.name}</strong>
                     </span>
                  </div>

                  {filteredVariants.length === 0 ? (
                     <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-[#0c0d10] rounded border border-[#2d323d] text-gray-500 font-sans">
                        <PackageSearch size={32} className="mb-2 text-[#3f4756]" />
                        <p className="text-xs font-sans">No se encontraron variantes con los filtros seleccionados.</p>
                     </div>
                  ) : (
                     <div className="flex-1 overflow-y-auto space-y-3 pr-1.5 scrollbar-thin">
                        <div className="grid grid-cols-1 gap-3">
                           {filteredVariants.map(cv => {
                              const isDiscovered = (character.exploration?.discoveredCreatureIds || []).includes(cv.id);
                              
                              // Check if belongs to subzone
                              const belongsToSubzone = cv.subzoneIds.includes(selectedSubzoneId);
                              
                              // Check if belongs to player's CURRENT subzone for real-time DISCOVER triggers
                              const playerCurrentSubzone = character.exploration?.currentLocationId || 'valle_de_los_retos';
                              const belongsToCurrentPlayerSubzone = cv.subzoneIds.includes(playerCurrentSubzone);

                              // Knowledge records integration
                              const knowledgeRecord = character.exploration?.creatureKnowledgeById?.[cv.id];
                              const rawKnowledgeState = knowledgeRecord?.state || (isDiscovered ? 'seen' : 'unknown');

                              const isExpanded = expandedCvId === cv.id;
                              const profile = cv.fullProfile;

                              return (
                                 <div 
                                    key={cv.id} 
                                    className={`p-4 rounded-lg border flex flex-col justify-between h-full bg-[#0c0d10] transition-colors ${
                                       rawKnowledgeState === 'defeated'
                                          ? 'border-green-500/40'
                                          : rawKnowledgeState === 'fought'
                                             ? 'border-orange-500/30'
                                             : rawKnowledgeState === 'seen'
                                                ? 'border-amber-500/20'
                                                : belongsToCurrentPlayerSubzone 
                                                   ? 'border-red-500/30 hover:border-red-500/50' 
                                                   : 'border-[#2d323d]'
                                    }`}
                                 >
                                    <div className="space-y-3">
                                       <div className="flex justify-between items-start">
                                          <div>
                                             <div className="flex items-center gap-2">
                                                <h4 className="text-sm font-black text-white leading-tight font-sans">{cv.name}</h4>
                                                <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase font-mono ${
                                                   rawKnowledgeState === 'defeated' ? 'bg-green-950/40 text-green-400' :
                                                   rawKnowledgeState === 'fought' ? 'bg-orange-950/40 text-orange-400' :
                                                   rawKnowledgeState === 'seen' ? 'bg-amber-955/40 text-amber-400' : 'bg-gray-950 text-gray-500'
                                                }`}>
                                                   {rawKnowledgeState}
                                                </span>
                                             </div>
                                             <span className="text-[9px] font-mono text-gray-500 block mt-0.5">ID: {cv.id}</span>
                                          </div>
                                          <div className="flex flex-col items-end gap-1 font-sans">
                                             <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase font-mono ${
                                                cv.rank === 'rare' 
                                                   ? 'bg-blue-900/40 text-[#0070dd] border border-blue-500/30' 
                                                   : cv.rank === 'elite'
                                                      ? 'bg-red-950/40 text-red-400 border border-red-500/30'
                                                      : cv.rank === 'boss'
                                                         ? 'bg-purple-950/40 text-purple-300 border border-purple-500/30'
                                                         : cv.rank === 'veteran'
                                                            ? 'bg-yellow-950/40 text-yellow-400 border border-yellow-500/30'
                                                            : 'bg-[#161920] text-[#94a3b8] border border-[#2d323d]'
                                             }`}>
                                                {cv.rank}
                                             </span>
                                             <span className={`text-[7px] font-black uppercase font-mono rounded px-1 leading-none ${cv.canonical ? 'text-green-400 bg-green-950/20' : 'text-orange-400 bg-orange-950/20'}`}>
                                                {cv.canonical ? 'Canónico' : 'Nuevo'}
                                             </span>
                                          </div>
                                       </div>

                                       <p className="text-xs text-[#94a3b8] leading-relaxed font-sans">{cv.description}</p>
                                       
                                       <div className="text-[10px] text-[#64748b] bg-[#161920] p-1.5 rounded border border-[#2d323d]/50 font-mono text-left font-sans">
                                          <span className="text-[#a1a1aa] font-sans">Sabor / Spawn:</span> {cv.behavior}
                                       </div>

                                       {/* Interactive Steering of Knowledge State */}
                                       <div className="bg-[#111319] p-2 rounded border border-[#2d323d] space-y-1.5">
                                          <div className="text-[9px] text-[#94a3b8] uppercase font-bold tracking-wider">Simulador de Estado de Conocimiento:</div>
                                          <div className="flex gap-1 select-none">
                                             <button 
                                                onClick={() => handleDiscoverCreature(cv.id, playerCurrentSubzone)}
                                                className={`flex-1 py-1 rounded text-[9px] font-bold uppercase transition-all border ${rawKnowledgeState === 'seen' ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' : 'bg-[#0c0d10] text-gray-500 hover:text-white border-transparent'}`}
                                             >
                                                Seen
                                             </button>
                                             <button 
                                                onClick={() => handleFightCreature(cv.id, playerCurrentSubzone)}
                                                className={`flex-1 py-1 rounded text-[9px] font-bold uppercase transition-all border ${rawKnowledgeState === 'fought' ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' : 'bg-[#0c0d10] text-gray-500 hover:text-white border-transparent'}`}
                                             >
                                                Fought
                                             </button>
                                             <button 
                                                onClick={() => handleDefeatCreature(cv.id, playerCurrentSubzone)}
                                                className={`flex-1 py-1 rounded text-[9px] font-bold uppercase transition-all border ${rawKnowledgeState === 'defeated' ? 'bg-green-500/20 text-green-400 border-green-500/35' : 'bg-[#0c0d10] text-gray-500 hover:text-white border-transparent'}`}
                                             >
                                                Defeated
                                             </button>
                                          </div>
                                          {knowledgeRecord && (
                                             <div className="flex justify-between text-[8px] text-gray-400 px-1 pt-1 font-mono">
                                                <span>Avistado: {knowledgeRecord.timesSeen} veces</span>
                                                <span>Luchado: {knowledgeRecord.timesFought}</span>
                                                <span>Vencido: {knowledgeRecord.timesDefeated}</span>
                                             </div>
                                          )}
                                       </div>

                                       {/* Kollapsible Full Profile Inspector (always available in Debug) */}
                                       <div className="border border-[#2d323d] bg-[#0c0d10] rounded overflow-hidden">
                                          <button 
                                             onClick={() => setExpandedCvId(isExpanded ? null : cv.id)}
                                             className="w-full text-left bg-[#161920] px-3 py-1.5 text-[10px] uppercase font-bold text-[#f3cf6d] flex items-center justify-between hover:bg-[#1e232d]"
                                          >
                                             <span>{isExpanded ? '▼ Ocultar Perfil Técnico Completo' : '▶ Ver Perfil Técnico Completo'}</span>
                                             <span className="text-[9px] text-[#64748b] lowercase font-mono">{profile ? 'Tiene datos D&D' : 'No tiene perfil'}</span>
                                          </button>
                                          
                                          {isExpanded && (
                                             <div className="p-3 space-y-3 border-t border-[#2d323d] text-left text-xs text-[#d1d5db]">
                                                {profile ? (
                                                   <>
                                                      {/* Stat block */}
                                                      <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
                                                         <div className="bg-[#161920] p-1.5 rounded border border-[#2d323d]">
                                                            <div className="text-gray-500 uppercase font-mono">Hit Points</div>
                                                            <div className="text-white font-bold text-sm font-mono">{profile.statProfile.hitPoints}</div>
                                                         </div>
                                                         <div className="bg-[#161920] p-1.5 rounded border border-[#2d323d]">
                                                            <div className="text-gray-500 uppercase font-mono">Armor Class</div>
                                                            <div className="text-white font-bold text-sm font-mono">{profile.statProfile.armorClass}</div>
                                                         </div>
                                                         <div className="bg-[#161920] p-1.5 rounded border border-[#2d323d]">
                                                            <div className="text-gray-500 uppercase font-mono">Speed</div>
                                                            <div className="text-white font-bold text-xs">{profile.statProfile.speed}</div>
                                                         </div>
                                                      </div>

                                                      {/* Attributes block */}
                                                      <div className="bg-[#111319] p-2 rounded border border-[#20232d] space-y-1">
                                                         <div className="text-[9px] font-bold text-gray-500 uppercase tracking-wide">Atributos Base:</div>
                                                         <div className="grid grid-cols-6 gap-1 text-center">
                                                            {Object.entries(profile.statProfile.abilityScores).map(([attr, val]) => {
                                                               const key = attr.slice(0, 3).toUpperCase();
                                                               const valNum = val as number;
                                                               const modifier = Math.floor((valNum - 10) / 2);
                                                               const modStr = modifier >= 0 ? `+${modifier}` : `${modifier}`;
                                                               return (
                                                                  <div key={attr} className="bg-[#161920] p-1 rounded font-mono">
                                                                     <div className="text-[7.5px] text-gray-500">{key}</div>
                                                                     <div className="text-white font-bold text-[10px]">{valNum}</div>
                                                                     <div className="text-[8px] text-[#f3cf6d]">{modStr}</div>
                                                                  </div>
                                                               );
                                                            })}
                                                         </div>
                                                      </div>

                                                      {/* Senses and skills */}
                                                      <div className="text-[10px] space-y-1 font-mono">
                                                         {profile.statProfile.senses && (
                                                            <div><span className="text-gray-500">Sentidos:</span> <span className="text-gray-300">{profile.statProfile.senses.join(', ')}</span></div>
                                                         )}
                                                         {profile.statProfile.skills && (
                                                            <div><span className="text-gray-500">Habilidades:</span> <span className="text-gray-300">{profile.statProfile.skills.join(', ')}</span></div>
                                                         )}
                                                         {profile.statProfile.damageResistances && (
                                                            <div><span className="text-amber-400">Resistencias:</span> <span className="text-amber-200">{profile.statProfile.damageResistances.join(', ')}</span></div>
                                                         )}
                                                         {profile.statProfile.damageVulnerabilities && (
                                                            <div><span className="text-rose-450">Vulnerabilidades:</span> <span className="text-rose-300">{profile.statProfile.damageVulnerabilities.join(', ')}</span></div>
                                                         )}
                                                      </div>

                                                      {/* Core Attacks */}
                                                      {profile.attacks && profile.attacks.length > 0 && (
                                                         <div className="space-y-1.5">
                                                            <div className="text-[9px] font-black uppercase tracking-wider text-rose-400 border-b border-rose-900/40 pb-0.5">Ataques y Acciones:</div>
                                                            <div className="space-y-1">
                                                               {profile.attacks.map((atk, ai) => (
                                                                  <div key={ai} className="bg-[#111319] p-1.5 rounded border border-[#20232d] space-y-0.5 font-sans">
                                                                     <div className="flex justify-between font-mono text-[10px]">
                                                                        <span className="text-white font-bold">{atk.name}</span>
                                                                        <span className="text-rose-400">+{atk.attackBonus} hit / {atk.hitDamage} ({atk.damageType})</span>
                                                                     </div>
                                                                     {atk.description && <p className="text-[9px] text-[#94a3b8] italic">{atk.description}</p>}
                                                                  </div>
                                                               ))}
                                                            </div>
                                                         </div>
                                                      )}

                                                      {/* Special Abilities */}
                                                      {profile.abilities && profile.abilities.length > 0 && (
                                                         <div className="space-y-1.5 border-t border-[#2d323d]/40 pt-1.5">
                                                            <div className="text-[9px] font-black uppercase tracking-wider text-purple-400 border-b border-purple-900/40 pb-0.5">Abilidades Especiales ({profile.abilities.length}):</div>
                                                            <div className="space-y-1">
                                                               {profile.abilities.map((abi, abiIdx) => (
                                                                  <div key={abiIdx} className="bg-[#111319] p-1.5 rounded border border-[#20232d] space-y-0.5 font-sans">
                                                                     <div className="flex justify-between font-mono text-[10px]">
                                                                        <span className="text-white font-bold">{abi.name}</span>
                                                                        <span className="text-purple-400 text-[8px] uppercase">{abi.type}</span>
                                                                     </div>
                                                                     <p className="text-[9px] text-[#94a3b8]">{abi.description}</p>
                                                                  </div>
                                                               ))}
                                                            </div>
                                                         </div>
                                                      )}

                                                      {/* Tactical Strategy text */}
                                                      <div className="space-y-1 border-t border-[#2d323d]/40 pt-1.5">
                                                         <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wide">Notas Tácticas y Foco:</span>
                                                         <p className="text-[10px] text-[#94a3b8] leading-tight italic">{profile.tacticalNotes}</p>
                                                      </div>
                                                   </>
                                                ) : (
                                                   <span className="text-[#64748b] italic">Sin perfil técnico detallado definido para esta variante.</span>
                                                )}
                                             </div>
                                          )}
                                       </div>

                                       {/* Real-time Subzone Habitat Diagnostic Tag */}
                                       <div className="w-full flex justify-between items-center bg-[#15171e] px-2 py-1 bg-black/30 rounded border border-[#2d323d]/40 text-[9px] font-sans">
                                          <span className="text-gray-500 font-sans">¿Habita en {worldLocations[playerCurrentSubzone]?.name || 'Ubicación Actual'}?</span>
                                          <span className={belongsToCurrentPlayerSubzone ? 'text-emerald-400 font-bold' : 'text-orange-400 font-medium'}>
                                             {belongsToCurrentPlayerSubzone ? 'SÍ ✓' : 'NO ✗'}
                                          </span>
                                       </div>

                                       <div className="flex flex-wrap gap-1 items-center pt-1 font-sans">
                                          {cv.subzoneIds.map(szId => (
                                             <span key={`variant-sz-${szId}`} className={`text-[8px] font-mono px-1.5 py-0.5 rounded leading-none ${szId === selectedSubzoneId ? 'bg-amber-950/40 text-[#f3cf6d] border border-amber-500/20' : 'bg-[#15171e] text-gray-500 border border-[#20242f]'}`}>
                                                {worldLocations[szId]?.name || szId}
                                             </span>
                                          ))}
                                       </div>
                                    </div>

                                    <div className="pt-3 border-t border-[#1d1f27] mt-3 flex justify-between items-center font-sans">
                                       <span className="text-[9px] text-[#64748b] font-mono">
                                          Lvl {cv.classicLevelRange?.[0]}-{cv.classicLevelRange?.[1]} (RPG: {cv.rpgLevelRange?.[0]}-{cv.rpgLevelRange?.[1]}) • Peligro: {cv.difficultyRank}
                                       </span>
                                       
                                       {rawKnowledgeState !== 'unknown' ? (
                                          <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1 font-sans">
                                             <CheckCircle size={12} /> Descubierta ({rawKnowledgeState})
                                          </span>
                                       ) : belongsToCurrentPlayerSubzone ? (
                                          <button 
                                             onClick={() => {
                                                handleDiscoverCreature(cv.id, playerCurrentSubzone);
                                             }}
                                             className="bg-red-500 hover:bg-red-600 text-white px-2.5 py-1 rounded text-[10px] font-black uppercase tracking-wider transition-colors shadow-lg shadow-red-950/40 font-sans animate-pulse"
                                          >
                                             Simular Avistamiento
                                          </button>
                                       ) : (
                                          <button 
                                             onClick={() => {
                                                if (character.exploration) {
                                                   const updatedExploration = {
                                                      ...character.exploration,
                                                      currentLocationId: selectedSubzoneId
                                                   };
                                                   const result = updateCreatureKnowledgeForPlayer(updatedExploration, cv.id, selectedSubzoneId, 'seen');
                                                   if (result.success && result.state) {
                                                      onUpdateCharacter({
                                                         ...character,
                                                         exploration: result.state
                                                      });
                                                      setFeedback(`¡Simulado! Viajaste a ${worldLocations[selectedSubzoneId]?.name || selectedSubzoneId} y descubriste de forma instantánea a '${cv.name}'.`);
                                                   }
                                                }
                                             }}
                                             className="bg-[#1e232d] hover:bg-[#2d323d] text-gray-300 border border-[#3f4756] px-2 py-1 rounded text-[10px] font-medium transition-colors font-sans"
                                          >
                                             Viajar & Descubrir
                                          </button>
                                       )}
                                    </div>
                                 </div>
                              );
                           })}
                        </div>
                     </div>
                  )}
               </div>
            </div>
         </div>
       )}
    </div>
  );
};

import React, { useState } from 'react';
import { Character } from '../types';

interface Props {
  onComplete: (char: Character) => void;
  onBack?: () => void;
}

const FACTIONS = ['Alliance', 'Horde'];
const RACES = {
  Alliance: ['Human', 'Dwarf', 'Night Elf', 'Gnome', 'Draenei', 'Worgen'],
  Horde: ['Orc', 'Forsaken', 'Tauren', 'Troll', 'Blood Elf', 'Goblin'],
};
const CLASSES = [
  'Warrior', 'Paladin', 'Hunter', 'Rogue', 'Priest', 'Death Knight',
  'Shaman', 'Mage', 'Warlock', 'Monk', 'Druid', 'Demon Hunter'
];

import { getInitialInventory, getInitialEquipment, addItemToInventory } from '../utils/inventoryUtils';

export default function CharacterCreation({ onComplete, onBack }: Props) {
  const [name, setName] = useState('');
  const [faction, setFaction] = useState(FACTIONS[0]);
  const [race, setRace] = useState(RACES['Alliance'][0]);
  const [charClass, setCharClass] = useState(CLASSES[0]);
  const [attributes, setAttributes] = useState({
    str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10
  });
  const [pointsLeft, setPointsLeft] = useState(15); // Simple point buy

  const handleFactionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const f = e.target.value;
    setFaction(f);
    // @ts-ignore
    setRace(RACES[f][0]);
  };

  const updateAttribute = (attr: keyof typeof attributes, delta: number) => {
    if (delta > 0 && pointsLeft > 0 && attributes[attr] < 18) {
      setAttributes({ ...attributes, [attr]: attributes[attr] + 1 });
      setPointsLeft(p => p - 1);
    } else if (delta < 0 && attributes[attr] > 8) {
      setAttributes({ ...attributes, [attr]: attributes[attr] - 1 });
      setPointsLeft(p => p + 1);
    }
  };

  const maxHpBase = () => {
    const conMod = Math.floor((attributes.con - 10) / 2);
    if (['Warrior', 'Paladin', 'Stalker', 'Death Knight'].includes(charClass)) return 10 + conMod;
    if (['Mage', 'Priest', 'Warlock'].includes(charClass)) return 6 + conMod;
    // Default for rogue, druid, monk, shamam, etc.
    return 8 + conMod;
  };

  const handleComplete = () => {
    if (!name.trim()) return alert("El nombre es requerido.");
    const hp = maxHpBase();
    let inventory = getInitialInventory();
    inventory = addItemToInventory(inventory, 'maza_recluta', 1);
    inventory = addItemToInventory(inventory, 'escudo_remachado', 1);
    inventory = addItemToInventory(inventory, 'tunica_iniciado', 1);
    inventory = addItemToInventory(inventory, 'pechera_cuero_gastada', 1);
    inventory = addItemToInventory(inventory, 'pocion_curacion_menor', 3);
    inventory = addItemToInventory(inventory, 'garra_jabali', 5);
    inventory.currency.copper = 50;

    onComplete({
      name,
      faction,
      race,
      charClass,
      level: 1,
      hp,
      maxHp: hp,
      exp: 0,
      attributes,
      survival: {
        hunger: 100,
        thirst: 100,
        fatigue: 0
      },
      worldTime: {
        day: 1,
        hour: 8,
        minute: 0,
        timeOfDay: 'morning'
      },
      inventory,
      equipment: getInitialEquipment(),
      exploration: {
        currentLocationId: 'valle_de_los_retos',
        visitedLocationIds: ['valle_de_los_retos'],
        discoveredPoiIds: ['campamento_reclutas', 'pira_central'],
        discoveredCreatureIds: [],
        discoveredResourceIds: [],
        creatureKnowledgeById: {}
      }
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0c0d10] text-[#d1d5db] font-sans p-4 md:p-6 overflow-hidden relative">
      <div className="absolute inset-0 bg-gradient-to-b from-[#161920] to-[#0c0d10] z-0"></div>
      
      <div className="bg-[#161920] p-6 md:p-10 rounded-xl shadow-2xl w-full max-w-3xl border border-[#2d323d] relative z-10 flex flex-col max-h-[95vh]">
        {onBack && (
          <button 
            onClick={onBack}
            className="absolute top-4 left-4 text-[#64748b] hover:text-[#d1d5db] text-xs font-bold uppercase tracking-wider flex items-center gap-1 transition-colors"
          >
            ← Volver
          </button>
        )}
        <div className="flex items-center justify-center mb-6 mt-4">
          <div className="w-12 h-12 bg-gradient-to-br from-[#d4af37] to-[#8a6d1d] rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.3)] border border-[#f3cf6d] mr-4">
            <span className="text-black font-black text-2xl">W</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#d4af37] to-[#f3cf6d] uppercase tracking-widest">
            Aventurero
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 overflow-y-auto pr-2 scrollbar-hide flex-1">
          <div className="space-y-5">
            <div>
              <label className="block text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider mb-2">Nombre</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full bg-[#0c0d10] border border-[#2d323d] rounded px-4 py-3 text-[#d1d5db] focus:outline-none focus:border-[#d4af37] transition-colors shadow-inner"
                placeholder="Ej. Thrall"
              />
            </div>
            
            <div>
              <label className="block text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider mb-2">Facción</label>
              <select 
                value={faction} 
                onChange={handleFactionChange}
                className="w-full bg-[#0c0d10] border border-[#2d323d] rounded px-4 py-3 text-[#d1d5db] focus:outline-none focus:border-[#d4af37] transition-colors shadow-inner appearance-none cursor-pointer"
              >
                {FACTIONS.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider mb-2">Raza</label>
              <select 
                value={race} 
                onChange={e => setRace(e.target.value)}
                className="w-full bg-[#0c0d10] border border-[#2d323d] rounded px-4 py-3 text-[#d1d5db] focus:outline-none focus:border-[#d4af37] transition-colors shadow-inner appearance-none cursor-pointer"
              >
                {/* @ts-ignore */}
                {RACES[faction].map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider mb-2">Clase</label>
              <select 
                value={charClass} 
                onChange={e => setCharClass(e.target.value)}
                className="w-full bg-[#0c0d10] border border-[#2d323d] rounded px-4 py-3 text-[#d1d5db] focus:outline-none focus:border-[#d4af37] transition-colors shadow-inner appearance-none cursor-pointer"
              >
                {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-4 bg-[#1e232d] p-5 rounded-lg border border-[#2d323d] shadow-lg flex flex-col h-full">
            <div className="flex justify-between items-center bg-[#0c0d10] px-4 py-3 rounded border border-[#2d323d]">
              <span className="font-bold text-[#d4af37] text-xs uppercase tracking-wider">Puntos Reales:</span>
              <span className="text-lg font-black text-white">{pointsLeft}</span>
            </div>
            
            <div className="flex-1 flex flex-col justify-around gap-2 mt-4">
              {(Object.keys(attributes) as Array<keyof typeof attributes>).map(attr => (
                <div key={attr} className="flex items-center justify-between">
                  <span className="uppercase font-bold text-[#94a3b8] w-12 text-xs tracking-wider">{attr}</span>
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => updateAttribute(attr, -1)}
                      className="w-7 h-7 rounded bg-[#2d323d] hover:bg-[#3f4756] border border-[#3f4756] flex items-center justify-center font-bold transition-colors text-white"
                    >-</button>
                    <span className="w-8 text-center font-bold text-lg text-white">{attributes[attr]}</span>
                    <button 
                      onClick={() => updateAttribute(attr, 1)}
                      className="w-7 h-7 rounded bg-[#2d323d] hover:bg-[#3f4756] border border-[#3f4756] flex items-center justify-center font-bold transition-colors text-white"
                    >+</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#2d323d] flex justify-center">
          <button 
            onClick={handleComplete}
            className="w-full md:w-auto bg-gradient-to-r from-[#d4af37] to-[#8a6d1d] hover:from-[#f3cf6d] hover:to-[#d4af37] text-black font-bold py-4 px-12 rounded shadow-[0_0_15px_rgba(212,175,55,0.2)] hover:shadow-[0_0_20px_rgba(243,207,109,0.4)] transition-all uppercase tracking-widest text-sm"
          >
            Sellar Pacto
          </button>
        </div>
      </div>
    </div>
  );
}

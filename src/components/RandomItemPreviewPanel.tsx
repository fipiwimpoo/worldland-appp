import React, { useState, useEffect } from 'react';
import { itemsDatabase } from '../data/itemsDatabase';
import { Character, AnyItem } from '../types';
import { validateItemDefinition, addItemToInventory, getArmorPreview, equipItem, useConsumable } from '../utils/inventoryUtils';
import { canEquipItemByProficiency } from '../data/classEquipmentProficiencies';
import { RefreshCw, Pickaxe } from 'lucide-react';

interface RandomItemPreviewPanelProps {
  character: Character;
  onUpdateCharacter: (char: Character) => void;
}

function getRarityColor(rarity: string) {
  switch (rarity) {
    case 'Poor': return 'text-[#9d9d9d]';
    case 'Common': return 'text-white';
    case 'Uncommon': return 'text-[#1eff00]';
    case 'Rare': return 'text-[#0070dd]';
    case 'Epic': return 'text-[#a335ee]';
    case 'Legendary': return 'text-[#ff8000]';
    case 'Artifact': return 'text-[#e6cc80]';
    default: return 'text-white';
  }
}

export const RandomItemPreviewPanel: React.FC<RandomItemPreviewPanelProps> = ({ character, onUpdateCharacter }) => {
  const [randomItems, setRandomItems] = useState<AnyItem[]>([]);
  const [filter, setFilter] = useState<string>('All');

  const rollItems = () => {
    const allValidItems = Object.values(itemsDatabase).filter(item => {
      if (!validateItemDefinition(item)) return false;
      
      if (filter === 'weapon' && item.itemType !== 'weapon') return false;
      if (filter === 'armor' && item.itemType !== 'armor') return false;
      if (filter === 'accessory' && item.itemType !== 'accessory') return false;
      if (filter === 'consumable' && item.itemType !== 'consumable') return false;
      if (filter === 'material' && item.itemType !== 'material') return false;
      if (filter === 'ammo' && item.itemType !== 'ammo') return false;
      if (filter === 'junk' && item.itemType !== 'junk') return false;
      
      const prof = (item.itemType === 'weapon' || item.itemType === 'armor' || item.itemType === 'shield') 
        ? canEquipItemByProficiency(item, character) 
        : { canEquip: true };

      if (filter === 'usable' && !prof.canEquip) return false;
      if (filter === 'unusable' && prof.canEquip) return false;

      return true;
    });

    const shuffled = [...allValidItems].sort(() => 0.5 - Math.random());
    setRandomItems(shuffled.slice(0, 20));
  };

  useEffect(() => {
    rollItems();
  }, [filter]);

  const handleEquipOrUse = (item: AnyItem) => {
    // Simular añadir al inventario y equipar
    const maxSlots = character.inventory?.slots.length || 16;
    const emptyIdx = character.inventory?.slots.findIndex(s => s.itemId === null);
    if (emptyIdx === undefined || emptyIdx === -1) {
      alert('Inventario lleno, no se puede añadir y equipar.');
      return;
    }

    const tempChar = { ...character, inventory: addItemToInventory({ ...character.inventory! }, item.id, 1) };
    
    if (item.itemType === 'consumable') {
      onUpdateCharacter(useConsumable(tempChar, emptyIdx));
      return;
    }

    if (item.itemType === 'weapon') {
      const wItem = item as import('../types').WeaponItem;
      const targetSlot = wItem.compatibleSlots.includes('MainHand') ? 'MainHand' 
        : wItem.compatibleSlots.includes('Ranged') ? 'Ranged' : 'OffHand';
      onUpdateCharacter(equipItem(tempChar, emptyIdx, targetSlot as any));
      return;
    }

    if (item.itemType === 'armor' || item.itemType === 'shield' || item.itemType === 'accessory') {
      const slot = (item as any).compatibleSlots[0];
      if (slot) {
        onUpdateCharacter(equipItem(tempChar, emptyIdx, slot));
      }
    }
  };

  const handleAddInventory = (item: AnyItem) => {
    const newInventory = addItemToInventory({ ...character.inventory! }, item.id, 1);
    onUpdateCharacter({ ...character, inventory: newInventory });
  };

  return (
    <div className="flex flex-col h-full gap-4">
      <div className="flex flex-col md:flex-row gap-4 items-center bg-[#0c0d10] p-4 rounded border border-[#2d323d]">
        <button 
          onClick={rollItems}
          className="bg-[#2563eb] hover:bg-[#3b82f6] text-white px-4 py-2 rounded text-sm font-bold transition-colors flex items-center gap-2"
        >
          <RefreshCw size={16} /> Refrescar Lista
        </button>
        <select 
          value={filter} 
          onChange={(e) => setFilter(e.target.value)}
          className="bg-[#1e232d] border border-[#3f4756] p-2 rounded text-sm text-white w-full md:w-48 focus:outline-none focus:border-red-500"
        >
          <option value="All">Todos</option>
          <option value="weapon">Armas</option>
          <option value="armor">Armaduras</option>
          <option value="accessory">Accesorios</option>
          <option value="consumable">Consumables</option>
          <option value="material">Materiales</option>
          <option value="ammo">Municiones</option>
          <option value="junk">Junk</option>
          <option value="usable">Solo equipables por mi clase</option>
          <option value="unusable">No equipables por mi clase</option>
        </select>
        <p className="text-gray-500 text-xs ml-auto italic hidden md:block">Mostrando hasta 20 resultados válidos aleatorios.</p>
      </div>

      <div className="flex-1 overflow-y-auto w-full grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {randomItems.map(item => {
          const prof = (item.itemType === 'weapon' || item.itemType === 'armor' || item.itemType === 'shield') 
            ? canEquipItemByProficiency(item, character) 
            : { canEquip: true };

          const isActionable = item.itemType === 'consumable' || item.itemType === 'weapon' || item.itemType === 'armor' || item.itemType === 'shield' || item.itemType === 'accessory';

          return (
            <div key={item.id} className="bg-[#0c0d10] border border-[#2d323d] rounded p-4 flex flex-col gap-3 relative shadow-lg">
               <div className="flex gap-4">
                 <div className="w-12 h-12 rounded shrink-0 bg-[#161920] border border-gray-600 flex items-center justify-center p-1">
                    <span className="text-[10px] text-gray-500 break-words text-center leading-tight">{item.iconKey}</span>
                 </div>
                 <div className="flex flex-col justify-start">
                    <div className={`font-bold text-lg leading-tight ${getRarityColor(item.rarity)}`}>{item.name}</div>
                    <div className="text-[#94a3b8] text-[10px] uppercase tracking-wider font-bold mt-1">
                      {item.itemType === 'accessory' ? 'Accesorio' : item.itemType === 'armor' ? 'Pieza de armadura' : item.itemType === 'weapon' ? 'Arma' : item.itemType}
                      {item.itemType === 'weapon' && (() => {
                          const wItem = item as import('../types').WeaponItem;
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
                      {item.itemType === 'armor' && ` - ${{ cloth: 'Tela', leather: 'Cuero', mail: 'Malla', plate: 'Placas' }[(item as import('../types').ArmorItem).armorFamily] || (item as import('../types').ArmorItem).armorFamily}`}
                    </div>
                 </div>
               </div>
               
               <div className="bg-[#161920] rounded p-3 text-sm text-[#e2e8f0] space-y-2 border border-white/5">
                  <div className="leading-snug">{item.shortDescription}</div>
                  {item.flavorDescription && <div className="text-[#d4af37] italic leading-snug">{item.flavorDescription}</div>}
                  {item.mechanicalDescription && <div className="text-[#94a3b8] font-mono text-xs bg-black/40 p-2 rounded">{item.mechanicalDescription}</div>}
                  
                  {item.itemType === 'weapon' && (item as import('../types').WeaponItem).weaponRangeType && (
                     <div className="text-[#34d399] font-mono text-xs mt-2 bg-[#34d399]/10 border border-[#34d399]/20 p-2 rounded">
                        Daño: {(item as import('../types').WeaponItem).damageDice} {(item as import('../types').WeaponItem).damageType}<br/>
                        Munición: { (item as import('../types').WeaponItem).ammoTypeRequired === 'arrow' ? 'Flechas' : (item as import('../types').WeaponItem).ammoTypeRequired === 'bolt' ? 'Virotes' : (item as import('../types').WeaponItem).ammoTypeRequired === 'bullet' ? 'Balas' : 'Ninguna' }
                     </div>
                  )}

                  {(item.itemType === 'armor' || item.itemType === 'shield') && (
                     <div className="text-[#34d399] font-mono text-xs mt-2 bg-[#34d399]/10 border border-[#34d399]/20 p-2 rounded">
                        {getArmorPreview((item as import('../types').ArmorItem | import('../types').ShieldItem), character).readableText}
                     </div>
                  )}

                  {(item.itemType === 'armor' || item.itemType === 'shield' || item.itemType === 'weapon') && (
                     <div className="mt-2 pt-2 border-t border-white/10">
                        {prof.canEquip ? (
                           <div className="text-emerald-400 text-xs font-bold">✓ Utilizable por tu clase</div>
                        ) : (
                           <div className="text-red-500 text-xs font-bold">✗ {prof.reason}</div>
                        )}
                     </div>
                  )}
               </div>

               <div className="mt-auto pt-2 grid grid-cols-2 gap-2">
                 <button 
                    onClick={() => handleAddInventory(item)}
                    className="bg-[#3f4756] hover:bg-[#4b5563] text-white py-1.5 rounded text-xs font-bold transition-colors"
                 >
                    + Inventario
                 </button>
                 {isActionable ? (
                    <button 
                       onClick={() => handleEquipOrUse(item)}
                       disabled={!prof.canEquip}
                       className={`${prof.canEquip ? 'bg-[#059669] hover:bg-[#10b981]' : 'bg-red-900/50 cursor-not-allowed'} text-white py-1.5 rounded text-xs font-bold transition-colors`}
                    >
                       {item.itemType === 'consumable' ? 'Usar' : 'Equipar'}
                    </button>
                 ) : (
                    <button disabled className="bg-[#1e232d] text-[#64748b] border border-[#2d323d] py-1.5 rounded text-xs font-bold cursor-not-allowed">
                       No Equipable
                    </button>
                 )}
               </div>
            </div>
          );
        })}
        {randomItems.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-500">
            No se encontraron objetos que coincidan con el filtro.
          </div>
        )}
      </div>
    </div>
  );
};

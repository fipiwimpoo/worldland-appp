import { AnyItem } from '../../../types';

export const durotarAmmunition: Record<string, AnyItem> = {
  flecha_burda: { id: 'flecha_burda', name: 'Flecha Burda', iconKey: 'inv_ammo_arrow_01', itemType: 'ammo', rarity: 'Poor', shortDescription: 'Munición para arcos.', flavorDescription: 'Apenas recta.', mechanicalDescription: 'Munición de arco.', sellValue: 1, stackable: true, maxStack: 100, ammoType: 'arrow', sourceTags: ['wow-classic-inspired', 'durotar', 'adapted'] },
  virote_burdo: { id: 'virote_burdo', name: 'Virote Burdo', iconKey: 'inv_ammo_bullet_01', itemType: 'ammo', rarity: 'Poor', shortDescription: 'Munición para ballestas.', flavorDescription: 'Pesado y corto.', mechanicalDescription: 'Munición de ballesta.', sellValue: 1, stackable: true, maxStack: 100, ammoType: 'bolt', sourceTags: ['wow-classic-inspired', 'durotar', 'adapted'] },
  bala_burda: { id: 'bala_burda', name: 'Bala Burda', iconKey: 'inv_ammo_bullet_02', itemType: 'ammo', rarity: 'Poor', shortDescription: 'Munición para armas de fuego.', flavorDescription: 'Plomo barato.', mechanicalDescription: 'Munición de arma de fuego.', sellValue: 1, stackable: true, maxStack: 100, ammoType: 'bullet', sourceTags: ['wow-classic-inspired', 'durotar', 'adapted'] }
};

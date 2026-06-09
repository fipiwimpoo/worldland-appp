import { AnyItem } from '../types';
import { starterItems } from './items/itemPools/starterItems';
import { durotarWeapons } from './items/itemPools/durotarWeapons';
import { durotarArmor } from './items/itemPools/durotarArmor';
import { durotarAccessories } from './items/itemPools/durotarAccessories';
import { durotarConsumables } from './items/itemPools/durotarConsumables';
import { durotarAmmunition } from './items/itemPools/durotarAmmunition';
import { durotarMaterials } from './items/itemPools/durotarMaterials';
import { durotarJunk } from './items/itemPools/durotarJunk';
import { debugItems } from './items/itemPools/debugItems';

export const itemsDatabase: Record<string, AnyItem> = {
  ...starterItems,
  ...durotarWeapons,
  ...durotarArmor,
  ...durotarAccessories,
  ...durotarConsumables,
  ...durotarAmmunition,
  ...durotarMaterials,
  ...durotarJunk,
  ...debugItems
};

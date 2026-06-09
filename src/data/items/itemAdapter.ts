import { AnyItem } from '../../types';
import { validateItemDefinition } from '../../utils/inventoryUtils';

export function adaptWowItemToGameItem(rawItem: any): AnyItem | null {
    // In the future: logic to transform raw WoW API/DB objects to tabletop types.
    // E.g., converting Armor Value to Armor Class 11 + Dex, converting Attack Power to a flat bonus, etc.
    if (validateItemDefinition(rawItem)) {
        return rawItem as AnyItem;
    }
    return null;
}

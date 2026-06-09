import { AnyItem } from '../../types';

export function shouldImportRawWowItem(rawItem: any): boolean {
    // Example logic for WoW item import filtering
    const forbiddenCategories = ['Quest', 'Key', 'Mount', 'Pet', 'Tabard', 'PvP', 'Raid'];
    if (forbiddenCategories.includes(rawItem.wowCategory)) return false;
    if (rawItem.quality === 'Legendary') return false; // Maybe no legendaries yet
    return true; 
}

export function getImportCategory(rawItem: any): string {
    return rawItem.itemType || 'unknown';
}

export function getExclusionReason(rawItem: any): string | null {
    if (!shouldImportRawWowItem(rawItem)) {
        return "Item belongs to a forbidden category or is not adapted yet.";
    }
    return null;
}

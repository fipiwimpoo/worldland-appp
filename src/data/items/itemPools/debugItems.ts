import { AnyItem } from '../../../types';

export const debugItems: Record<string, AnyItem> = {
  // We can include past test items here to avoid breaking tests if we don't change them, but it's probably better to just export a placeholder.
  debug_placeholder: {
    id: 'debug_placeholder',
    name: 'Placeholder',
    iconKey: 'inv_misc_questionmark',
    itemType: 'junk',
    rarity: 'Poor',
    shortDescription: 'Placeholder.',
    mechanicalDescription: '',
    sellValue: 0,
    stackable: false,
    maxStack: 1,
    sourceTags: ['debug']
  }
};

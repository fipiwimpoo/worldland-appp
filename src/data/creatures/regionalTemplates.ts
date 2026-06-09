import { RegionalCreatureTemplate } from './creatureTypes';

export const regionalTemplates: Record<string, RegionalCreatureTemplate> = {
  durotar_arid_crag: {
    id: 'durotar_arid_crag',
    regionTags: ['durotar'],
    levelRange: '1-6',
    environmentTags: ['desert', 'arid', 'red_dirt'],
    statScalingProfile: {
      hpMultiplier: 1.0,
      damageMultiplier: 1.0,
      acMultiplier: 1.0
    },
    visualFlavor: 'Piel reseca cubierta por polvo rojizo con heridas sarnosas cicatrizadas bajo el sol sofocante.',
    behaviorFlavor: 'Aletargado durante las horas de mediodía, se vuelve extremadamente territorial al caer la tarde.',
    lootFlavorTags: ['durotar', 'arid_beast'],
    source: 'wow-classic',
    canonical: true
  },
  durotar_coastal_tide: {
    id: 'durotar_coastal_tide',
    regionTags: ['durotar'],
    levelRange: '2-10',
    environmentTags: ['coastal', 'beach', 'reefs'],
    statScalingProfile: {
      hpMultiplier: 1.1,
      damageMultiplier: 0.9,
      acMultiplier: 1.2
    },
    visualFlavor: 'Caparazón húmedo salpicado de algas secas e incrustaciones de pequeños percebes salinos.',
    behaviorFlavor: 'Acecha sumergido en aguas poco profundas, asaltando rápidamente a quien camine por la orilla.',
    lootFlavorTags: ['durotar', 'coastal_aquatic'],
    source: 'wow-classic',
    canonical: true
  },
  burning_blade_corrupted: {
    id: 'burning_blade_corrupted',
    regionTags: ['durotar'],
    levelRange: '3-12',
    environmentTags: ['cave', 'corrupted', 'demonic'],
    statScalingProfile: {
      hpMultiplier: 1.2,
      damageMultiplier: 1.2,
      acMultiplier: 0.9
    },
    visualFlavor: 'Ojos inyectados en sangre con sutiles marcas de venas violáceas hinchadas que irrradian estática vil.',
    behaviorFlavor: 'Fanático y temerario, arremete sin consideración de su propia supervivencia rindiendo gritos herejes.',
    lootFlavorTags: ['durotar', 'burning_blade_cultist'],
    source: 'wow-classic',
    canonical: true
  }
};

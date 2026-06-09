import { creatureDatabase } from './src/data/creatures/creatureDatabase';
import { worldLocations } from './src/data/world/worldDatabase';

console.log('ID | NAME | RANK | SUBZONE | SUBZONE_LVL | CUR_RPG_RANGE | CUR_STATS_LVL');
for (const [id, cr] of Object.entries(creatureDatabase)) {
  const subzoneId = cr.subzoneIds?.[0];
  const loc = subzoneId ? worldLocations[subzoneId] : undefined;
  const subzoneLvl = loc ? loc.subzoneGameLevel : 'N/A';
  console.log(`${id} | ${cr.name} | ${cr.rank} | ${subzoneId} | ${subzoneLvl} | ${JSON.stringify(cr.rpgLevelRange)} | ${cr.fullProfile?.statProfile?.level}`);
}

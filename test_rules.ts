import { creatureDatabase } from './src/data/creatures/creatureDatabase';
import { worldLocations } from './src/data/world/worldDatabase';

function getRoleModifier(id: string, cr: any): number {
  // Let's map based on the user's explicit instructions and standard rules:
  
  // 1. Explicit exceptions or specific roles listed in the prompt:
  if (id === 'captain_benedict') return 2; // boss gets +2 (2 + 2 = 4)
  if (id === 'gazz_uz') return 1; // named quest boss gets +1 (3 + 1 = 4)
  if (id === 'kul_tiras_captain') return 1; // evaluated as a veteran commander (+1) instead of heavy elite (3)
  if (id === 'razormane_thornweaver_elite') return 2; // elite gets +2 (2 + 2 = 4)
  
  if (id === 'burning_blade_initiate') return 1; // "1 o 2 si strong" -> let's make it 2, meaning modifier +1
  if (id === 'quilboar_geomancer') return 1; // "3 si caster/strong" -> modifier +1
  if (id === 'thunder_lizard_ct') return 1; // "4 si strong" -> modifier +1
  if (id === 'kolkar_wrangler') return 1; // wrangler (strong/tougher companion) -> modifier +1
  
  // 2. Class/Rank-based modifiers
  if (cr.rank === 'elite' || cr.rank === 'boss' || cr.rank === 'worldBoss') {
    return 2;
  }
  if (cr.rank === 'rare' || cr.rank === 'veteran') {
    return 1;
  }
  
  // Default common
  return 0;
}

console.log('--- TUNING RESULTS ---');
let errors = 0;
for (const [id, cr] of Object.entries(creatureDatabase)) {
  const subzoneId = cr.subzoneIds?.[0];
  const loc = subzoneId ? worldLocations[subzoneId] : undefined;
  if (!loc) {
    console.log(`Warning: Creature ${id} has no subzone loc!`);
    continue;
  }
  
  const sublevel = loc.subzoneGameLevel || 1;
  const mod = getRoleModifier(id, cr);
  const targetLevel = sublevel + mod;
  
  console.log(`${id.padEnd(30)} | Subzone Lvl: ${sublevel} | Mod: +${mod} | Target RPG Level: ${targetLevel} | Classic: ${JSON.stringify(cr.classicLevelRange)}`);
}

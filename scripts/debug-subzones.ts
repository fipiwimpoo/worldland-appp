import { worldLocations } from '../src/data/world/worldDatabase';
import { WorldLocation } from '../src/data/world/worldTypes';

let durotarSubzones = Object.values(worldLocations).filter(l => l.zoneId === 'durotar');

console.log('--- AUDITORÍA DE SUBZONAS DE DUROTAR ---\n');

let failed = false;

console.log(`${'ID'.padEnd(30)} | ${'Name'.padEnd(30)} | ${'Lvl'.padEnd(3)} | ${'Danger'.padEnd(10)} | ${'Safe?'.padEnd(5)} | ${'Hostiles?'.padEnd(9)} | Mobs`);
console.log('-'.repeat(110));

durotarSubzones.forEach((subzone: WorldLocation) => {
  const isDangerNulo = subzone.dangerLevel 
    ? (subzone.dangerLevel.toLowerCase().includes('nulo') || subzone.dangerLevel.toLowerCase() === 'ninguno')
    : true;
  const hostilesAllowed = (!subzone.isSafeArea || !!subzone.hasHostileWilderness) && !isDangerNulo;
  const mobCount = subzone.availableCreatureIds ? subzone.availableCreatureIds.length : 0;

  
  console.log(`${subzone.id.padEnd(30)} | ${subzone.name.padEnd(30)} | ${String(subzone.subzoneGameLevel).padEnd(3)} | ${String(subzone.dangerLevel).padEnd(10)} | ${String(subzone.isSafeArea).padEnd(5)} | ${String(hostilesAllowed).padEnd(9)} | ${mobCount}`);

  // Test 1: Todas las subzonas tienen subzoneGameLevel
  if (subzone.subzoneGameLevel === undefined || subzone.subzoneGameLevel === null) {
    console.error(`[FAIL] ${subzone.id} falta subzoneGameLevel`);
    failed = true;
  }
  
  // Test 5 & 6: Las zonas enteramente seguras no permiten encuentros hostiles
  if (subzone.isSafeArea && !subzone.hasHostileWilderness && hostilesAllowed) {
     console.error(`[FAIL] ${subzone.id} es segura pero permite hostiles`);
     failed = true;
  }
});

console.log('\n--- VERIFICACIÓN DEL PROYECTO ---');

if (failed) {
  console.log('ESTADO DE LA AUDITORÍA: FAIL');
  process.exit(1);
} else {
  console.log('ESTADO DE LA AUDITORÍA: PASS');
  process.exit(0);
}

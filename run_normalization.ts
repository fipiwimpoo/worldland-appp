import * as fs from 'fs';
import { creatureDatabase } from './src/data/creatures/creatureDatabase';
import { worldLocations } from './src/data/world/worldDatabase';

function getRoleModifier(id: string, cr: any): number {
  if (id === 'captain_benedict') return 2;
  if (id === 'gazz_uz') return 1;
  if (id === 'kul_tiras_captain') return 1;
  if (id === 'razormane_thornweaver_elite') return 2;
  
  if (id === 'burning_blade_initiate') return 1;
  if (id === 'quilboar_geomancer') return 1;
  if (id === 'thunder_lizard_ct') return 1;
  if (id === 'kolkar_wrangler') return 1;
  
  if (cr.rank === 'elite' || cr.rank === 'boss' || cr.rank === 'worldBoss') {
    return 2;
  }
  if (cr.rank === 'rare' || cr.rank === 'veteran') {
    return 1;
  }
  return 0;
}

const filePath = 'src/data/creatures/creatureDatabase.ts';
let content = fs.readFileSync(filePath, 'utf8');

// Find all creature blocks
// Each creature starts with: \n  id: {
// Let's use a regex to find all creature starts.
const creatureKeys = Object.keys(creatureDatabase);

console.log(`Found ${creatureKeys.length} creatures in DB. Let's do block parsing.`);

// Since the file has creature definitions at the top level of the export:
// We can find their positions. Let's sort keys by index of appearance to map blocks correctly.
const positions = creatureKeys.map(key => {
  const index = content.indexOf(`\n  ${key}: {`);
  return { key, index };
}).filter(p => p.index !== -1).sort((a, b) => a.index - b.index);

// Add an end position for the last one
positions.push({ key: 'EOF', index: content.lastIndexOf('\n};') });

let newContent = content;

// We will process from bottom to top to avoid offset shift issues!
for (let i = positions.length - 2; i >= 0; i--) {
  const { key, index: startIdx } = positions[i];
  const { index: endIdx } = positions[i + 1];
  
  let block = content.substring(startIdx, endIdx);
  
  const cr = creatureDatabase[key];
  const subzoneId = cr.subzoneIds?.[0];
  const loc = subzoneId ? worldLocations[subzoneId] : undefined;
  if (!loc) {
    console.log(`Skipping ${key} (no subzone location found)`);
    continue;
  }
  
  const subzoneGameLevel = loc.subzoneGameLevel || 1;
  const mod = getRoleModifier(key, cr);
  const targetLevel = subzoneGameLevel + mod;
  
  // Find fullProfile inside the block
  // Locate statProfile
  const fullProfileIdx = block.indexOf('fullProfile: {');
  if (fullProfileIdx === -1) {
    console.log(`Warning: ${key} has no fullProfile`);
    continue;
  }
  
  const statProfileIdx = block.indexOf('statProfile: {', fullProfileIdx);
  if (statProfileIdx === -1) {
    console.log(`Warning: ${key} has no statProfile`);
    continue;
  }
  
  // Find level line inside statProfile
  // Usually of form: level: '...' or level: number
  const levelRegex = /level:\s*['"]?([0-9a-zA-Z\-_]+)['"]?,?/;
  const statProfileSub = block.substring(statProfileIdx, statProfileIdx + 400); // look ahead up to 400 chars
  const match = statProfileSub.match(levelRegex);
  
  if (match && match.index !== undefined) {
    const fullLevelMatchStr = match[0];
    const oldVal = match[1];
    
    // Replace the level line and add normalization metadata
    // Check indentation of the level line
    const matchAbsoluteIdx = statProfileIdx + match.index;
    const lineStartIdx = block.lastIndexOf('\n', matchAbsoluteIdx);
    const lineStr = block.substring(lineStartIdx + 1, matchAbsoluteIdx);
    const indentation = lineStr.match(/^\s*/)?.[0] || '        ';
    
    const replacementStr = `level: ${targetLevel},\n${indentation}rpgLevelSource: 'subzoneGameLevel+roleModifier',\n${indentation}levelNormalizationNote: 'Normalized Durotar legacy RPG Level'`;
    
    // Replace inside the block
    const updatedBlock = block.substring(0, matchAbsoluteIdx) + replacementStr + block.substring(matchAbsoluteIdx + fullLevelMatchStr.length);
    
    console.log(`[NORMALIZED] ${key}: level ${oldVal} -> ${targetLevel}`);
    
    // Replace in full content
    newContent = newContent.substring(0, startIdx) + updatedBlock + newContent.substring(endIdx);
  } else {
    console.log(`Warning: ${key} level property not found inside statProfile`);
  }
}

fs.writeFileSync(filePath, newContent, 'utf8');
console.log('--- WRITING COMPLETE ---');

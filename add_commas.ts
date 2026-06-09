import * as fs from 'fs';

const filePath = 'src/data/creatures/creatureDatabase.ts';
let content = fs.readFileSync(filePath, 'utf8');

const targetStr = "levelNormalizationNote: 'Normalized Durotar legacy RPG Level'";
const replacementStr = "levelNormalizationNote: 'Normalized Durotar legacy RPG Level',";

let count = 0;
// Replaces all occurrences
let newContent = content;
while (newContent.includes(targetStr)) {
  newContent = newContent.replace(targetStr, replacementStr);
  count++;
}

fs.writeFileSync(filePath, newContent, 'utf8');
console.log(`Successfully added commas to ${count} occurrences.`);

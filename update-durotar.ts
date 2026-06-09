import fs from 'fs';

const content = fs.readFileSync('src/data/world/zones/durotar.ts', 'utf8');

const updated = content.replace(/id: '([^']+)',/g, match => {
  return match + '\n    source: \'wow-classic\',\n    canonical: true,\n    wowZoneName: \'Durotar\',';
});

fs.writeFileSync('src/data/world/zones/durotar.ts', updated);
console.log('Updated durotar.ts');

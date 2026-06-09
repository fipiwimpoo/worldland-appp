import fs from "fs";
import path from "path";

const durotarFile = path.join(process.cwd(), 'src/data/world/zones/durotar.ts');
const creaturesFile = path.join(process.cwd(), 'src/data/creatures/creatureDatabase.ts');

let durotarContent = fs.readFileSync(durotarFile, 'utf8');

const creatureMapping: Record<string, string[]> = {};
const lines = fs.readFileSync(creaturesFile, 'utf8').split('\n');
let currentId = null;
for (const line of lines) {
    const idMatch = line.match(/^\s*id:\s*'([^']+)'/);
    if (idMatch) {
        currentId = idMatch[1];
    }
    const subzonesMatch = line.match(/^\s*subzoneIds:\s*\[(.*?)\]/);
    if (subzonesMatch && currentId) {
        let zones = subzonesMatch[1].split(',').map(s => s.trim().replace(/'/g, ''));
        for (const z of zones) {
            if (!creatureMapping[z]) creatureMapping[z] = [];
            creatureMapping[z].push(currentId);
        }
    }
}

const servicesMap: Record<string, string[]> = {
    'valle_de_los_retos': ['quests', 'vendor_general', 'repair', 'class_trainer', 'profession_trainer'],
    'aldea_senjin': [' quests', 'vendor_general', 'repair', 'class_trainer', 'profession_trainer'],
    'cerrotajo': ['quests', 'inn', 'vendor_general', 'repair', 'class_trainer', 'profession_trainer', 'flight_master'],
    'orgrimmar': ['quests', 'inn', 'bank', 'auction_house', 'vendor_general', 'repair', 'blacksmith', 'class_trainer', 'profession_trainer', 'flight_master', 'stable_master', 'reagent_vendor', 'mailbox'],
    'fuerte_tiragarde': [], // Only hostile, maybe generic
};

// We want to add availableCreatureIds, availableServices and forbiddenServices right after description.
let updatedContent = durotarContent;
updatedContent = updatedContent.replace(/(id:\s*'([^']+)',[\s\S]*?description:\s*'.*?',)(\n\s*isDiscoveredByDefault:)/g, (match, before, id, after) => {
    // Only process subzones, not POIs since they don't have availableCreatureIds or availableServices
    const isPoi = before.includes('parentLocationId');
    if (isPoi) return match;

    const cIds = creatureMapping[id] || [];
    const sIds = servicesMap[id] || (['quests']); // generic default
    const fIds = [] as string[]; // generic default empty list

    const cStr = `availableCreatureIds: [${cIds.map(o => `'${o}'`).join(', ')}],`;
    const sStr = `availableServices: [${sIds.map(o => `'${o.trim()}'`).join(', ')}],`;
    const fStr = `forbiddenServices: [${fIds.map(o => `'${o}'`).join(', ')}],`;

    return `${before}\n    ${cStr}\n    ${sStr}\n    ${fStr}${after}`;
});

fs.writeFileSync(durotarFile, updatedContent, 'utf8');
console.log('Update Complete.');

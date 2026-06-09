import { CreatureKnowledgeRecord } from '../creatures/creatureTypes';

export type LoreSource = 'wow-classic' | 'manual' | 'derived' | 'debug';

export type ServiceId = 
  | 'quests'
  | 'inn'
  | 'vendor_general'
  | 'repair'
  | 'blacksmith'
  | 'class_trainer'
  | 'profession_trainer'
  | 'flight_master'
  | 'bank'
  | 'auction_house'
  | 'stable_master'
  | 'reagent_vendor'
  | 'mailbox';

export interface WorldBaseInfo {
  source: LoreSource;
  canonical: boolean;
  wowZoneName?: string;
  wowSubzoneName?: string;
  loreNotes?: string;
}

export interface WorldLocation extends WorldBaseInfo {
  id: string;
  name: string;
  type: 'continent' | 'zone' | 'location' | 'settlement' | 'road' | 'poi' | 'dungeon';
  parentId?: string;
  continentId: string;
  zoneId: string;
  subzoneGameLevel: number;
  factionControl: 'horde' | 'alliance' | 'neutral' | 'hostile' | 'contested';
  biomeTags: string[];
  regionTags: string[];
  creaturePoolTags: string[];
  resourcePoolTags: string[];
  lootRegionTags: string[];
  connectedLocationIds: string[];
  poiIds: string[];
  shortDescription: string;
  description: string;
  isDiscoveredByDefault: boolean;
  isSafeArea: boolean;
  hasHostileWilderness?: boolean;
  travelNotes?: string;
  npcIds?: string[];
  dangerLevel?: string;
  climateProfile?: string;
  temperatureProfile?: string;
  creatureTags?: string[];
  resourceTags?: string[];
  biome?: string;
  availableCreatureIds?: string[];
  availableServices?: ServiceId[];
  forbiddenServices?: ServiceId[];
}

export interface WorldPoi extends WorldBaseInfo {
  id: string;
  name: string;
  parentLocationId: string;
  type: 'camp' | 'cave' | 'shrine' | 'trainer' | 'vendor' | 'quest' | 'danger' | 'resource' | 'landmark';
  discoveredByDefault: boolean;
  shortDescription: string;
  description: string;
  creaturePoolTags?: string[];
  resourcePoolTags?: string[];
  lootRegionTags?: string[];
  isExplorable: boolean;
  isHostile: boolean;
}

export interface TravelSegment extends WorldBaseInfo {
  id: string;
  routeId: string;
  name: string;
  order: number;
  shortDescription: string;
  biomeTags: string[];
  riskLevel: 'safe' | 'low' | 'medium' | 'high';
  isSafeSegment: boolean;
  travelMinutes?: number;
  possiblePoiIds?: string[];
  encounterTags?: string[];
  resourceTags?: string[];
  lootRegionTags?: string[];
}

export interface TravelRoute {
  id: string;
  fromLocationId: string;
  toLocationId: string;
  isBidirectional: boolean;
  distanceCategory: 'short' | 'medium' | 'long';
  estimatedTravelTime?: string;
  routeType: 'road' | 'wilderness' | 'coast' | 'cave' | 'city_path';
  riskLevel: 'safe' | 'low' | 'medium' | 'high';
  travelNotes?: string;
  segmentIds: string[];
}

export interface ExplorationState {
  currentLocationId: string;
  visitedLocationIds: string[];
  discoveredPoiIds: string[];
  discoveredCreatureIds: string[];
  discoveredResourceIds: string[];
  creatureKnowledgeById?: Record<string, CreatureKnowledgeRecord>;
  atlasNotes?: string;
  pendingDestinationId?: string;
  recentTravelRoutes?: string[];
  lastTravelEventTurn?: number;
}

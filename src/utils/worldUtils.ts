import { ExplorationState, WorldLocation, WorldPoi, TravelRoute, TravelSegment } from '../data/world/worldTypes';
import { worldLocations, worldPois, worldRoutes, worldSegments } from '../data/world/worldDatabase';

export function getLocationById(id: string): WorldLocation | null {
  return worldLocations[id] || null;
}

export function getPoiById(id: string): WorldPoi | null {
  return worldPois[id] || null;
}

export function getCurrentLocation(explorationState: ExplorationState): WorldLocation | null {
  return getLocationById(explorationState.currentLocationId);
}

export function getConnectedLocations(locationId: string): WorldLocation[] {
  const loc = getLocationById(locationId);
  if (!loc) return [];
  return loc.connectedLocationIds
    .map(id => getLocationById(id))
    .filter((l): l is WorldLocation => l !== null);
}

export const CONNECTION_TIMES_MINUTES: Record<string, Record<string, number>> = {
  'valle_de_los_retos': {
    'playa_lanza_negra': 30,
  },
  'playa_lanza_negra': {
    'aldea_senjin': 45,
    'valle_de_los_retos': 30,
  },
  'cerrotajo': {
    'orgrimmar': 60,
  },
  'orgrimmar': {
    'cerrotajo': 60,
  }
};

export function getTravelTimeBetweenAdjacent(fromId: string, toId: string): number {
  if (CONNECTION_TIMES_MINUTES[fromId] && CONNECTION_TIMES_MINUTES[fromId][toId]) return CONNECTION_TIMES_MINUTES[fromId][toId];
  if (CONNECTION_TIMES_MINUTES[toId] && CONNECTION_TIMES_MINUTES[toId][fromId]) return CONNECTION_TIMES_MINUTES[toId][fromId];
  return 45; // default fallback
}

export function findRoute(startId: string, endId: string): WorldLocation[] {
  if (!worldLocations[startId] || !worldLocations[endId]) return [];
  if (startId === endId) return [worldLocations[startId]];

  const queue: string[][] = [[startId]];
  const visited = new Set<string>([startId]);

  while (queue.length > 0) {
    const path = queue.shift()!;
    const lastId = path[path.length - 1];

    if (lastId === endId) {
      return path.map(id => worldLocations[id]).filter((loc): loc is WorldLocation => loc !== null);
    }

    const currentLoc = worldLocations[lastId];
    if (currentLoc) {
      for (const nextId of currentLoc.connectedLocationIds) {
        if (!visited.has(nextId)) {
          visited.add(nextId);
          queue.push([...path, nextId]);
        }
      }
    }
  }

  return [];
}

export function getRouteForPath(path: WorldLocation[]): { route: TravelRoute; segments: TravelSegment[] } | null {
  if (path.length < 2) return null;
  const start = path[0];
  const end = path[path.length - 1];

  const segments: TravelSegment[] = path.slice(1).map((loc, index) => {
    const fromLocId = path[index].id;
    return {
      id: `seg_${loc.id}`,
      routeId: `route_${start.id}_TO_${end.id}`,
      name: loc.name,
      order: index + 1,
      shortDescription: loc.shortDescription,
      biomeTags: loc.biomeTags || [],
      riskLevel: loc.dangerLevel === 'Alto' ? 'high' : loc.dangerLevel?.includes('Medio') ? 'medium' : 'low',
      isSafeSegment: (loc.isSafeArea && !loc.hasHostileWilderness) || false,
      travelMinutes: getTravelTimeBetweenAdjacent(fromLocId, loc.id),
      source: loc.source,
      canonical: loc.canonical,
      wowZoneName: loc.wowZoneName,
      wowSubzoneName: loc.wowSubzoneName,
      loreNotes: loc.loreNotes
    };
  });

  const route: TravelRoute = {
    id: `route_${start.id}_TO_${end.id}`,
    fromLocationId: start.id,
    toLocationId: end.id,
    isBidirectional: true,
    distanceCategory: path.length <= 3 ? 'short' : path.length <= 5 ? 'medium' : 'long',
    routeType: 'wilderness',
    riskLevel: segments.some(s => s.riskLevel === 'high') ? 'high' : segments.some(s => s.riskLevel === 'medium') ? 'medium' : 'low',
    travelNotes: `Una travesía atravesando ${segments.map(s => s.name).join(', ')}.`,
    segmentIds: segments.map(s => s.id)
  };

  return { route, segments };
}

export function canTravelBetween(fromLocationId: string, toLocationId: string): boolean {
  return findRoute(fromLocationId, toLocationId).length >= 2;
}

export function getRoutesFromLocation(locationId: string): TravelRoute[] {
  const loc = worldLocations[locationId];
  if (!loc) return [];
  return loc.connectedLocationIds.map(nextId => {
    const route = getRouteBetween(locationId, nextId);
    return route;
  }).filter((r): r is TravelRoute => r !== null);
}

export function getRouteBetween(fromId: string, toId: string): TravelRoute | null {
  const path = findRoute(fromId, toId);
  const routeData = getRouteForPath(path);
  return routeData ? routeData.route : null;
}

export function getSegmentsForRoute(routeId: string, reversed: boolean = false): TravelSegment[] {
  const cleanId = routeId.replace('route_', '');
  const parts = cleanId.split('_TO_');
  if (parts.length === 2) {
    const fromId = parts[0];
    const toId = parts[1];
    const path = findRoute(fromId, toId);
    const routeData = getRouteForPath(path);
    if (routeData) {
      return reversed ? [...routeData.segments].reverse() : routeData.segments;
    }
  }
  return [];
}

export function travelToLocation(
  explorationState: ExplorationState, 
  destinationId: string
): { success: boolean; state: ExplorationState; routeUsed?: TravelRoute; segmentsUsed?: TravelSegment[]; error?: string } {
  if (!canTravelBetween(explorationState.currentLocationId, destinationId)) {
    return { success: false, state: explorationState, error: 'La ubicación de destino no está conectada con tu ubicación actual o no se encuentra ruta.' };
  }
  
  const fromId = explorationState.currentLocationId;
  const path = findRoute(fromId, destinationId);
  const routeData = getRouteForPath(path);
  
  const newState = { ...explorationState };
  newState.currentLocationId = destinationId;
  
  const pathIds = path.map(loc => loc.id);
  const newVisited = new Set([...newState.visitedLocationIds, ...pathIds]);
  newState.visitedLocationIds = Array.from(newVisited);
  
  // Implicitly discover POIs that are "discoveredByDefault" in the new location
  const pois = getPoisForLocation(destinationId);
  let newlyDiscoveredPois = false;
  for (const poi of pois) {
    if (poi.discoveredByDefault && !newState.discoveredPoiIds.includes(poi.id)) {
      if (!newlyDiscoveredPois) {
         newState.discoveredPoiIds = [...newState.discoveredPoiIds];
         newlyDiscoveredPois = true;
      }
      newState.discoveredPoiIds.push(poi.id);
    }
  }

  return { success: true, state: newState, routeUsed: routeData?.route || undefined, segmentsUsed: routeData?.segments };
}

export function getPoisForLocation(locationId: string): WorldPoi[] {
  return Object.values(worldPois).filter(poi => poi.parentLocationId === locationId);
}

export function discoverPoi(explorationState: ExplorationState, poiId: string): ExplorationState {
  if (explorationState.discoveredPoiIds.includes(poiId)) {
    return explorationState;
  }
  return {
    ...explorationState,
    discoveredPoiIds: [...explorationState.discoveredPoiIds, poiId]
  };
}

export function visitLocation(explorationState: ExplorationState, locationId: string): ExplorationState {
  if (explorationState.visitedLocationIds.includes(locationId)) {
    return explorationState;
  }
  return {
    ...explorationState,
    visitedLocationIds: [...explorationState.visitedLocationIds, locationId]
  };
}

export function getLootRegionTagsForLocation(locationId: string): string[] {
  const loc = getLocationById(locationId);
  return loc ? loc.lootRegionTags : [];
}

export function getCreaturePoolTagsForLocation(locationId: string): string[] {
  const loc = getLocationById(locationId);
  return loc ? loc.creaturePoolTags : [];
}

export function getResourcePoolTagsForLocation(locationId: string): string[] {
  const loc = getLocationById(locationId);
  return loc ? loc.resourcePoolTags : [];
}

export function validateWorldDatabase(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Check locations
  for (const [id, loc] of Object.entries(worldLocations)) {
    if (loc.id !== id) errors.push(`Location ID mismatch: Key is ${id}, but loc.id is ${loc.id}`);
    for (const connectedId of loc.connectedLocationIds) {
      if (!worldLocations[connectedId]) {
        errors.push(`Location '${id}' references connected location '${connectedId}' which does not exist.`);
      } else {
        // Must be bidirectional unless specified otherwise. We assume bidirectional for all our current connections.
        if (!worldLocations[connectedId].connectedLocationIds.includes(id)) {
           errors.push(`Connection between '${id}' and '${connectedId}' is not bidirectional.`);
        }
      }
    }
    for (const poiId of loc.poiIds) {
      if (!worldPois[poiId]) {
        errors.push(`Location '${id}' references POI '${poiId}' which does not exist.`);
      }
    }
  }

  // Check POIs
  for (const [id, poi] of Object.entries(worldPois)) {
    if (poi.id !== id) errors.push(`POI ID mismatch: Key is ${id}, but poi.id is ${poi.id}`);
    if (!worldLocations[poi.parentLocationId]) {
       errors.push(`POI '${id}' references parentLocationId '${poi.parentLocationId}' which does not exist.`);
    } else if (!worldLocations[poi.parentLocationId].poiIds.includes(id)) {
       errors.push(`POI '${id}' parentLocationId is '${poi.parentLocationId}', but that location does not include it in poiIds.`);
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

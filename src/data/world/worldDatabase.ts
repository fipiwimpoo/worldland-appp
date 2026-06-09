import { WorldLocation, WorldPoi, TravelRoute, TravelSegment } from './worldTypes';
import { durotarLocations, durotarPois } from './zones/durotar';
import { durotarRoutes, durotarSegments } from './zones/durotarRoutes';

export const worldLocations: Record<string, WorldLocation> = {
  ...durotarLocations
};

export const worldPois: Record<string, WorldPoi> = {
  ...durotarPois
};

export const worldRoutes: Record<string, TravelRoute> = {
  ...durotarRoutes
};

export const worldSegments: Record<string, TravelSegment> = {
  ...durotarSegments
};

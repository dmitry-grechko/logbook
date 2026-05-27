export type GeoPoint = { lat: number; lng: number };

export const HERO_ROUTES: [GeoPoint, GeoPoint][] = [
  [{ lat: 37.619, lng: -122.375 }, { lat: 51.47, lng: -0.454 }],
  [{ lat: 51.47, lng: -0.454 }, { lat: 35.772, lng: 140.393 }],
  [{ lat: 37.619, lng: -122.375 }, { lat: 25.253, lng: 55.366 }],
  [{ lat: 25.253, lng: 55.366 }, { lat: -33.939, lng: 151.175 }],
  [{ lat: 35.772, lng: 140.393 }, { lat: 1.364, lng: 103.991 }],
  [{ lat: 40.64, lng: -73.779 }, { lat: 49.01, lng: 2.548 }],
];

export const LANDING_ROUTES: [GeoPoint, GeoPoint][] = [
  ...HERO_ROUTES,
  [{ lat: 1.364, lng: 103.991 }, { lat: -33.939, lng: 151.175 }],
  [{ lat: 37.619, lng: -122.375 }, { lat: 33.64, lng: -84.427 }],
];

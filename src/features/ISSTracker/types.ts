export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  description?: string;
  createdAt: number;
  updatedAt?: number;
}

export interface LocationCoordinates {
  latitude: number;
  longitude: number;
}

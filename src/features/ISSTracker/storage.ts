import { createMMKV, useMMKVObject } from 'react-native-mmkv';
import { SavedLocation } from './types';

export const mmkvStorage = createMMKV({
  id: 'iss-saved-locations-storage',
});

export const STORAGE_KEY_SAVED_LOCATIONS = 'saved_locations';

export const getSavedLocationsFromStorage = (): SavedLocation[] => {
  try {
    const raw = mmkvStorage.getString(STORAGE_KEY_SAVED_LOCATIONS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Failed to parse saved locations from MMKV:', error);
    return [];
  }
};

export const saveLocationsToStorage = (locations: SavedLocation[]) => {
  try {
    mmkvStorage.set(STORAGE_KEY_SAVED_LOCATIONS, JSON.stringify(locations));
  } catch (error) {
    console.error('Failed to write saved locations to MMKV:', error);
  }
};

export const useSavedLocations = () => {
  const [locations, setLocations] = useMMKVObject<SavedLocation[]>(
    STORAGE_KEY_SAVED_LOCATIONS,
    mmkvStorage
  );

  const list = locations ?? [];

  const addLocation = (item: {
    name: string;
    latitude: number;
    longitude: number;
    description?: string;
  }): SavedLocation => {
    const newLocation: SavedLocation = {
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      name: item.name.trim(),
      latitude: item.latitude,
      longitude: item.longitude,
      description: item.description?.trim(),
      createdAt: Date.now(),
    };

    const updated = [newLocation, ...list];
    setLocations(updated);
    return newLocation;
  };

  const updateLocation = (
    id: string,
    updates: Partial<{
      name: string;
      latitude: number;
      longitude: number;
      description?: string;
    }>
  ): SavedLocation | null => {
    let updatedItem: SavedLocation | null = null;
    const updated = list.map((item) => {
      if (item.id === id) {
        updatedItem = {
          ...item,
          ...updates,
          name: updates.name !== undefined ? updates.name.trim() : item.name,
          description:
            updates.description !== undefined
              ? updates.description.trim()
              : item.description,
          updatedAt: Date.now(),
        };
        return updatedItem;
      }
      return item;
    });

    if (updatedItem) {
      setLocations(updated);
    }
    return updatedItem;
  };

  const deleteLocation = (id: string): boolean => {
    const prevLen = list.length;
    const updated = list.filter((item) => item.id !== id);
    if (updated.length !== prevLen) {
      setLocations(updated);
      return true;
    }
    return false;
  };

  return {
    savedLocations: list,
    addLocation,
    updateLocation,
    deleteLocation,
  };
};

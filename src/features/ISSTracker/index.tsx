import React, { useEffect, useRef, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import * as Location from "expo-location";
import {
  Camera,
  CameraRef,
  Map,
  Marker,
  UserLocation,
} from "@maplibre/maplibre-react-native";
import { MapPin, Navigation } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/shared/hooks/useTheme";
import { useSavedLocations } from "./storage";
import { SavedLocation } from "./types";
import { FloatingActions } from "./components/FloatingActions";
import { SaveLocationModal } from "./components/SaveLocationModal";
import { SavedLocationsModal } from "./components/SavedLocationsModal";
import { ChosenLocationBanner } from "./components/ChosenLocationBanner";
import { SelectedSavedLocationCard } from "./components/SelectedSavedLocationCard";

export default function ISSTracker() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraRef>(null);

  // Saved locations from MMKV
  const { savedLocations, addLocation, updateLocation, deleteLocation } =
    useSavedLocations();

  // Location states
  const [currentLocationCoords, setCurrentLocationCoords] = useState<
    [number, number] | null
  >(null); // [lng, lat]
  const [currentPointerCoords, setCurrentPointerCoords] = useState<
    [number, number] | null
  >(null); // [lng, lat]
  const [chosenLocationCoords, setChosenLocationCoords] = useState<
    [number, number] | null
  >(null); // [lng, lat]
  const [selectedSavedLocation, setSelectedSavedLocation] =
    useState<SavedLocation | null>(null);

  // UI state
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaveModalVisible, setIsSaveModalVisible] = useState(false);
  const [isSavedListModalVisible, setIsSavedListModalVisible] =
    useState(false);
  const [editingLocation, setEditingLocation] =
    useState<SavedLocation | null>(null);
  const [modalSourceType, setModalSourceType] = useState<
    "current" | "chosen" | "custom"
  >("current");
  const [modalInitialValues, setModalInitialValues] = useState<{
    name?: string;
    latitude: number;
    longitude: number;
    description?: string;
  } | null>(null);

  // Initial location fetch
  useEffect(() => {
    (async () => {
      try {
        const { status } =
          await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          console.log("Location permission denied");
          return;
        }

        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

        const coords: [number, number] = [
          location.coords.longitude,
          location.coords.latitude,
        ];
        setCurrentLocationCoords(coords);
        setCurrentPointerCoords(coords);
      } catch (error) {
        console.warn("Could not retrieve initial location:", error);
      }
    })();
  }, []);

  // Floating Button 1: Refresh and set pointer to current location
  const handleRefreshCurrentLocation = async () => {
    try {
      setIsRefreshing(true);
      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "Please grant location permission to find your current location."
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const coords: [number, number] = [
        location.coords.longitude,
        location.coords.latitude,
      ];

      setCurrentLocationCoords(coords);
      setCurrentPointerCoords(coords);

      // Dismiss any selected card
      setSelectedSavedLocation(null);

      // Animate map camera to current location
      cameraRef.current?.flyTo({
        center: coords,
        zoom: 15,
        duration: 1000,
      });
    } catch (error) {
      console.error("Failed to refresh current location:", error);
      Alert.alert(
        "Location Error",
        "Could not retrieve your current location. Please ensure GPS is enabled."
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  // Floating Button 2: Add current location or chosen location to saved list
  const handleOpenAddModal = () => {
    setSelectedSavedLocation(null);
    setEditingLocation(null);

    if (chosenLocationCoords) {
      setModalInitialValues({
        latitude: chosenLocationCoords[1],
        longitude: chosenLocationCoords[0],
      });
      setModalSourceType("chosen");
    } else if (currentLocationCoords) {
      setModalInitialValues({
        latitude: currentLocationCoords[1],
        longitude: currentLocationCoords[0],
      });
      setModalSourceType("current");
    } else {
      setModalInitialValues({
        latitude: 0,
        longitude: 0,
      });
      setModalSourceType("custom");
    }

    setIsSaveModalVisible(true);
  };

  // Handle map tap to pick a location
  const handleMapPress = (e: any) => {
    const coords = e?.nativeEvent?.lngLat || e?.geometry?.coordinates;
    if (
      coords &&
      Array.isArray(coords) &&
      coords.length >= 2 &&
      typeof coords[0] === "number" &&
      typeof coords[1] === "number" &&
      !isNaN(coords[0]) &&
      !isNaN(coords[1])
    ) {
      setChosenLocationCoords([coords[0], coords[1]]);
      setSelectedSavedLocation(null);
    }
  };

  // Save location submission handler
  const handleSaveLocation = (data: {
    name: string;
    latitude: number;
    longitude: number;
    description?: string;
  }) => {
    if (editingLocation) {
      updateLocation(editingLocation.id, data);
      setEditingLocation(null);
      // Update selected card if currently shown
      if (selectedSavedLocation?.id === editingLocation.id) {
        setSelectedSavedLocation({
          ...selectedSavedLocation,
          ...data,
        });
      }
    } else {
      const created = addLocation(data);
      // Clear temporary chosen spot
      setChosenLocationCoords(null);
      // Center camera to new location
      cameraRef.current?.flyTo({
        center: [created.longitude, created.latitude],
        zoom: 15,
        duration: 1000,
      });
    }
  };

  // Edit location trigger
  const handleEditLocation = (location: SavedLocation) => {
    setEditingLocation(location);
    setModalInitialValues({
      name: location.name,
      latitude: location.latitude,
      longitude: location.longitude,
      description: location.description,
    });
    setModalSourceType("custom");
    setIsSavedListModalVisible(false);
    setIsSaveModalVisible(true);
  };

  // Select location from list
  const handleSelectFromList = (location: SavedLocation) => {
    setSelectedSavedLocation(location);
    setChosenLocationCoords(null);
    cameraRef.current?.flyTo({
      center: [location.longitude, location.latitude],
      zoom: 15,
      duration: 1000,
    });
  };

  return (
    <View style={styles.container}>
      <Map
        style={styles.map}
        mapStyle="https://tiles.openfreemap.org/styles/liberty"
        onPress={handleMapPress}
      >
        <Camera
          ref={cameraRef}
          initialViewState={{
            center: [0, 0],
            zoom: 15,
          }}
          trackUserLocation="default"
          zoom={15}
        />

        <UserLocation animated={true} />

        {/* Current Location Pointer Marker */}
        {currentPointerCoords ? (
          <Marker
            id="current-pointer-marker"
            lngLat={currentPointerCoords}
            anchor="center"
          >
            <View style={styles.currentPointer}>
              <View style={styles.currentPointerPulse} />
              <View style={styles.currentPointerCenter}>
                <Navigation size={13} color="#FFFFFF" />
              </View>
            </View>
          </Marker>
        ) : null}

        {/* Chosen Location Marker on Map */}
        {chosenLocationCoords ? (
          <Marker
            id="chosen-location-marker"
            lngLat={chosenLocationCoords}
            anchor="bottom"
          >
            <View style={styles.chosenMarker}>
              <View style={styles.chosenMarkerPin}>
                <MapPin size={18} color="#FFFFFF" />
              </View>
              <View style={styles.chosenMarkerStem} />
            </View>
          </Marker>
        ) : null}

        {/* Saved Locations Markers */}
        {savedLocations.map((item) => (
          <Marker
            key={item.id}
            id={`saved-marker-${item.id}`}
            lngLat={[item.longitude, item.latitude]}
            anchor="bottom"
            onPress={() => {
              setSelectedSavedLocation(item);
              setChosenLocationCoords(null);
            }}
          >
            <View style={styles.savedMarker}>
              <View
                style={[
                  styles.savedMarkerLabel,
                  {
                    backgroundColor: theme.background,
                    borderColor: theme.backgroundElement,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.savedMarkerLabelText,
                    { color: theme.text },
                  ]}
                  numberOfLines={1}
                >
                  {item.name}
                </Text>
              </View>
              <View style={styles.savedMarkerPin}>
                <MapPin size={16} color="#FFFFFF" />
              </View>
              <View style={styles.savedMarkerStem} />
            </View>
          </Marker>
        ))}
      </Map>

      {/* Floating Buttons and Saved Locations Mechanism */}
      <FloatingActions
        onRefreshLocation={handleRefreshCurrentLocation}
        onAddLocation={handleOpenAddModal}
        onOpenSavedList={() => setIsSavedListModalVisible(true)}
        isRefreshing={isRefreshing}
        savedCount={savedLocations.length}
        bottomInset={insets.bottom}
        topInset={insets.top}
        hasChosenLocation={!!chosenLocationCoords}
      />

      {/* Chosen Location Bottom Banner */}
      {chosenLocationCoords && !selectedSavedLocation ? (
        <ChosenLocationBanner
          coordinates={chosenLocationCoords}
          onSave={handleOpenAddModal}
          onClear={() => setChosenLocationCoords(null)}
          bottomInset={insets.bottom}
        />
      ) : null}

      {/* Selected Saved Marker Details Card */}
      {selectedSavedLocation ? (
        <SelectedSavedLocationCard
          location={selectedSavedLocation}
          onClose={() => setSelectedSavedLocation(null)}
          onEdit={handleEditLocation}
          onDelete={(id) => {
            deleteLocation(id);
            setSelectedSavedLocation(null);
          }}
          bottomInset={insets.bottom}
        />
      ) : null}

      {/* Save / Edit Location Modal */}
      <SaveLocationModal
        visible={isSaveModalVisible}
        onClose={() => {
          setIsSaveModalVisible(false);
          setEditingLocation(null);
        }}
        onSave={handleSaveLocation}
        initialValues={modalInitialValues}
        isEditing={!!editingLocation}
        sourceType={modalSourceType}
      />

      {/* Saved Locations List Modal */}
      <SavedLocationsModal
        visible={isSavedListModalVisible}
        onClose={() => setIsSavedListModalVisible(false)}
        savedLocations={savedLocations}
        onSelectLocation={handleSelectFromList}
        onEditLocation={handleEditLocation}
        onDeleteLocation={deleteLocation}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  currentPointer: {
    alignItems: "center",
    justifyContent: "center",
    width: 36,
    height: 36,
  },
  currentPointerPulse: {
    position: "absolute",
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(33, 150, 243, 0.25)",
    borderWidth: 1.5,
    borderColor: "rgba(33, 150, 243, 0.6)",
  },
  currentPointerCenter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#2196F3",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 3,
  },
  chosenMarker: {
    alignItems: "center",
  },
  chosenMarkerPin: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#FF9800",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  chosenMarkerStem: {
    width: 3,
    height: 8,
    backgroundColor: "#FF9800",
    borderRadius: 1.5,
  },
  savedMarker: {
    alignItems: "center",
  },
  savedMarkerLabel: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
    maxWidth: 120,
  },
  savedMarkerLabelText: {
    fontSize: 11,
    fontWeight: "700",
  },
  savedMarkerPin: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#2196F3",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 4,
  },
  savedMarkerStem: {
    width: 3,
    height: 7,
    backgroundColor: "#2196F3",
    borderRadius: 1.5,
  },
});
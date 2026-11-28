import React, { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  Bookmark,
  MapPin,
  Navigation,
  Pencil,
  Trash,
  X,
  Search,
} from "lucide-react-native";
import { useTheme } from "@/shared/hooks/useTheme";
import { SavedLocation } from "../types";

interface SavedLocationsModalProps {
  visible: boolean;
  onClose: () => void;
  savedLocations: SavedLocation[];
  onSelectLocation: (location: SavedLocation) => void;
  onEditLocation: (location: SavedLocation) => void;
  onDeleteLocation: (id: string) => void;
}

export const SavedLocationsModal: React.FC<SavedLocationsModalProps> = ({
  visible,
  onClose,
  savedLocations,
  onSelectLocation,
  onEditLocation,
  onDeleteLocation,
}) => {
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredLocations = useMemo(() => {
    if (!searchQuery.trim()) return savedLocations;
    const query = searchQuery.toLowerCase().trim();
    return savedLocations.filter(
      (loc) =>
        loc.name.toLowerCase().includes(query) ||
        loc.description?.toLowerCase().includes(query) ||
        loc.latitude.toString().includes(query) ||
        loc.longitude.toString().includes(query)
    );
  }, [savedLocations, searchQuery]);

  const confirmDelete = (location: SavedLocation) => {
    Alert.alert(
      "Delete Location",
      `Are you sure you want to delete "${location.name}" from your saved locations?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => onDeleteLocation(location.id),
        },
      ]
    );
  };

  const renderLocationItem = ({ item }: { item: SavedLocation }) => {
    const formattedLat = item.latitude.toFixed(4);
    const formattedLng = item.longitude.toFixed(4);

    return (
      <View
        style={[
          styles.itemCard,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: theme.backgroundSelected,
          },
        ]}
      >
        <Pressable
          style={styles.itemInfo}
          onPress={() => {
            onSelectLocation(item);
            onClose();
          }}
        >
          <View style={styles.itemHeader}>
            <View style={styles.pinIconBadge}>
              <MapPin size={16} color="#FFFFFF" />
            </View>
            <Text
              style={[styles.itemName, { color: theme.text }]}
              numberOfLines={1}
            >
              {item.name}
            </Text>
          </View>

          <Text
            style={[styles.itemCoords, { color: theme.textSecondary }]}
          >
            {formattedLat}°, {formattedLng}°
          </Text>

          {item.description ? (
            <Text
              style={[styles.itemDesc, { color: theme.textSecondary }]}
              numberOfLines={2}
            >
              {item.description}
            </Text>
          ) : null}
        </Pressable>

        <View style={styles.itemActions}>
          {/* Navigate / Show on Map */}
          <Pressable
            style={[
              styles.actionIconButton,
              { backgroundColor: theme.backgroundSelected },
            ]}
            onPress={() => {
              onSelectLocation(item);
              onClose();
            }}
            hitSlop={6}
            accessibilityLabel="Show on map"
          >
            <Navigation size={16} color="#2196F3" />
          </Pressable>

          {/* Edit */}
          <Pressable
            style={[
              styles.actionIconButton,
              { backgroundColor: theme.backgroundSelected },
            ]}
            onPress={() => {
              onEditLocation(item);
            }}
            hitSlop={6}
            accessibilityLabel="Edit location"
          >
            <Pencil size={16} color={theme.text} />
          </Pressable>

          {/* Delete */}
          <Pressable
            style={[
              styles.actionIconButton,
              styles.deleteButton,
            ]}
            onPress={() => confirmDelete(item)}
            hitSlop={6}
            accessibilityLabel="Delete location"
          >
            <Trash size={16} color="#E53935" />
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View
          style={[
            styles.modalContent,
            {
              backgroundColor: theme.background,
              borderColor: theme.backgroundElement,
            },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <View
                style={[
                  styles.iconWrap,
                  { backgroundColor: theme.backgroundElement },
                ]}
              >
                <Bookmark size={20} color="#2196F3" />
              </View>
              <View>
                <Text style={[styles.title, { color: theme.text }]}>
                  Saved Locations
                </Text>
                <Text
                  style={[
                    styles.counterSubtitle,
                    { color: theme.textSecondary },
                  ]}
                >
                  {savedLocations.length}{" "}
                  {savedLocations.length === 1 ? "location" : "locations"}{" "}
                  saved
                </Text>
              </View>
            </View>
            <Pressable
              onPress={onClose}
              style={[
                styles.closeButton,
                { backgroundColor: theme.backgroundElement },
              ]}
              hitSlop={8}
            >
              <X size={18} color={theme.text} />
            </Pressable>
          </View>

          {/* Search bar if list has items */}
          {savedLocations.length > 0 ? (
            <View
              style={[
                styles.searchBar,
                {
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.backgroundSelected,
                },
              ]}
            >
              <Search size={16} color={theme.textSecondary} />
              <TextInput
                style={[styles.searchInput, { color: theme.text }]}
                placeholder="Search saved locations..."
                placeholderTextColor={theme.textSecondary}
                value={searchQuery}
                onChangeText={setSearchQuery}
                clearButtonMode="while-editing"
              />
              {searchQuery ? (
                <Pressable onPress={() => setSearchQuery("")} hitSlop={6}>
                  <X size={14} color={theme.textSecondary} />
                </Pressable>
              ) : null}
            </View>
          ) : null}

          {/* List or Empty State */}
          {filteredLocations.length > 0 ? (
            <FlatList
              data={filteredLocations}
              keyExtractor={(item) => item.id}
              renderItem={renderLocationItem}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <View
                style={[
                  styles.emptyIconWrap,
                  { backgroundColor: theme.backgroundElement },
                ]}
              >
                <MapPin size={36} color={theme.textSecondary} />
              </View>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                {savedLocations.length === 0
                  ? "No Saved Locations Yet"
                  : "No Locations Match Search"}
              </Text>
              <Text
                style={[
                  styles.emptySubtitle,
                  { color: theme.textSecondary },
                ]}
              >
                {savedLocations.length === 0
                  ? 'Tap the "+" FAB on the map or select a spot to bookmark locations like "My college" or viewing spots.'
                  : "Try a different search term to find your saved spot."}
              </Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.45)",
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingTop: 16,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === "ios" ? 36 : 24,
    maxHeight: "85%",
    minHeight: "45%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
  },
  counterSubtitle: {
    fontSize: 13,
    marginTop: 2,
    fontWeight: "500",
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    height: 42,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 14,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
  },
  listContent: {
    paddingBottom: 16,
  },
  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1,
  },
  itemInfo: {
    flex: 1,
    marginRight: 12,
  },
  itemHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  pinIconBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#2196F3",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  itemName: {
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
  },
  itemCoords: {
    fontSize: 13,
    fontWeight: "500",
    marginLeft: 30,
  },
  itemDesc: {
    fontSize: 12,
    marginTop: 4,
    marginLeft: 30,
    fontStyle: "italic",
  },
  itemActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  actionIconButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteButton: {
    backgroundColor: "#FFEBEE",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyIconWrap: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "600",
    marginBottom: 6,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    maxWidth: 280,
  },
});

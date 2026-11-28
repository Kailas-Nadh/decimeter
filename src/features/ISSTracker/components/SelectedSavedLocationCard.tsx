import React from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Bookmark, Pencil, Trash, X } from "lucide-react-native";
import { useTheme } from "@/shared/hooks/useTheme";
import { SavedLocation } from "../types";

interface SelectedSavedLocationCardProps {
  location: SavedLocation;
  onClose: () => void;
  onEdit: (location: SavedLocation) => void;
  onDelete: (id: string) => void;
  bottomInset?: number;
}

export const SelectedSavedLocationCard: React.FC<
  SelectedSavedLocationCardProps
> = ({ location, onClose, onEdit, onDelete, bottomInset = 0 }) => {
  const theme = useTheme();

  const confirmDelete = () => {
    Alert.alert(
      "Delete Location",
      `Are you sure you want to delete "${location.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            onDelete(location.id);
            onClose();
          },
        },
      ]
    );
  };

  return (
    <View
      style={[
        styles.card,
        {
          bottom: Math.max(bottomInset + 16, 24),
          backgroundColor: theme.background,
          borderColor: theme.backgroundElement,
        },
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={styles.titleRow}>
          <View style={styles.iconWrap}>
            <Bookmark size={16} color="#FFFFFF" />
          </View>
          <View style={styles.textWrap}>
            <Text
              style={[styles.name, { color: theme.text }]}
              numberOfLines={1}
            >
              {location.name}
            </Text>
            <Text
              style={[styles.coords, { color: theme.textSecondary }]}
            >
              {location.latitude.toFixed(5)}°,{" "}
              {location.longitude.toFixed(5)}°
            </Text>
          </View>
        </View>

        <Pressable
          style={[
            styles.closeButton,
            { backgroundColor: theme.backgroundElement },
          ]}
          onPress={onClose}
          hitSlop={6}
        >
          <X size={16} color={theme.text} />
        </Pressable>
      </View>

      {location.description ? (
        <Text
          style={[styles.description, { color: theme.textSecondary }]}
          numberOfLines={2}
        >
          {location.description}
        </Text>
      ) : null}

      <View style={styles.actionRow}>
        <Pressable
          style={[
            styles.actionButton,
            { backgroundColor: theme.backgroundElement },
          ]}
          onPress={() => onEdit(location)}
        >
          <Pencil size={14} color={theme.text} />
          <Text style={[styles.actionButtonText, { color: theme.text }]}>
            Edit
          </Text>
        </Pressable>

        <Pressable
          style={[styles.actionButton, styles.deleteButton]}
          onPress={confirmDelete}
        >
          <Trash size={14} color="#E53935" />
          <Text style={[styles.actionButtonText, { color: "#E53935" }]}>
            Delete
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    position: "absolute",
    left: 16,
    right: 86, // Leave space for floating buttons
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
    zIndex: 9,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 8,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#2196F3",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  textWrap: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: "700",
  },
  coords: {
    fontSize: 12,
    fontWeight: "500",
    marginTop: 1,
  },
  closeButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  description: {
    fontSize: 12,
    marginTop: 6,
    lineHeight: 16,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    gap: 8,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    gap: 6,
  },
  deleteButton: {
    backgroundColor: "#FFEBEE",
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: "600",
  },
});

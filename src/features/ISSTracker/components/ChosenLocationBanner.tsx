import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MapPin, Plus, X } from "lucide-react-native";
import { useTheme } from "@/shared/hooks/useTheme";

interface ChosenLocationBannerProps {
  coordinates: [number, number]; // [longitude, latitude]
  onSave: () => void;
  onClear: () => void;
  bottomInset?: number;
}

export const ChosenLocationBanner: React.FC<ChosenLocationBannerProps> = ({
  coordinates,
  onSave,
  onClear,
  bottomInset = 0,
}) => {
  const theme = useTheme();
  const [lng, lat] = coordinates;

  return (
    <View
      style={[
        styles.container,
        {
          bottom: Math.max(bottomInset + 16, 24),
          backgroundColor: theme.background,
          borderColor: theme.backgroundElement,
        },
      ]}
    >
      <View style={styles.contentRow}>
        <View style={styles.iconWrap}>
          <MapPin size={18} color="#FFFFFF" />
        </View>

        <View style={styles.textWrap}>
          <Text style={[styles.title, { color: theme.text }]}>
            Selected Location
          </Text>
          <Text style={[styles.coords, { color: theme.textSecondary }]}>
            {lat.toFixed(4)}°, {lng.toFixed(4)}°
          </Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            style={[styles.saveButton]}
            onPress={onSave}
            hitSlop={4}
          >
            <Plus size={16} color="#FFFFFF" />
            <Text style={styles.saveButtonText}>Save</Text>
          </Pressable>

          <Pressable
            style={[
              styles.clearButton,
              { backgroundColor: theme.backgroundElement },
            ]}
            onPress={onClear}
            hitSlop={6}
          >
            <X size={16} color={theme.text} />
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 16,
    right: 86, // Leave space for the floating buttons on right
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 5,
    zIndex: 9,
  },
  contentRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#FF9800",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  textWrap: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 13,
    fontWeight: "700",
  },
  coords: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 1,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2196F3",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 12,
    gap: 4,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  clearButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
});

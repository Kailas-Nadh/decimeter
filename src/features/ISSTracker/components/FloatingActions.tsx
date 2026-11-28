import React from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Bookmark, LocateFixed, Plus } from "lucide-react-native";
import { useTheme } from "@/shared/hooks/useTheme";

interface FloatingActionsProps {
  onRefreshLocation: () => void;
  onAddLocation: () => void;
  onOpenSavedList: () => void;
  isRefreshing?: boolean;
  savedCount: number;
  bottomInset?: number;
  topInset?: number;
  hasChosenLocation?: boolean;
}

export const FloatingActions: React.FC<FloatingActionsProps> = ({
  onRefreshLocation,
  onAddLocation,
  onOpenSavedList,
  isRefreshing = false,
  savedCount,
  bottomInset = 0,
  topInset = 0,
  hasChosenLocation = false,
}) => {
  const theme = useTheme();

  return (
    <>
      {/* Top Floating Pill: Saved Locations Mechanism */}
      <View
        style={[
          styles.topContainer,
          { top: Math.max(topInset + 8, Platform.OS === "ios" ? 54 : 24) },
        ]}
      >
        <Pressable
          style={[
            styles.savedPill,
            {
              backgroundColor: theme.background,
              borderColor: theme.backgroundElement,
            },
          ]}
          onPress={onOpenSavedList}
          accessibilityLabel="View saved locations"
        >
          <View style={styles.savedPillIcon}>
            <Bookmark size={15} color="#FFFFFF" />
          </View>
          <Text style={[styles.savedPillText, { color: theme.text }]}>
            Saved Locations
          </Text>
          <View
            style={[
              styles.countBadge,
              { backgroundColor: theme.backgroundElement },
            ]}
          >
            <Text style={[styles.countBadgeText, { color: theme.text }]}>
              {savedCount}
            </Text>
          </View>
        </Pressable>
      </View>

      {/* Two Floating Buttons on the Right */}
      <View
        style={[
          styles.rightFabsContainer,
          { bottom: Math.max(bottomInset + 80, 100) },
        ]}
      >
        {/* Button 1: Refresh & Set Pointer to Current Location */}
        <Pressable
          style={({ pressed }) => [
            styles.fab,
            styles.refreshFab,
            {
              backgroundColor: theme.background,
              borderColor: theme.backgroundElement,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
          onPress={onRefreshLocation}
          disabled={isRefreshing}
          accessibilityLabel="Refresh and set pointer to current location"
        >
          {isRefreshing ? (
            <ActivityIndicator size="small" color="#2196F3" />
          ) : (
            <LocateFixed size={24} color="#2196F3" />
          )}
        </Pressable>

        {/* Button 2: Add Location FAB */}
        <Pressable
          style={({ pressed }) => [
            styles.fab,
            styles.addFab,
            {
              opacity: pressed ? 0.88 : 1,
              transform: [{ scale: pressed ? 0.96 : 1 }],
            },
          ]}
          onPress={onAddLocation}
          accessibilityLabel="Save location"
        >
          <Plus size={28} color="#FFFFFF" strokeWidth={2.5} />
          {hasChosenLocation ? (
            <View style={styles.pinIndicatorDot} />
          ) : null}
        </Pressable>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  topContainer: {
    position: "absolute",
    left: 16,
    right: 16,
    alignItems: "center",
    zIndex: 10,
  },
  savedPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 7,
    paddingLeft: 8,
    paddingRight: 10,
    borderRadius: 24,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 4,
  },
  savedPillIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#2196F3",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  savedPillText: {
    fontSize: 13,
    fontWeight: "600",
    marginRight: 8,
  },
  countBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  countBadgeText: {
    fontSize: 11,
    fontWeight: "700",
  },
  rightFabsContainer: {
    position: "absolute",
    right: 18,
    alignItems: "center",
    gap: 14,
    zIndex: 10,
  },
  fab: {
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 6,
    elevation: 6,
  },
  refreshFab: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
  },
  addFab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#2196F3",
  },
  pinIndicatorDot: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#4CAF50",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
});

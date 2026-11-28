import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Globe, MapPin, Wifi } from "lucide-react-native";
import { useTheme } from "@/shared/hooks/useTheme";
import { NetworkMetadata } from "../types";

interface NetworkMetadataCardProps {
  metadata: NetworkMetadata | null;
}

export const NetworkMetadataCard: React.FC<NetworkMetadataCardProps> = ({
  metadata,
}) => {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: theme.backgroundSelected,
        },
      ]}
    >
      {/* Top row: Connection Type & IP */}
      <View style={styles.topRow}>
        <View style={styles.badgeRow}>
          <View style={styles.iconWrap}>
            <Wifi size={14} color="#2196F3" />
          </View>
          <Text style={[styles.connectionTypeText, { color: theme.text }]}>
            {metadata?.connectionType || "Wi-Fi / Mobile"}
          </Text>
        </View>

        <View style={styles.ipBadge}>
          <Text style={[styles.ipLabel, { color: theme.textSecondary }]}>
            IP:{" "}
          </Text>
          <Text style={[styles.ipValue, { color: theme.text }]}>
            {metadata?.ip || "Detecting..."}
          </Text>
        </View>
      </View>

      {/* Divider */}
      <View
        style={[styles.divider, { backgroundColor: theme.backgroundSelected }]}
      />

      {/* Bottom rows: ISP & Location */}
      <View style={styles.detailsGrid}>
        <View style={styles.detailItem}>
          <Globe size={14} color={theme.textSecondary} style={styles.detailIcon} />
          <View style={styles.detailTextCol}>
            <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
              PROVIDER (ISP)
            </Text>
            <Text
              style={[styles.detailValue, { color: theme.text }]}
              numberOfLines={1}
            >
              {metadata?.isp || "Detecting ISP..."}
              {metadata?.asn ? ` (${metadata.asn})` : ""}
            </Text>
          </View>
        </View>

        <View style={styles.detailItem}>
          <MapPin size={14} color={theme.textSecondary} style={styles.detailIcon} />
          <View style={styles.detailTextCol}>
            <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>
              LOCATION
            </Text>
            <Text
              style={[styles.detailValue, { color: theme.text }]}
              numberOfLines={1}
            >
              {metadata?.city
                ? `${metadata.city}, ${metadata.country || ""}`
                : metadata?.country || "Detecting Location..."}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(33, 150, 243, 0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  connectionTypeText: {
    fontSize: 14,
    fontWeight: "700",
  },
  ipBadge: {
    flexDirection: "row",
    alignItems: "center",
  },
  ipLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  ipValue: {
    fontSize: 13,
    fontWeight: "700",
  },
  divider: {
    height: 1,
    marginVertical: 10,
  },
  detailsGrid: {
    gap: 8,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  detailIcon: {
    marginRight: 8,
  },
  detailTextCol: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 1,
  },
});

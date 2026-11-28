import React from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  Activity,
  ArrowDown,
  ArrowUp,
  Radio,
} from "lucide-react-native";
import { useTheme } from "@/shared/hooks/useTheme";
import { TestPhase } from "../types";

interface MetricCardsProps {
  downloadMbps: number;
  uploadMbps: number;
  pingMs: number;
  jitterMs: number;
  phase: TestPhase;
}

export const MetricCards: React.FC<MetricCardsProps> = ({
  downloadMbps,
  uploadMbps,
  pingMs,
  jitterMs,
  phase,
}) => {
  const theme = useTheme();

  return (
    <View style={styles.grid}>
      {/* Download Card */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.backgroundElement,
            borderColor:
              phase === "download" ? "#2196F3" : theme.backgroundSelected,
            borderWidth: phase === "download" ? 2 : 1,
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.iconWrap, { backgroundColor: "rgba(33, 150, 243, 0.12)" }]}>
            <ArrowDown size={16} color="#2196F3" />
          </View>
          <Text style={[styles.cardLabel, { color: theme.textSecondary }]}>
            DOWNLOAD
          </Text>
        </View>
        <View style={styles.valueRow}>
          <Text style={[styles.cardValue, { color: theme.text }]}>
            {downloadMbps > 0 ? downloadMbps.toFixed(1) : "--"}
          </Text>
          <Text style={[styles.unit, { color: theme.textSecondary }]}>
            Mbps
          </Text>
        </View>
      </View>

      {/* Upload Card */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.backgroundElement,
            borderColor:
              phase === "upload" ? "#9C27B0" : theme.backgroundSelected,
            borderWidth: phase === "upload" ? 2 : 1,
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.iconWrap, { backgroundColor: "rgba(156, 39, 176, 0.12)" }]}>
            <ArrowUp size={16} color="#9C27B0" />
          </View>
          <Text style={[styles.cardLabel, { color: theme.textSecondary }]}>
            UPLOAD
          </Text>
        </View>
        <View style={styles.valueRow}>
          <Text style={[styles.cardValue, { color: theme.text }]}>
            {uploadMbps > 0 ? uploadMbps.toFixed(1) : "--"}
          </Text>
          <Text style={[styles.unit, { color: theme.textSecondary }]}>
            Mbps
          </Text>
        </View>
      </View>

      {/* Ping Card */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.backgroundElement,
            borderColor:
              phase === "ping" ? "#FF9800" : theme.backgroundSelected,
            borderWidth: phase === "ping" ? 2 : 1,
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.iconWrap, { backgroundColor: "rgba(255, 152, 0, 0.12)" }]}>
            <Activity size={16} color="#FF9800" />
          </View>
          <Text style={[styles.cardLabel, { color: theme.textSecondary }]}>
            PING
          </Text>
        </View>
        <View style={styles.valueRow}>
          <Text style={[styles.cardValue, { color: theme.text }]}>
            {pingMs > 0 ? Math.round(pingMs) : "--"}
          </Text>
          <Text style={[styles.unit, { color: theme.textSecondary }]}>
            ms
          </Text>
        </View>
      </View>

      {/* Jitter Card */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.backgroundElement,
            borderColor:
              phase === "ping" ? "#FFC107" : theme.backgroundSelected,
            borderWidth: phase === "ping" ? 2 : 1,
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.iconWrap, { backgroundColor: "rgba(255, 193, 7, 0.12)" }]}>
            <Radio size={16} color="#FFC107" />
          </View>
          <Text style={[styles.cardLabel, { color: theme.textSecondary }]}>
            JITTER
          </Text>
        </View>
        <View style={styles.valueRow}>
          <Text style={[styles.cardValue, { color: theme.text }]}>
            {jitterMs > 0 ? jitterMs.toFixed(1) : "--"}
          </Text>
          <Text style={[styles.unit, { color: theme.textSecondary }]}>
            ms
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    gap: 10,
    marginVertical: 8,
  },
  card: {
    width: "48%",
    borderRadius: 16,
    padding: 12,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  iconWrap: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  cardLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
  },
  cardValue: {
    fontSize: 24,
    fontWeight: "800",
  },
  unit: {
    fontSize: 12,
    fontWeight: "600",
  },
});

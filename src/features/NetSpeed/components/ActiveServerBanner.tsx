import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { Server, Radio, ShieldCheck } from "lucide-react-native";
import { useTheme } from "@/shared/hooks/useTheme";
import { ActiveServerInfo, TestPhase } from "../types";

interface ActiveServerBannerProps {
  activeServer?: ActiveServerInfo;
  phase: TestPhase;
}

export const ActiveServerBanner: React.FC<ActiveServerBannerProps> = ({
  activeServer,
  phase,
}) => {
  const theme = useTheme();

  // "only during the moment of test"
  if (!activeServer || phase === "idle" || phase === "completed" || phase === "error") {
    return null;
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: "#2196F3",
        },
      ]}
    >
      {/* Top Banner Header with live pulse */}
      <View style={styles.headerRow}>
        <View style={styles.liveBadge}>
          <View style={styles.pulsingDot} />
          <Text style={styles.liveText}>ACTIVE TEST SERVER & API</Text>
        </View>

        <View style={styles.protocolBadge}>
          <ShieldCheck size={12} color="#4CAF50" />
          <Text style={styles.protocolText}>{activeServer.protocol}</Text>
        </View>
      </View>

      {/* Server & Endpoint Info */}
      <View style={styles.body}>
        <View style={styles.serverRow}>
          <Server size={18} color="#2196F3" style={styles.icon} />
          <View style={styles.textColumn}>
            <Text style={[styles.serverName, { color: theme.text }]}>
              {activeServer.name}
            </Text>
            <Text style={[styles.serverHost, { color: theme.textSecondary }]}>
              Host: <Text style={styles.mono}>{activeServer.host}</Text> •{" "}
              {activeServer.location}
            </Text>
          </View>
        </View>

        {/* Active API & Method */}
        <View style={[styles.endpointBox, { backgroundColor: theme.backgroundSelected }]}>
          <Radio size={14} color="#FF9800" style={styles.radioIcon} />
          <View style={styles.endpointTextColumn}>
            <Text style={[styles.methodLabel, { color: theme.text }]}>
              {activeServer.method}
            </Text>
            <Text
              style={[styles.endpointUrl, { color: theme.textSecondary }]}
              numberOfLines={1}
            >
              Endpoint: <Text style={styles.mono}>{activeServer.endpoint}</Text>
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 10,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 12,
    shadowColor: "#2196F3",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  pulsingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#00E676",
  },
  liveText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#00E676",
    letterSpacing: 0.8,
  },
  protocolBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(76, 175, 80, 0.12)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  protocolText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#4CAF50",
  },
  body: {
    gap: 8,
  },
  serverRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    marginRight: 10,
  },
  textColumn: {
    flex: 1,
  },
  serverName: {
    fontSize: 14,
    fontWeight: "700",
  },
  serverHost: {
    fontSize: 12,
    marginTop: 1,
  },
  endpointBox: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  radioIcon: {
    marginRight: 8,
  },
  endpointTextColumn: {
    flex: 1,
  },
  methodLabel: {
    fontSize: 12,
    fontWeight: "700",
  },
  endpointUrl: {
    fontSize: 11,
    marginTop: 1,
  },
  mono: {
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    fontWeight: "600",
  },
});

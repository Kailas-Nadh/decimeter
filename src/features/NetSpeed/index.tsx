import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { History, Play, Square, Wifi } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/shared/hooks/useTheme";
import { useSpeedTest } from "./hooks/useSpeedTest";
import { useSpeedTestHistory } from "./hooks/useSpeedTestHistory";
import { GaugeMeter } from "./components/GaugeMeter";
import { MetricCards } from "./components/MetricCards";
import { NetworkMetadataCard } from "./components/NetworkMetadataCard";
import { ActiveServerBanner } from "./components/ActiveServerBanner";
import { TestHistoryModal } from "./components/TestHistoryModal";

export default function NetSpeed() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [isHistoryModalVisible, setIsHistoryModalVisible] = useState(false);

  const {
    phase,
    currentSpeed,
    progress,
    ping,
    jitter,
    downloadSpeed,
    uploadSpeed,
    activeServer,
    metadata,
    errorMessage,
    startTest,
    stopTest,
  } = useSpeedTest();

  const { history, deleteResult, clearHistory, stats } = useSpeedTestHistory();

  const isTesting =
    phase === "preparing" ||
    phase === "ping" ||
    phase === "download" ||
    phase === "upload";

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.background,
          paddingTop: Math.max(insets.top, Platform.OS === "ios" ? 44 : 20),
        },
      ]}
    >
      {/* Screen Header */}
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <View style={styles.headerIconWrap}>
            <Wifi size={22} color="#2196F3" />
          </View>
          <View>
            <Text style={[styles.headerTitle, { color: theme.text }]}>
              Net Speed
            </Text>
            <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
              High-Accuracy Network Benchmark
            </Text>
          </View>
        </View>

        {/* History Button */}
        <Pressable
          style={({ pressed }) => [
            styles.historyButton,
            {
              backgroundColor: theme.backgroundElement,
              borderColor: theme.backgroundSelected,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
          onPress={() => setIsHistoryModalVisible(true)}
          hitSlop={6}
          accessibilityLabel="View previous test results"
        >
          <History size={18} color="#2196F3" />
          {history.length > 0 ? (
            <View style={styles.historyBadge}>
              <Text style={styles.historyBadgeText}>{history.length}</Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 90 },
        ]}
      >
        {/* Active Test Server Banner (Only displayed during the moment of test) */}
        <ActiveServerBanner activeServer={activeServer} phase={phase} />

        {/* Gauge Speedometer */}
        <GaugeMeter
          speed={phase === "completed" ? downloadSpeed : currentSpeed}
          phase={phase}
          progress={progress}
          ping={ping}
        />

        {/* Metric Cards: Download, Upload, Ping, Jitter */}
        <MetricCards
          downloadMbps={downloadSpeed}
          uploadMbps={uploadSpeed}
          pingMs={ping}
          jitterMs={jitter}
          phase={phase}
        />

        {/* Error message if test failed */}
        {errorMessage ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        {/* Network Metadata Card: IP, ISP, Connection Type, Location */}
        <NetworkMetadataCard metadata={metadata} />

        {/* Main Action Button (Start / Stop) */}
        <View style={styles.actionContainer}>
          {isTesting ? (
            <Pressable
              style={({ pressed }) => [
                styles.actionButton,
                styles.stopButton,
                { opacity: pressed ? 0.85 : 1 },
              ]}
              onPress={stopTest}
              accessibilityLabel="Stop speed test"
            >
              <Square size={18} color="#FFFFFF" fill="#FFFFFF" />
              <Text style={styles.actionButtonText}>Stop Test</Text>
            </Pressable>
          ) : (
            <Pressable
              style={({ pressed }) => [
                styles.actionButton,
                styles.startButton,
                {
                  opacity: pressed ? 0.9 : 1,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                },
              ]}
              onPress={startTest}
              accessibilityLabel="Start speed test"
            >
              <Play size={20} color="#FFFFFF" fill="#FFFFFF" />
              <Text style={styles.actionButtonText}>
                {phase === "completed" ? "Test Again" : "Start Speed Test"}
              </Text>
            </Pressable>
          )}
        </View>
      </ScrollView>

      {/* History Modal for MMKV stored test results */}
      <TestHistoryModal
        visible={isHistoryModalVisible}
        onClose={() => setIsHistoryModalVisible(false)}
        history={history}
        onDeleteResult={deleteResult}
        onClearHistory={clearHistory}
        stats={stats}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(33, 150, 243, 0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 12,
    fontWeight: "500",
  },
  historyButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 9,
    borderRadius: 14,
    borderWidth: 1,
    position: "relative",
  },
  historyBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: "#2196F3",
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 8,
  },
  historyBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
  },
  scrollContent: {
    paddingTop: 4,
  },
  errorBox: {
    backgroundColor: "rgba(229, 57, 53, 0.1)",
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 10,
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: "#E53935",
  },
  errorText: {
    color: "#E53935",
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },
  actionContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  actionButton: {
    height: 54,
    borderRadius: 27,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  startButton: {
    backgroundColor: "#2196F3",
  },
  stopButton: {
    backgroundColor: "#E53935",
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
});

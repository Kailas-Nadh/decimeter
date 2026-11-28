import React from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  Activity,
  ArrowDown,
  ArrowUp,
  History,
  Radio,
  Trash,
  Wifi,
  X,
} from "lucide-react-native";
import { useTheme } from "@/shared/hooks/useTheme";
import { SpeedTestResult } from "../types";

interface TestHistoryModalProps {
  visible: boolean;
  onClose: () => void;
  history: SpeedTestResult[];
  onDeleteResult: (id: string) => void;
  onClearHistory: () => void;
  stats: {
    totalTests: number;
    maxDownload: number;
    maxUpload: number;
    minPing: number;
  };
}

export const TestHistoryModal: React.FC<TestHistoryModalProps> = ({
  visible,
  onClose,
  history,
  onDeleteResult,
  onClearHistory,
  stats,
}) => {
  const theme = useTheme();

  const confirmClearAll = () => {
    Alert.alert(
      "Clear History",
      "Are you sure you want to clear all previous speed test results?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: onClearHistory,
        },
      ]
    );
  };

  const confirmDelete = (item: SpeedTestResult) => {
    Alert.alert(
      "Delete Test Result",
      "Are you sure you want to delete this test result?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => onDeleteResult(item.id),
        },
      ]
    );
  };

  const formatDate = (timestamp: number) => {
    const d = new Date(timestamp);
    return `${d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    })} • ${d.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
  };

  const renderHistoryItem = ({ item }: { item: SpeedTestResult }) => (
    <View
      style={[
        styles.historyCard,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: theme.backgroundSelected,
        },
      ]}
    >
      {/* Card Header */}
      <View style={styles.cardHeader}>
        <View style={styles.headerLeft}>
          <Wifi size={14} color="#2196F3" />
          <Text style={[styles.dateText, { color: theme.textSecondary }]}>
            {formatDate(item.timestamp)}
          </Text>
        </View>

        <Pressable
          style={styles.deleteButton}
          onPress={() => confirmDelete(item)}
          hitSlop={8}
          accessibilityLabel="Delete test result"
        >
          <Trash size={14} color="#E53935" />
        </Pressable>
      </View>

      {/* Primary Metrics Row */}
      <View style={styles.metricsRow}>
        <View style={styles.metricBlock}>
          <View style={styles.metricLabelRow}>
            <ArrowDown size={14} color="#2196F3" />
            <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
              DOWNLOAD
            </Text>
          </View>
          <Text style={[styles.metricNumber, { color: theme.text }]}>
            {item.downloadMbps.toFixed(1)}{" "}
            <Text style={styles.metricUnit}>Mbps</Text>
          </Text>
        </View>

        <View style={styles.metricBlock}>
          <View style={styles.metricLabelRow}>
            <ArrowUp size={14} color="#9C27B0" />
            <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
              UPLOAD
            </Text>
          </View>
          <Text style={[styles.metricNumber, { color: theme.text }]}>
            {item.uploadMbps.toFixed(1)}{" "}
            <Text style={styles.metricUnit}>Mbps</Text>
          </Text>
        </View>

        <View style={styles.metricBlockSmall}>
          <View style={styles.metricLabelRow}>
            <Activity size={12} color="#FF9800" />
            <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
              PING
            </Text>
          </View>
          <Text style={[styles.metricNumberSmall, { color: theme.text }]}>
            {item.pingMs} <Text style={styles.metricUnit}>ms</Text>
          </Text>
        </View>

        <View style={styles.metricBlockSmall}>
          <View style={styles.metricLabelRow}>
            <Radio size={12} color="#FFC107" />
            <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
              JITTER
            </Text>
          </View>
          <Text style={[styles.metricNumberSmall, { color: theme.text }]}>
            {item.jitterMs.toFixed(1)} <Text style={styles.metricUnit}>ms</Text>
          </Text>
        </View>
      </View>

      {/* Network metadata footer */}
      {item.isp || item.location ? (
        <View
          style={[
            styles.cardFooter,
            { borderTopColor: theme.backgroundSelected },
          ]}
        >
          <Text style={[styles.footerText, { color: theme.textSecondary }]} numberOfLines={1}>
            {item.isp ? item.isp : ""}
            {item.location ? ` • ${item.location}` : ""}
            {item.connectionType ? ` (${item.connectionType})` : ""}
          </Text>
        </View>
      ) : null}
    </View>
  );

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
                <History size={20} color="#2196F3" />
              </View>
              <View>
                <Text style={[styles.title, { color: theme.text }]}>
                  Test History
                </Text>
                <Text
                  style={[styles.subtitle, { color: theme.textSecondary }]}
                >
                  {history.length} {history.length === 1 ? "test" : "tests"}{" "}
                  stored in MMKV
                </Text>
              </View>
            </View>

            <View style={styles.headerActions}>
              {history.length > 0 ? (
                <Pressable
                  onPress={confirmClearAll}
                  style={styles.clearAllBtn}
                  hitSlop={6}
                >
                  <Text style={styles.clearAllText}>Clear All</Text>
                </Pressable>
              ) : null}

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
          </View>

          {/* Stats Bar if history exists */}
          {history.length > 0 ? (
            <View
              style={[
                styles.statsBar,
                {
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.backgroundSelected,
                },
              ]}
            >
              <View style={styles.statBox}>
                <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                  BEST DOWN
                </Text>
                <Text style={[styles.statValue, { color: "#2196F3" }]}>
                  {stats.maxDownload.toFixed(1)}{" "}
                  <Text style={styles.statUnit}>Mbps</Text>
                </Text>
              </View>

              <View
                style={[
                  styles.statDivider,
                  { backgroundColor: theme.backgroundSelected },
                ]}
              />

              <View style={styles.statBox}>
                <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                  BEST UP
                </Text>
                <Text style={[styles.statValue, { color: "#9C27B0" }]}>
                  {stats.maxUpload.toFixed(1)}{" "}
                  <Text style={styles.statUnit}>Mbps</Text>
                </Text>
              </View>

              <View
                style={[
                  styles.statDivider,
                  { backgroundColor: theme.backgroundSelected },
                ]}
              />

              <View style={styles.statBox}>
                <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                  MIN PING
                </Text>
                <Text style={[styles.statValue, { color: "#FF9800" }]}>
                  {stats.minPing} <Text style={styles.statUnit}>ms</Text>
                </Text>
              </View>
            </View>
          ) : null}

          {/* History List or Empty State */}
          {history.length > 0 ? (
            <FlatList
              data={history}
              keyExtractor={(item) => item.id}
              renderItem={renderHistoryItem}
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
                <History size={36} color={theme.textSecondary} />
              </View>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                No Speed Tests Yet
              </Text>
              <Text
                style={[styles.emptySubtitle, { color: theme.textSecondary }]}
              >
                Run your first speed test to measure download, upload, ping, and
                jitter. Results will be saved here automatically.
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
    paddingHorizontal: 18,
    paddingBottom: Platform.OS === "ios" ? 36 : 24,
    maxHeight: "85%",
    minHeight: "50%",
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
    marginRight: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 12,
    fontWeight: "500",
    marginTop: 1,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  clearAllBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  clearAllText: {
    color: "#E53935",
    fontSize: 13,
    fontWeight: "700",
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  statsBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  statBox: {
    alignItems: "center",
    flex: 1,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 15,
    fontWeight: "800",
    marginTop: 2,
  },
  statUnit: {
    fontSize: 10,
    fontWeight: "600",
  },
  statDivider: {
    width: 1,
    height: 24,
  },
  listContent: {
    paddingBottom: 16,
  },
  historyCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dateText: {
    fontSize: 12,
    fontWeight: "600",
  },
  deleteButton: {
    padding: 4,
  },
  metricsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  metricBlock: {
    flex: 1.2,
  },
  metricBlockSmall: {
    flex: 0.8,
  },
  metricLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 2,
  },
  metricLabel: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  metricNumber: {
    fontSize: 17,
    fontWeight: "800",
  },
  metricNumberSmall: {
    fontSize: 14,
    fontWeight: "700",
  },
  metricUnit: {
    fontSize: 11,
    fontWeight: "600",
  },
  cardFooter: {
    borderTopWidth: 1,
    marginTop: 10,
    paddingTop: 8,
  },
  footerText: {
    fontSize: 11,
    fontWeight: "500",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 50,
    paddingHorizontal: 24,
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
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    maxWidth: 290,
  },
});

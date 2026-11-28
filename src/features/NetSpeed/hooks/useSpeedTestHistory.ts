import { createMMKV, useMMKVObject } from "react-native-mmkv";
import { SpeedTestResult } from "../types";

export const netSpeedStorage = createMMKV({
  id: "net-speed-storage",
});

export const STORAGE_KEY_HISTORY = "speed_test_history";

export function useSpeedTestHistory() {
  const [history, setHistory] = useMMKVObject<SpeedTestResult[]>(
    STORAGE_KEY_HISTORY,
    netSpeedStorage
  );

  const list = history ?? [];

  const saveResult = (
    result: Omit<SpeedTestResult, "id" | "timestamp">
  ): SpeedTestResult => {
    const newEntry: SpeedTestResult = {
      ...result,
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      timestamp: Date.now(),
    };

    // Keep up to 100 historical results, newest first
    const updated = [newEntry, ...list].slice(0, 100);
    setHistory(updated);
    return newEntry;
  };

  const deleteResult = (id: string) => {
    const updated = list.filter((item) => item.id !== id);
    setHistory(updated);
  };

  const clearHistory = () => {
    setHistory([]);
  };

  const stats = {
    totalTests: list.length,
    maxDownload:
      list.length > 0 ? Math.max(...list.map((r) => r.downloadMbps)) : 0,
    maxUpload:
      list.length > 0 ? Math.max(...list.map((r) => r.uploadMbps)) : 0,
    minPing:
      list.length > 0 ? Math.min(...list.map((r) => r.pingMs)) : 0,
  };

  return {
    history: list,
    saveResult,
    deleteResult,
    clearHistory,
    stats,
  };
}

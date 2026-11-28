import { useCallback, useEffect, useRef, useState } from "react";
import { fetchNetworkMetadata } from "../api/networkMetadata";
import { SpeedTestEngine } from "../api/speedTestEngine";
import { useSpeedTestHistory } from "./useSpeedTestHistory";
import {
  ActiveServerInfo,
  NetworkMetadata,
  SpeedTestProgress,
  TestPhase,
} from "../types";

export function useSpeedTest() {
  const [phase, setPhase] = useState<TestPhase>("idle");
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [progress, setProgress] = useState(0);
  const [ping, setPing] = useState(0);
  const [jitter, setJitter] = useState(0);
  const [downloadSpeed, setDownloadSpeed] = useState(0);
  const [uploadSpeed, setUploadSpeed] = useState(0);
  const [activeServer, setActiveServer] = useState<ActiveServerInfo | undefined>();
  const [metadata, setMetadata] = useState<NetworkMetadata | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const engineRef = useRef<SpeedTestEngine | null>(null);
  const { saveResult } = useSpeedTestHistory();

  const loadMetadata = useCallback(async () => {
    try {
      const data = await fetchNetworkMetadata();
      setMetadata(data);
    } catch {
      // silent fallback
    }
  }, []);

  useEffect(() => {
    loadMetadata();
  }, [loadMetadata]);

  const startTest = useCallback(async () => {
    setErrorMessage(null);
    setPhase("preparing");
    setCurrentSpeed(0);
    setProgress(0);
    setPing(0);
    setJitter(0);
    setDownloadSpeed(0);
    setUploadSpeed(0);

    // Refresh network info
    let currentMeta = metadata;
    try {
      currentMeta = await fetchNetworkMetadata();
      setMetadata(currentMeta);
    } catch {
      // ignore
    }

    const engine = new SpeedTestEngine({
      colo: currentMeta?.colo || currentMeta?.city || "Anycast Edge",
      onProgress: (p: SpeedTestProgress) => {
        setPhase(p.phase);
        setCurrentSpeed(p.currentSpeedMbps);
        setProgress(p.progress);
        setPing(p.pingMs);
        setJitter(p.jitterMs);
        if (p.downloadMbps > 0) setDownloadSpeed(p.downloadMbps);
        if (p.uploadMbps > 0) setUploadSpeed(p.uploadMbps);
        // Note: ActiveServer is only displayed during the active test
        setActiveServer(p.activeServer);
      },
    });

    engineRef.current = engine;

    try {
      const result = await engine.runTest();

      // Persist completed test to MMKV
      saveResult({
        downloadMbps: result.downloadMbps,
        uploadMbps: result.uploadMbps,
        pingMs: result.pingMs,
        jitterMs: result.jitterMs,
        ip: currentMeta?.ip,
        isp: currentMeta?.isp,
        location: currentMeta?.city
          ? `${currentMeta.city}, ${currentMeta.country || ""}`
          : currentMeta?.country,
        connectionType: currentMeta?.connectionType,
        server: result.server,
        endpoint: result.endpoint,
      });

      setPhase("completed");
      setActiveServer(undefined); // ensure cleared after test completes
    } catch (err: any) {
      if (err?.message !== "Test aborted") {
        console.error("Speed test failed:", err);
        setErrorMessage("Test could not complete. Check your connection.");
        setPhase("error");
      } else {
        setPhase("idle");
      }
      setActiveServer(undefined);
    } finally {
      engineRef.current = null;
    }
  }, [metadata, saveResult]);

  const stopTest = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.abort();
      engineRef.current = null;
    }
    setPhase("idle");
    setActiveServer(undefined);
    setCurrentSpeed(0);
    setProgress(0);
  }, []);

  return {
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
    refreshMetadata: loadMetadata,
  };
}

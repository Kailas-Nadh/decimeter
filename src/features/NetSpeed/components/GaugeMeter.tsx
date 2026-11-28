import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Stop,
} from "react-native-svg";
import { useTheme } from "@/shared/hooks/useTheme";
import { TestPhase } from "../types";

interface GaugeMeterProps {
  speed: number;
  phase: TestPhase;
  progress: number;
  ping: number;
}

export const GaugeMeter: React.FC<GaugeMeterProps> = ({
  speed,
  phase,
  progress,
  ping,
}) => {
  const theme = useTheme();

  const size = 260;
  const strokeWidth = 14;
  const center = size / 2;
  const radius = center - strokeWidth - 10;

  // Arc angles (240 degree arc: from 150 deg to 390 deg)
  const startAngle = 140;
  const endAngle = 400;
  const totalAngle = endAngle - startAngle; // 260 degrees

  // Map speed to angle using logarithmic scaling so 0-10, 10-50, and 50-300+ all show distinct motion
  const maxSpeedScale = 300;
  const normalizedSpeed = Math.min(speed, maxSpeedScale);
  const ratio =
    normalizedSpeed <= 0
      ? 0
      : Math.log10(1 + (normalizedSpeed / maxSpeedScale) * 9); // log scale 0 to 1

  const currentAngle = startAngle + ratio * totalAngle;

  // Helper to convert polar to cartesian
  const polarToCartesian = (
    centerX: number,
    centerY: number,
    r: number,
    angleInDegrees: number
  ) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: centerX + r * Math.cos(angleInRadians),
      y: centerY + r * Math.sin(angleInRadians),
    };
  };

  const describeArc = (
    x: number,
    y: number,
    r: number,
    startA: number,
    endA: number
  ) => {
    const start = polarToCartesian(x, y, r, endA);
    const end = polarToCartesian(x, y, r, startA);
    const largeArcFlag = endA - startA <= 180 ? "0" : "1";
    return [
      "M",
      start.x,
      start.y,
      "A",
      r,
      r,
      0,
      largeArcFlag,
      0,
      end.x,
      end.y,
    ].join(" ");
  };

  const backgroundArc = describeArc(center, center, radius, startAngle, endAngle);
  const activeArc =
    currentAngle > startAngle + 1
      ? describeArc(center, center, radius, startAngle, currentAngle)
      : "";

  const getPhaseTitle = () => {
    switch (phase) {
      case "preparing":
        return "INITIALIZING ENGINE...";
      case "ping":
        return "MEASURING LATENCY & JITTER";
      case "download":
        return "TESTING DOWNLOAD SPEED";
      case "upload":
        return "TESTING UPLOAD SPEED";
      case "completed":
        return "TEST COMPLETED";
      case "error":
        return "TEST FAILED";
      default:
        return "READY TO TEST";
    }
  };

  const getPhaseColor = () => {
    switch (phase) {
      case "ping":
        return "#FF9800";
      case "download":
        return "#2196F3";
      case "upload":
        return "#9C27B0";
      case "completed":
        return "#4CAF50";
      case "error":
        return "#E53935";
      default:
        return "#2196F3";
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.svgWrapper}>
        <Svg width={size} height={size}>
          <Defs>
            <LinearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#2196F3" />
              <Stop offset="50%" stopColor="#00E5FF" />
              <Stop offset="100%" stopColor="#00E676" />
            </LinearGradient>
            <LinearGradient id="uploadGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#7B1FA2" />
              <Stop offset="100%" stopColor="#E040FB" />
            </LinearGradient>
          </Defs>

          {/* Background track */}
          <Path
            d={backgroundArc}
            stroke={theme.backgroundElement}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="none"
          />

          {/* Active speed track */}
          {activeArc ? (
            <Path
              d={activeArc}
              stroke={phase === "upload" ? "url(#uploadGradient)" : "url(#gaugeGradient)"}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              fill="none"
            />
          ) : null}

          {/* Center glow dot at needle end */}
          {currentAngle > startAngle ? (
            <Circle
              cx={polarToCartesian(center, center, radius, currentAngle).x}
              cy={polarToCartesian(center, center, radius, currentAngle).y}
              r={strokeWidth / 2 + 1}
              fill="#FFFFFF"
            />
          ) : null}
        </Svg>

        {/* Central Readout */}
        <View style={styles.centerContent}>
          {phase === "ping" ? (
            <>
              <Text style={[styles.mainValue, { color: theme.text }]}>
                {ping > 0 ? ping : "--"}
              </Text>
              <Text style={[styles.unitText, { color: theme.textSecondary }]}>
                ms (RTT)
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.mainValue, { color: theme.text }]}>
                {phase === "idle" && speed === 0
                  ? "0.0"
                  : speed.toFixed(1)}
              </Text>
              <Text style={[styles.unitText, { color: theme.textSecondary }]}>
                Mbps
              </Text>
            </>
          )}

          {/* Status Badge */}
          <View
            style={[
              styles.statusPill,
              { backgroundColor: theme.backgroundElement },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                { backgroundColor: getPhaseColor() },
              ]}
            />
            <Text style={[styles.statusText, { color: theme.text }]}>
              {getPhaseTitle()}
            </Text>
          </View>
        </View>
      </View>

      {/* Progress Line during active test */}
      {phase !== "idle" && phase !== "completed" ? (
        <View style={styles.progressBarWrapper}>
          <View
            style={[
              styles.progressBarTrack,
              { backgroundColor: theme.backgroundElement },
            ]}
          >
            <View
              style={[
                styles.progressBarFill,
                {
                  width: `${Math.round(progress * 100)}%`,
                  backgroundColor: getPhaseColor(),
                },
              ]}
            />
          </View>
          <Text style={[styles.progressPercent, { color: theme.textSecondary }]}>
            {Math.round(progress * 100)}%
          </Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 12,
  },
  svgWrapper: {
    width: 260,
    height: 260,
    alignItems: "center",
    justifyContent: "center",
  },
  centerContent: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    top: 50,
    bottom: 30,
    left: 20,
    right: 20,
  },
  mainValue: {
    fontSize: 52,
    fontWeight: "800",
    letterSpacing: -1,
  },
  unitText: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: -4,
    marginBottom: 8,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    gap: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  progressBarWrapper: {
    width: "75%",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: -10,
  },
  progressBarTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 3,
  },
  progressPercent: {
    fontSize: 11,
    fontWeight: "700",
    width: 32,
    textAlign: "right",
  },
});

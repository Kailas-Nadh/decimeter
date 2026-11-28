export type TestPhase =
  | 'idle'
  | 'preparing'
  | 'ping'
  | 'download'
  | 'upload'
  | 'completed'
  | 'error';

export interface NetworkMetadata {
  ip: string;
  isp: string;
  org?: string;
  asn?: string;
  city?: string;
  region?: string;
  country?: string;
  connectionType: string;
  colo?: string;
}

export interface ActiveServerInfo {
  name: string;
  host: string;
  endpoint: string;
  method: string;
  protocol: string;
  location: string;
}

export interface SpeedTestProgress {
  phase: TestPhase;
  currentSpeedMbps: number;
  progress: number; // 0 to 1
  pingMs: number;
  jitterMs: number;
  downloadMbps: number;
  uploadMbps: number;
  activeServer?: ActiveServerInfo;
  error?: string;
}

export interface SpeedTestResult {
  id: string;
  timestamp: number;
  downloadMbps: number;
  uploadMbps: number;
  pingMs: number;
  jitterMs: number;
  ip?: string;
  isp?: string;
  location?: string;
  connectionType?: string;
  server: string;
  endpoint: string;
}

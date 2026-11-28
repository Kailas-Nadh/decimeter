import NetInfo from "@react-native-community/netinfo";
import { NetworkMetadata } from "../types";

export async function fetchNetworkMetadata(): Promise<NetworkMetadata> {
  let connectionType = "Unknown";
  try {
    const netState = await NetInfo.fetch();
    if (netState.type === "wifi") {
      connectionType = "Wi-Fi";
    } else if (netState.type === "cellular") {
      const gen = (netState.details as any)?.cellularGeneration;
      connectionType = gen ? `Cellular (${gen.toUpperCase()})` : "Cellular";
    } else if (netState.type === "ethernet") {
      connectionType = "Ethernet";
    } else if (netState.type === "none" || !netState.isConnected) {
      connectionType = "Offline";
    } else {
      connectionType = netState.type.toUpperCase();
    }
  } catch (e) {
    console.warn("NetInfo fetch failed:", e);
  }

  // 1. Try ipwho.is (HTTPS, fast, accurate ISP, no key required)
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const res = await fetch("https://ipwho.is/", {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    clearTimeout(timeout);
    if (res.ok) {
      const data = await res.json();
      if (data && data.success !== false) {
        return {
          ip: data.ip || "Unknown",
          isp: data.connection?.isp || data.connection?.org || "Unknown ISP",
          org: data.connection?.org,
          asn: data.connection?.asn ? `AS${data.connection.asn}` : undefined,
          city: data.city,
          region: data.region,
          country: data.country,
          connectionType,
        };
      }
    }
  } catch {
    // Fall through to fallback
  }

  // 2. Fallback to ip-api.com
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const res = await fetch("http://ip-api.com/json", {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (res.ok) {
      const data = await res.json();
      if (data && data.status === "success") {
        return {
          ip: data.query || "Unknown",
          isp: data.isp || data.org || "Unknown ISP",
          org: data.org,
          asn: data.as ? data.as.split(" ")[0] : undefined,
          city: data.city,
          region: data.regionName,
          country: data.country,
          connectionType,
        };
      }
    }
  } catch {
    // Fall through
  }

  // 3. Fallback to Cloudflare edge metadata headers
  try {
    const res = await fetch("https://speed.cloudflare.com/__down?bytes=0", {
      cache: "no-store",
    });
    const ip = res.headers.get("cf-meta-ip") || "Unknown";
    const city = res.headers.get("cf-meta-city") || undefined;
    const country = res.headers.get("cf-meta-country") || undefined;
    const colo = res.headers.get("cf-meta-colo") || undefined;
    const asn = res.headers.get("cf-meta-asn")
      ? `AS${res.headers.get("cf-meta-asn")}`
      : undefined;

    return {
      ip,
      isp: "Cloudflare Edge Routing",
      city,
      country,
      asn,
      colo,
      connectionType,
    };
  } catch {
    return {
      ip: "Unknown IP",
      isp: "Internet Provider",
      connectionType,
    };
  }
}

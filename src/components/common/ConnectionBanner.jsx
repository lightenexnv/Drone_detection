import React from 'react';
import { AlertTriangle, WifiOff, ShieldAlert, RefreshCw } from 'lucide-react';

export default function ConnectionBanner({ connectionStatus }) {
  if (connectionStatus === 'CONNECTED') return null;

  const isDegraded = connectionStatus === 'DEGRADED';

  return (
    <div
      className={`w-full py-1.5 px-4 text-xs font-mono flex items-center justify-between z-20 shrink-0 border-b ${
        isDegraded
          ? 'bg-command-high/15 text-command-high border-command-high/30'
          : 'bg-command-critical/15 text-command-critical border-command-critical/30'
      }`}
    >
      <div className="flex items-center space-x-2">
        {isDegraded ? (
          <AlertTriangle className="w-4 h-4 text-command-high animate-pulse" />
        ) : (
          <WifiOff className="w-4 h-4 text-command-critical animate-pulse" />
        )}

        <span className="font-bold">
          {isDegraded
            ? 'HIGH LATENCY DETECTED ON ESP32-CAM VIDEO STREAM (FRAME RATE: 8 FPS)'
            : 'DRONE TELEMETRY SIGNAL LOST OVER REMOTE SECTOR B — ATTEMPTING RE-SYNC'}
        </span>
      </div>

      <div className="flex items-center space-x-1.5 text-[11px] font-semibold">
        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
        <span>{isDegraded ? 'AUTONOMOUS ADAPTIVE BITRATE' : 'SEARCHING ENCRYPTED MESH LINK'}</span>
      </div>
    </div>
  );
}

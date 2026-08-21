import React, { useState } from 'react';
import { Battery, Signal, Navigation, Compass, ShieldCheck, Pause, Home, AlertOctagon } from 'lucide-react';

export default function DroneTelemetryPanel({
  droneTelemetry,
  connectionStatus
}) {
  const [flightCommand, setFlightCommand] = useState(null);

  const handleCommand = (cmd) => {
    setFlightCommand(cmd);
    setTimeout(() => {
      setFlightCommand(null);
    }, 3000);
  };

  const isConnected = connectionStatus === 'CONNECTED';

  return (
    <div className="w-full bg-command-surface border border-command-border rounded-lg p-3 flex flex-col justify-between shrink-0 font-mono text-xs">
      {/* Top Telemetry Header */}
      <div className="flex items-center justify-between pb-2 border-b border-command-border">
        <div className="flex items-center space-x-2">
          <Navigation className="w-4 h-4 text-command-accent" />
          <span className="font-bold text-command-text">DRONE-01 TELEMETRY</span>
        </div>

        <span className="bg-command-accentGlow text-command-accent font-semibold px-2 py-0.5 rounded text-[10px] border border-command-accent/30">
          {droneTelemetry.status}
        </span>
      </div>

      {/* Grid Telemetry Indicators */}
      <div className="grid grid-cols-4 gap-2 my-2.5">
        {/* Battery */}
        <div className="bg-command-bg p-2 rounded border border-command-border flex flex-col justify-between">
          <div className="text-[10px] text-command-subtle flex items-center justify-between">
            <span>BATTERY</span>
            <Battery className="w-3 h-3 text-command-success" />
          </div>
          <div className="text-sm font-bold text-command-text mt-1">
            {droneTelemetry.battery}%
          </div>
          <div className="w-full bg-command-surface2 h-1 rounded-full overflow-hidden mt-1">
            <div
              className="bg-command-success h-full transition-all"
              style={{ width: `${droneTelemetry.battery}%` }}
            />
          </div>
        </div>

        {/* GPS Signal */}
        <div className="bg-command-bg p-2 rounded border border-command-border flex flex-col justify-between">
          <div className="text-[10px] text-command-subtle flex items-center justify-between">
            <span>GPS LOCK</span>
            <ShieldCheck className="w-3 h-3 text-command-accent" />
          </div>
          <div className="text-xs font-bold text-command-text mt-1 truncate">
            {droneTelemetry.gpsLock}
          </div>
          <div className="text-[9px] text-command-muted mt-0.5">14 SATELLITES</div>
        </div>

        {/* Altitude & Speed */}
        <div className="bg-command-bg p-2 rounded border border-command-border flex flex-col justify-between">
          <div className="text-[10px] text-command-subtle">ALT / SPEED</div>
          <div className="text-xs font-bold text-command-text mt-1">
            {droneTelemetry.altitude}m / {droneTelemetry.speed}km/h
          </div>
          <div className="text-[9px] text-command-muted mt-0.5">HDG: {droneTelemetry.heading}°</div>
        </div>

        {/* Connection Link */}
        <div className="bg-command-bg p-2 rounded border border-command-border flex flex-col justify-between">
          <div className="text-[10px] text-command-subtle flex items-center justify-between">
            <span>SIGNAL</span>
            <Signal className="w-3 h-3 text-command-accent" />
          </div>
          <div className="text-xs font-bold text-command-text mt-1">
            {isConnected ? `${droneTelemetry.signalStrength}%` : 'OFFLINE'}
          </div>
          <div className="text-[9px] text-command-muted mt-0.5">ESP32 RF MESH</div>
        </div>
      </div>

      {/* Quick Mission Commands */}
      <div className="flex items-center space-x-2 pt-1 border-t border-command-border">
        <button
          onClick={() => handleCommand('HOVER')}
          className="flex-1 py-1.5 px-2 bg-command-surface2 hover:bg-command-surface3 border border-command-border rounded text-[11px] font-mono text-command-text flex items-center justify-center space-x-1 transition-colors"
        >
          <Pause className="w-3 h-3 text-command-high" />
          <span>{flightCommand === 'HOVER' ? 'HOLDING...' : 'HOVER POSITION'}</span>
        </button>

        <button
          onClick={() => handleCommand('RTH')}
          className="flex-1 py-1.5 px-2 bg-command-surface2 hover:bg-command-surface3 border border-command-border rounded text-[11px] font-mono text-command-text flex items-center justify-center space-x-1 transition-colors"
        >
          <Home className="w-3 h-3 text-command-accent" />
          <span>{flightCommand === 'RTH' ? 'RETURNING...' : 'RETURN TO BASE'}</span>
        </button>
      </div>
    </div>
  );
}

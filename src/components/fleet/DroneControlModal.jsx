import React, { useState } from 'react';
import { X, Navigation, Battery, Signal, Pause, Home, Video, Play, Compass, ArrowUp, Zap, CheckCircle2 } from 'lucide-react';

export default function DroneControlModal({
  drone,
  onClose,
  onUpdateDroneTask,
  onSetPrimaryFeed
}) {
  const [alt, setAlt] = useState(drone.altitude || 48);
  const [actionFeedback, setActionFeedback] = useState(null);

  if (!drone) return null;

  const handleTask = (statusText, actionDesc) => {
    onUpdateDroneTask(drone.id, statusText, alt);
    setActionFeedback(actionDesc);
    setTimeout(() => setActionFeedback(null), 2500);
  };

  const handleAltChange = (newAlt) => {
    setAlt(newAlt);
    onUpdateDroneTask(drone.id, drone.status, newAlt);
    setActionFeedback(`Altitude updated to ${newAlt}m`);
    setTimeout(() => setActionFeedback(null), 2000);
  };

  const isSurveying = drone.status === 'SURVEYING';

  return (
    <div className="fixed inset-0 z-[2000] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-command-surface border border-command-border rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col font-sans">
        {/* Header */}
        <div className="p-4 border-b border-command-border bg-command-surface2 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-command-accent/20 border border-command-accent/40 flex items-center justify-center">
              <Navigation className="w-4 h-4 text-command-accent" />
            </div>
            <div>
              <h3 className="text-sm font-mono font-bold text-command-text">
                {drone.name}
              </h3>
              <p className="text-[11px] font-mono text-command-subtle">
                ID: {drone.id} • TYPE: {drone.type}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-md text-command-muted hover:text-command-text hover:bg-command-surface3 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 space-y-4 text-xs font-mono">
          {/* Action Feedback Banner */}
          {actionFeedback && (
            <div className="bg-command-accentGlow border border-command-accent/40 p-2.5 rounded text-command-accent text-xs font-bold flex items-center space-x-2 animate-pulse">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-command-accent" />
              <span>{actionFeedback}</span>
            </div>
          )}

          {/* Quick Telemetry Cards */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-command-bg p-2.5 rounded border border-command-border">
              <span className="text-[10px] text-command-subtle block">BATTERY LEVEL</span>
              <span className="text-sm font-bold text-command-success">{drone.battery}%</span>
            </div>
            <div className="bg-command-bg p-2.5 rounded border border-command-border">
              <span className="text-[10px] text-command-subtle block">STATUS</span>
              <span className="text-xs font-bold text-command-accent">{drone.status}</span>
            </div>
            <div className="bg-command-bg p-2.5 rounded border border-command-border">
              <span className="text-[10px] text-command-subtle block">SECTOR</span>
              <span className="text-xs font-bold text-command-text truncate block">{drone.sector}</span>
            </div>
          </div>

          {/* Location & GPS Info */}
          <div className="bg-command-surface2 p-3 rounded border border-command-border space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-command-subtle">
              <span>CURRENT GPS POSITION</span>
              <span className="text-command-success font-semibold">{drone.gpsLock}</span>
            </div>
            <div className="text-xs font-bold text-command-text bg-command-bg p-2 rounded border border-command-border flex items-center justify-between">
              <span>LAT: {drone.currentPos?.lat?.toFixed(6) || '20.2961'}</span>
              <span>LNG: {drone.currentPos?.lng?.toFixed(6) || '85.8245'}</span>
            </div>
          </div>

          {/* Flight Task Execution Controls */}
          <div>
            <span className="text-[10px] text-command-subtle uppercase block mb-2 font-bold">
              EXECUTE TASK FOR {drone.id}
            </span>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleTask('SURVEYING', `Task Command: ${drone.id} initiating autonomous sector sweep`)}
                className="p-2.5 rounded bg-command-surface2 hover:bg-command-surface3 border border-command-border text-command-text flex items-center space-x-2 text-left transition-colors"
              >
                <Play className="w-4 h-4 text-command-success shrink-0" />
                <div>
                  <div className="font-bold text-xs">RESUME SURVEY</div>
                  <div className="text-[10px] text-command-subtle">Sweep active grid</div>
                </div>
              </button>

              <button
                onClick={() => handleTask('HOVERING', `Task Command: ${drone.id} holding position over GPS coordinates`)}
                className="p-2.5 rounded bg-command-surface2 hover:bg-command-surface3 border border-command-border text-command-text flex items-center space-x-2 text-left transition-colors"
              >
                <Pause className="w-4 h-4 text-command-high shrink-0" />
                <div>
                  <div className="font-bold text-xs">HOVER & LOCK</div>
                  <div className="text-[10px] text-command-subtle font-normal">Hold position</div>
                </div>
              </button>

              <button
                onClick={() => handleTask('RETURNING', `Task Command: ${drone.id} returning to base port`)}
                className="p-2.5 rounded bg-command-surface2 hover:bg-command-surface3 border border-command-border text-command-text flex items-center space-x-2 text-left transition-colors"
              >
                <Home className="w-4 h-4 text-command-accent shrink-0" />
                <div>
                  <div className="font-bold text-xs">RETURN TO HOME</div>
                  <div className="text-[10px] text-command-subtle font-normal">Land at base</div>
                </div>
              </button>

              <button
                onClick={() => {
                  onSetPrimaryFeed(drone.id);
                  setActionFeedback(`Primary ESP32-CAM stream switched to ${drone.id}`);
                }}
                className="p-2.5 rounded bg-command-surface2 hover:bg-command-surface3 border border-command-border text-command-text flex items-center space-x-2 text-left transition-colors"
              >
                <Video className="w-4 h-4 text-command-accent shrink-0" />
                <div>
                  <div className="font-bold text-xs">SWITCH FEED</div>
                  <div className="text-[10px] text-command-subtle font-normal">View live stream</div>
                </div>
              </button>
            </div>
          </div>

          {/* Flight Altitude Control Slider/Buttons */}
          <div>
            <div className="flex items-center justify-between text-[10px] text-command-subtle mb-1.5 font-bold">
              <span>TARGET FLIGHT ALTITUDE</span>
              <span className="text-command-accent font-bold">{alt} METERS</span>
            </div>
            <div className="flex items-center space-x-2">
              {[30, 48, 65, 80, 100].map(val => (
                <button
                  key={val}
                  onClick={() => handleAltChange(val)}
                  className={`flex-1 py-1.5 rounded text-xs font-mono font-semibold border transition-all ${
                    alt === val
                      ? 'bg-command-accent text-[#0B1118] border-command-accent'
                      : 'bg-command-bg text-command-muted border-command-border hover:text-command-text'
                  }`}
                >
                  {val}m
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-command-border bg-command-surface2 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-command-surface3 hover:bg-command-border text-command-text font-mono text-xs font-semibold"
          >
            CLOSE MANAGER
          </button>
        </div>
      </div>
    </div>
  );
}

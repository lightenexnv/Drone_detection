import React, { useState } from 'react';
import { MapPin, ShieldAlert, Users, Clock, Cpu, Send, CheckCircle2, AlertTriangle, Copy, Check } from 'lucide-react';

export default function IncidentInspector({
  incident,
  onDispatchRescue
}) {
  const [copied, setCopied] = useState(false);
  const [dispatched, setDispatched] = useState(false);

  if (!incident) {
    return (
      <div className="w-full h-full bg-command-surface border border-command-border rounded-lg p-6 flex flex-col items-center justify-center text-center text-command-subtle">
        <ShieldAlert className="w-10 h-10 mb-2 opacity-30 text-command-muted" />
        <h4 className="text-xs font-mono font-bold text-command-muted uppercase">
          NO INCIDENT SELECTED
        </h4>
        <p className="text-xs text-command-subtle mt-1 max-w-xs">
          Select an incident marker from the GIS Tactical Map or Priority Alert Queue to inspect situation details.
        </p>
      </div>
    );
  }

  const handleCopyGPS = () => {
    const text = `${incident.gps.lat.toFixed(6)}, ${incident.gps.lng.toFixed(6)}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDispatch = () => {
    setDispatched(true);
    if (onDispatchRescue) {
      onDispatchRescue(incident.id);
    }
  };

  const isCritical = incident.priority === 'CRITICAL';
  const isHigh = incident.priority === 'HIGH';

  let badgeColor = 'bg-command-lowBg text-command-low border-command-low/40';
  if (isCritical) badgeColor = 'bg-command-criticalBg text-command-critical border-command-critical/40';
  else if (isHigh) badgeColor = 'bg-command-highBg text-command-high border-command-high/40';

  return (
    <div className="w-full h-full bg-command-surface border border-command-border rounded-lg flex flex-col overflow-hidden">
      {/* Inspector Header */}
      <div className="p-3 border-b border-command-border bg-command-surface2 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${badgeColor}`}>
            {incident.priority}
          </span>
          <span className="text-xs font-mono font-bold text-command-text">
            {incident.id}
          </span>
        </div>

        <span className="text-[10px] font-mono text-command-subtle bg-command-bg px-2 py-0.5 rounded border border-command-border">
          STATUS: {dispatched ? 'RESCUE DISPATCHED' : incident.status}
        </span>
      </div>

      {/* Main Details Body */}
      <div className="p-4 space-y-4 overflow-y-auto flex-1 text-xs font-sans">
        {/* Title & Category */}
        <div>
          <span className="text-[10px] font-mono text-command-accent uppercase tracking-wider font-semibold">
            {incident.category}
          </span>
          <h3 className="text-sm font-bold text-command-text mt-0.5 leading-snug">
            {incident.title}
          </h3>
        </div>

        {/* Primary Metrics Banner */}
        <div className="grid grid-cols-2 gap-2 bg-command-bg p-2.5 rounded-md border border-command-border font-mono">
          <div>
            <div className="text-[10px] text-command-subtle">ESTIMATED VICTIMS</div>
            <div className="text-base font-bold text-command-text flex items-center space-x-1.5 mt-0.5">
              <Users className="w-4 h-4 text-command-accent" />
              <span>{incident.victimCount > 0 ? `${incident.victimCount} PERSONS` : 'HAZARD ONLY'}</span>
            </div>
          </div>

          <div>
            <div className="text-[10px] text-command-subtle">AI DETECTION CONF.</div>
            <div className="text-base font-bold text-command-success flex items-center space-x-1 mt-0.5">
              <Cpu className="w-4 h-4 text-command-success" />
              <span>{incident.confidence}%</span>
            </div>
          </div>
        </div>

        {/* GPS Location Box */}
        <div className="bg-command-surface2 p-3 rounded-md border border-command-border space-y-1.5">
          <div className="flex items-center justify-between text-[10px] font-mono text-command-subtle">
            <span className="flex items-center space-x-1 text-command-muted font-semibold">
              <MapPin className="w-3.5 h-3.5 text-command-accent" />
              <span>TARGET GPS TAG</span>
            </span>
            <button
              onClick={handleCopyGPS}
              className="text-command-accent hover:underline flex items-center space-x-1"
              title="Copy exact decimal coordinates"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-command-success" />
                  <span className="text-command-success">COPIED</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>COPY LAT/LNG</span>
                </>
              )}
            </button>
          </div>

          <div className="text-xs font-mono font-bold text-command-text bg-command-bg p-2 rounded border border-command-border flex items-center justify-between">
            <span>LAT: {incident.gps.lat.toFixed(6)}</span>
            <span>LNG: {incident.gps.lng.toFixed(6)}</span>
          </div>
          <div className="text-[10px] font-mono text-command-subtle">
            SECTOR: <span className="text-command-muted font-semibold">{incident.sector}</span>
          </div>
        </div>

        {/* Hazards Identified */}
        {incident.hazards && incident.hazards.length > 0 && (
          <div>
            <div className="text-[10px] font-mono text-command-subtle uppercase mb-1.5 font-semibold">
              ENVIRONMENTAL HAZARDS
            </div>
            <div className="space-y-1">
              {incident.hazards.map((h, idx) => (
                <div key={idx} className="flex items-start space-x-1.5 text-xs text-command-muted bg-command-bg px-2.5 py-1 rounded border border-command-border/80">
                  <AlertTriangle className="w-3.5 h-3.5 text-command-high shrink-0 mt-0.5" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tactical Field Notes */}
        <div>
          <div className="text-[10px] font-mono text-command-subtle uppercase mb-1 font-semibold">
            TACTICAL AI OBSERVATION NOTES
          </div>
          <p className="text-xs text-command-muted leading-relaxed bg-command-bg p-2.5 rounded border border-command-border">
            {incident.notes}
          </p>
        </div>

        {/* Sensor Provenance Metadata */}
        <div className="text-[10px] font-mono text-command-subtle flex items-center justify-between border-t border-command-border pt-2">
          <span>DETECTED AT: {incident.detectedTime}</span>
          <span>SOURCE: {incident.source}</span>
        </div>
      </div>

      {/* Rescue Dispatch Action Bar */}
      <div className="p-3 border-t border-command-border bg-command-surface2 shrink-0">
        <button
          onClick={handleDispatch}
          disabled={dispatched}
          className={`w-full py-2.5 px-3 rounded font-mono text-xs font-bold flex items-center justify-center space-x-2 transition-all shadow-md ${
            dispatched
              ? 'bg-command-success/20 text-command-success border border-command-success/40 cursor-default'
              : 'bg-command-accent hover:bg-command-accent/90 text-[#0B1118] border border-command-accent'
          }`}
        >
          {dispatched ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-command-success" />
              <span>RESCUE UNIT DISPATCH CONFIRMED</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>DISPATCH RESCUE TEAM TO GPS LOCATION</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

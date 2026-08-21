import React from 'react';
import { MapPin, Users, AlertTriangle, ShieldAlert, Clock, CheckCircle2, ChevronRight } from 'lucide-react';

export default function IncidentCard({
  incident,
  isSelected,
  onSelect
}) {
  const isCritical = incident.priority === 'CRITICAL';
  const isHigh = incident.priority === 'HIGH';

  let priorityBadgeStyle = 'bg-command-lowBg text-command-low border-command-low/30';
  let cardBorderStyle = 'border-command-border hover:border-command-borderBright';
  
  if (isCritical) {
    priorityBadgeStyle = 'bg-command-criticalBg text-command-critical border-command-critical/40';
    cardBorderStyle = isSelected
      ? 'border-command-critical shadow-lg shadow-command-critical/10 bg-command-surface3'
      : 'border-command-critical/60 hover:border-command-critical bg-command-surface2';
  } else if (isHigh) {
    priorityBadgeStyle = 'bg-command-highBg text-command-high border-command-high/30';
    cardBorderStyle = isSelected
      ? 'border-command-high shadow-md bg-command-surface3'
      : 'border-command-border hover:border-command-high/50 bg-command-surface2';
  } else {
    if (isSelected) {
      cardBorderStyle = 'border-command-accent bg-command-surface3';
    }
  }

  return (
    <div
      onClick={() => onSelect(incident.id)}
      className={`relative p-3 rounded-lg border transition-all cursor-pointer group ${cardBorderStyle}`}
    >
      {/* Top Bar: Urgency Badge, ID & Victims Count */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase border ${priorityBadgeStyle}`}>
            {incident.priority}
          </span>
          <span className="text-xs font-mono text-command-subtle font-semibold">
            {incident.id}
          </span>
        </div>

        {/* Victim Count Highlight */}
        {incident.victimCount > 0 ? (
          <div className="flex items-center space-x-1 text-xs font-bold font-mono text-command-text bg-command-bg px-2 py-0.5 rounded border border-command-border">
            <Users className="w-3.5 h-3.5 text-command-accent" />
            <span>{incident.victimCount} {incident.victimCount === 1 ? 'VICTIM' : 'VICTIMS'}</span>
          </div>
        ) : (
          <div className="flex items-center space-x-1 text-xs font-mono text-command-muted bg-command-bg px-2 py-0.5 rounded border border-command-border">
            <AlertTriangle className="w-3.5 h-3.5 text-command-high" />
            <span>HAZARD</span>
          </div>
        )}
      </div>

      {/* Incident Title & Category */}
      <h4 className="text-xs font-semibold text-command-text group-hover:text-command-accent transition-colors leading-snug mb-2">
        {incident.title}
      </h4>

      {/* Grid Metadata: GPS Coordinates, Confidence & Timestamp */}
      <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono text-command-muted bg-command-bg/60 p-2 rounded border border-command-border/60">
        <div className="flex items-center space-x-1">
          <MapPin className="w-3 h-3 text-command-accent shrink-0" />
          <span className="truncate">
            {incident.gps.lat.toFixed(4)}, {incident.gps.lng.toFixed(4)}
          </span>
        </div>

        <div className="flex items-center justify-end space-x-1">
          <span className="text-command-subtle">AI CONF:</span>
          <span className="text-command-text font-bold">{incident.confidence}%</span>
        </div>

        <div className="flex items-center space-x-1 text-command-subtle text-[10px]">
          <Clock className="w-3 h-3 shrink-0" />
          <span>{incident.detectedTime}</span>
        </div>

        <div className="flex items-center justify-end space-x-1 text-[10px] text-command-subtle">
          <span>{incident.sector}</span>
        </div>
      </div>

      {/* Active Selection Indicator Bar */}
      {isSelected && (
        <div className="absolute left-0 top-2 bottom-2 w-1 bg-command-accent rounded-r" />
      )}
    </div>
  );
}

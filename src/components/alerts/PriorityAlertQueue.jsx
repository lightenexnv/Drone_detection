import React, { useState } from 'react';
import IncidentCard from './IncidentCard';
import { AlertCircle, Filter, ShieldAlert, CheckCircle2, Sparkles } from 'lucide-react';

export default function PriorityAlertQueue({
  incidents,
  selectedIncidentId,
  onSelectIncident
}) {
  const [filter, setFilter] = useState('ALL'); // ALL | CRITICAL | HIGH | LOW

  // Sort incidents by Priority Matrix (CRITICAL > HIGH > LOW) then by ID
  const priorityOrder = { CRITICAL: 1, HIGH: 2, LOW: 3 };
  const sortedIncidents = [...incidents].sort((a, b) => {
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return b.id.localeCompare(a.id);
  });

  const filteredIncidents = sortedIncidents.filter(inc => {
    if (filter === 'ALL') return true;
    return inc.priority === filter;
  });

  const criticalCount = incidents.filter(i => i.priority === 'CRITICAL').length;
  const highCount = incidents.filter(i => i.priority === 'HIGH').length;

  return (
    <div className="w-full h-full bg-command-surface border border-command-border rounded-lg flex flex-col overflow-hidden">
      {/* Header Bar */}
      <div className="p-3 border-b border-command-border bg-command-surface2 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2">
          <ShieldAlert className="w-4 h-4 text-command-critical" />
          <h3 className="text-xs font-mono font-bold text-command-text uppercase tracking-wider">
            PRIORITY RESCUE ALERTS
          </h3>
          <span className="bg-command-criticalBg text-command-critical text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-command-critical/30">
            {incidents.length} ACTIVE
          </span>
        </div>

        {criticalCount > 0 && (
          <div className="hidden sm:flex items-center space-x-1 text-[10px] font-mono text-command-critical font-bold animate-pulse">
            <span className="w-2 h-2 rounded-full bg-command-critical" />
            <span>{criticalCount} CRITICAL RESCUE REQUIRED</span>
          </div>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="px-3 py-2 border-b border-command-border bg-command-bg flex items-center space-x-1 text-xs font-mono shrink-0">
        <button
          onClick={() => setFilter('ALL')}
          className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
            filter === 'ALL'
              ? 'bg-command-surface3 text-command-text border border-command-borderBright'
              : 'text-command-muted hover:text-command-text'
          }`}
        >
          ALL ({incidents.length})
        </button>

        <button
          onClick={() => setFilter('CRITICAL')}
          className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
            filter === 'CRITICAL'
              ? 'bg-command-criticalBg text-command-critical border border-command-critical/40 font-bold'
              : 'text-command-muted hover:text-command-critical'
          }`}
        >
          CRITICAL ({criticalCount})
        </button>

        <button
          onClick={() => setFilter('HIGH')}
          className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
            filter === 'HIGH'
              ? 'bg-command-highBg text-command-high border border-command-high/40 font-bold'
              : 'text-command-muted hover:text-command-high'
          }`}
        >
          HIGH ({highCount})
        </button>

        <button
          onClick={() => setFilter('LOW')}
          className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
            filter === 'LOW'
              ? 'bg-command-lowBg text-command-low border border-command-low/40 font-bold'
              : 'text-command-muted hover:text-command-low'
          }`}
        >
          LOW ({incidents.length - criticalCount - highCount})
        </button>
      </div>

      {/* Scrollable Incident List */}
      <div className="p-3 space-y-2.5 overflow-y-auto flex-1">
        {filteredIncidents.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center py-12 text-center text-command-subtle">
            <CheckCircle2 className="w-8 h-8 text-command-success mb-2 opacity-60" />
            <p className="text-xs font-mono font-semibold text-command-muted">
              NO PENDING ALERTS IN CATEGORY
            </p>
            <p className="text-[11px] text-command-subtle mt-1">
              All detected locations in sector cleared or assigned.
            </p>
          </div>
        ) : (
          filteredIncidents.map(inc => (
            <IncidentCard
              key={inc.id}
              incident={inc}
              isSelected={inc.id === selectedIncidentId}
              onSelect={onSelectIncident}
            />
          ))
        )}
      </div>
    </div>
  );
}

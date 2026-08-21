import React, { useState } from 'react';
import { X, Send, ShieldAlert, CheckCircle2, Phone, MapPin, Building2 } from 'lucide-react';

export default function DispatchModal({
  department,
  incidents,
  onClose,
  onConfirmDispatch
}) {
  const [selectedIncidentId, setSelectedIncidentId] = useState(incidents[0]?.id || '');
  const [notes, setNotes] = useState('');
  const [dispatched, setDispatched] = useState(false);

  if (!department) return null;

  const handleDispatch = () => {
    setDispatched(true);
    setTimeout(() => {
      onConfirmDispatch(department.id, selectedIncidentId, notes);
      onClose();
    }, 1500);
  };

  const selectedIncident = incidents.find(i => i.id === selectedIncidentId);

  return (
    <div className="fixed inset-0 z-[2000] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-command-surface border border-command-border rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col font-sans">
        {/* Header */}
        <div className="p-4 border-b border-command-border bg-command-surface2 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-command-accent/20 border border-command-accent/40 flex items-center justify-center">
              <Building2 className="w-4 h-4 text-command-accent" />
            </div>
            <div>
              <h3 className="text-sm font-mono font-bold text-command-text">
                EMERGENCY DISPATCH TO {department.id}
              </h3>
              <p className="text-[11px] font-mono text-command-subtle">
                {department.name}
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

        {/* Content */}
        <div className="p-4 space-y-4 text-xs font-mono">
          {dispatched ? (
            <div className="py-8 flex flex-col items-center justify-center text-center space-y-2">
              <CheckCircle2 className="w-12 h-12 text-command-success animate-bounce" />
              <h4 className="text-sm font-bold text-command-text">EMERGENCY BROADCAST SENT!</h4>
              <p className="text-xs text-command-subtle max-w-xs">
                Direct encrypted telemetry & GPS target coordinates transmitted to {department.shortCode}.
              </p>
            </div>
          ) : (
            <>
              {/* Department Contact Card */}
              <div className="bg-command-bg p-3 rounded border border-command-border space-y-1">
                <div className="flex justify-between text-[11px] text-command-subtle">
                  <span>AGENCY CONTACT:</span>
                  <span className="text-command-accent font-bold">{department.contact}</span>
                </div>
                <div className="flex justify-between text-[11px] text-command-subtle">
                  <span>UNITS READY:</span>
                  <span className="text-command-text font-bold">{department.assignedUnits}</span>
                </div>
              </div>

              {/* Select Incident */}
              <div>
                <label className="text-[10px] text-command-subtle uppercase block mb-1 font-bold">
                  SELECT TARGET RESCUE INCIDENT
                </label>
                <select
                  value={selectedIncidentId}
                  onChange={(e) => setSelectedIncidentId(e.target.value)}
                  className="w-full p-2.5 rounded bg-command-surface2 border border-command-border text-command-text text-xs font-mono font-semibold focus:outline-none focus:border-command-accent"
                >
                  {incidents.map(inc => (
                    <option key={inc.id} value={inc.id}>
                      [{inc.priority}] {inc.id}: {inc.title} ({inc.victimCount} Victims)
                    </option>
                  ))}
                </select>
              </div>

              {/* Target Incident Preview */}
              {selectedIncident && (
                <div className="bg-command-surface2 p-3 rounded border border-command-border space-y-1 text-[11px]">
                  <div className="text-command-accent font-bold">{selectedIncident.title}</div>
                  <div className="text-command-muted flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-command-accent" />
                    <span>GPS: {selectedIncident.gps.lat.toFixed(4)}, {selectedIncident.gps.lng.toFixed(4)}</span>
                  </div>
                  <div className="text-command-subtle text-[10px]">{selectedIncident.sector}</div>
                </div>
              )}

              {/* Coordinator Notes */}
              <div>
                <label className="text-[10px] text-command-subtle uppercase block mb-1 font-bold">
                  DISPATCH INSTRUCTIONS & TACTICAL NOTES
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Provide 2 motorized boats and medical stretcher. Access via North embankment."
                  className="w-full h-20 p-2.5 rounded bg-command-surface2 border border-command-border text-command-text text-xs font-sans focus:outline-none focus:border-command-accent resize-none"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {!dispatched && (
          <div className="p-3 border-t border-command-border bg-command-surface2 flex justify-between items-center font-mono text-xs">
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded bg-command-surface3 hover:bg-command-border text-command-muted hover:text-command-text font-semibold"
            >
              CANCEL
            </button>

            <button
              onClick={handleDispatch}
              className="px-4 py-2 rounded bg-command-critical hover:bg-command-critical/90 text-white font-bold flex items-center space-x-1.5 shadow-md"
            >
              <Send className="w-4 h-4" />
              <span>TRANSMIT EMERGENCY DISPATCH</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

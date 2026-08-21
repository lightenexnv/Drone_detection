import React, { useState } from 'react';
import { Building2, Send, Radio, Shield, MapPin, Phone, Users, CheckCircle2, AlertOctagon, Clock, Activity } from 'lucide-react';
import DispatchModal from './DispatchModal';

export default function DepartmentsPage({
  departments,
  incidents,
  onDispatchDepartment
}) {
  const [activeDispatchDept, setActiveDispatchDept] = useState(null);
  const [broadcastMessage, setBroadcastMessage] = useState(null);
  const [dispatchLogs, setDispatchLogs] = useState([
    { id: 1, time: '10:43:10', text: 'NDRF Motorized Boat Unit-3 assigned to INC-0042 (Rooftop Rescue)' },
    { id: 2, time: '10:39:15', text: 'EMS Ambulance 108 units 1 & 2 dispatched to Breached Embankment' }
  ]);

  const handleOpenDispatch = (dept) => {
    setActiveDispatchDept(dept);
  };

  const handleConfirmDispatch = (deptId, incidentId, notes) => {
    const dept = departments.find(d => d.id === deptId);
    const inc = incidents.find(i => i.id === incidentId);
    const timeNow = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });

    onDispatchDepartment(deptId, incidentId);

    setDispatchLogs(prev => [
      { id: Date.now(), time: timeNow, text: `EMERGENCY DISPATCH: ${dept?.shortCode || deptId} → ${inc?.id} (${inc?.title}). ${notes}` },
      ...prev
    ]);
  };

  const handleBroadcastAll = () => {
    setBroadcastMessage('ALL-AGENCY EMERGENCY RED ALERT BROADCAST TRANSMITTED TO ALL 4 DEPARTMENTS');
    setTimeout(() => setBroadcastMessage(null), 4000);
  };

  return (
    <div className="w-full h-full bg-command-bg p-4 flex flex-col overflow-y-auto space-y-4 font-sans">
      {/* Page Header */}
      <div className="bg-command-surface border border-command-border rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-md">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-command-accent/20 border border-command-accent/40 flex items-center justify-center">
            <Building2 className="w-6 h-6 text-command-accent" />
          </div>
          <div>
            <h2 className="text-base font-mono font-bold text-command-text uppercase">
              INTER-AGENCY EMERGENCY DISPATCH CENTER
            </h2>
            <p className="text-xs text-command-subtle font-mono">
              Real-Time Department Operational Status & Tactical Coordination
            </p>
          </div>
        </div>

        {/* Global Broadcast Trigger */}
        <button
          onClick={handleBroadcastAll}
          className="px-4 py-2 bg-command-critical hover:bg-command-critical/90 text-white font-mono text-xs font-bold rounded-lg flex items-center space-x-2 shadow-md transition-all animate-pulse"
        >
          <Radio className="w-4 h-4" />
          <span>BROADCAST ALL-AGENCY RED ALERT</span>
        </button>
      </div>

      {/* Broadcast Alert Banner */}
      {broadcastMessage && (
        <div className="bg-command-criticalBg border border-command-critical/40 p-3 rounded-lg text-command-critical font-mono text-xs font-bold flex items-center space-x-2">
          <AlertOctagon className="w-5 h-5 shrink-0 text-command-critical animate-spin" />
          <span>{broadcastMessage}</span>
        </div>
      )}

      {/* Department Status Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {departments.map(dept => {
          let statusBadgeClass = 'bg-command-bg text-command-subtle border-command-border';
          if (dept.status === 'ON SCENE') statusBadgeClass = 'bg-command-accentGlow text-command-accent border-command-accent/40';
          else if (dept.status === 'EN ROUTE') statusBadgeClass = 'bg-command-highBg text-command-high border-command-high/40';
          else if (dept.status === 'STANDBY') statusBadgeClass = 'bg-command-successBg text-command-success border-command-success/40';

          return (
            <div
              key={dept.id}
              className="bg-command-surface border border-command-border rounded-xl p-4 flex flex-col justify-between space-y-3 shadow-sm hover:border-command-borderBright transition-all"
            >
              {/* Top Card Header */}
              <div className="flex items-center justify-between pb-2 border-b border-command-border">
                <span className="font-mono font-bold text-xs text-command-text">
                  {dept.id}
                </span>

                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${statusBadgeClass}`}>
                  {dept.status}
                </span>
              </div>

              {/* Department Details */}
              <div className="space-y-2 font-mono text-xs">
                <div className="text-xs font-bold text-command-text leading-snug">{dept.name}</div>
                <div className="text-[10px] text-command-subtle">{dept.category}</div>

                <div className="bg-command-bg p-2.5 rounded border border-command-border space-y-1 text-[10px]">
                  <div className="flex justify-between text-command-muted">
                    <span>ACTIVE PERSONNEL:</span>
                    <span className="font-bold text-command-text">{dept.activePersonnel} OFFICERS</span>
                  </div>
                  <div className="flex justify-between text-command-muted">
                    <span>UNITS DEPLOYED:</span>
                    <span className="font-bold text-command-text truncate">{dept.assignedUnits}</span>
                  </div>
                  <div className="flex justify-between text-command-muted">
                    <span>RESPONSE ETA:</span>
                    <span className="font-bold text-command-accent">{dept.responseEta}</span>
                  </div>
                </div>

                {/* Base GPS Location */}
                <div className="flex items-center space-x-1 text-[10px] text-command-subtle bg-command-bg p-2 rounded border border-command-border">
                  <MapPin className="w-3.5 h-3.5 text-command-accent shrink-0" />
                  <span>HQ GPS: {dept.baseGps.lat.toFixed(4)}, {dept.baseGps.lng.toFixed(4)}</span>
                </div>

                {/* Contact Channel */}
                <div className="flex items-center space-x-1 text-[10px] text-command-subtle bg-command-bg p-2 rounded border border-command-border">
                  <Phone className="w-3.5 h-3.5 text-command-success shrink-0" />
                  <span className="truncate">{dept.contact}</span>
                </div>
              </div>

              {/* Dispatch Action Button */}
              <button
                onClick={() => handleOpenDispatch(dept)}
                className="w-full py-2 px-3 rounded bg-command-accent hover:bg-command-accent/90 text-[#0B1118] font-mono text-xs font-bold flex items-center justify-center space-x-1.5 transition-all shadow-sm"
              >
                <Send className="w-3.5 h-3.5" />
                <span>DISPATCH EMERGENCY UNIT</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Live Inter-Agency Transmission Logs */}
      <div className="bg-command-surface border border-command-border rounded-xl p-4 flex flex-col space-y-3 shadow-md">
        <div className="flex items-center space-x-2 border-b border-command-border pb-2">
          <Activity className="w-4 h-4 text-command-accent" />
          <h3 className="text-xs font-mono font-bold text-command-text uppercase">
            LIVE INTER-AGENCY DISPATCH TRANSMISSION LOG
          </h3>
        </div>

        <div className="space-y-1.5 font-mono text-xs max-h-48 overflow-y-auto">
          {dispatchLogs.map(log => (
            <div key={log.id} className="bg-command-bg p-2 rounded border border-command-border flex items-start space-x-2 text-[11px]">
              <Clock className="w-3.5 h-3.5 text-command-subtle shrink-0 mt-0.5" />
              <span className="text-command-accent font-bold shrink-0">[{log.time}]</span>
              <span className="text-command-muted">{log.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Modal Dialog */}
      {activeDispatchDept && (
        <DispatchModal
          department={activeDispatchDept}
          incidents={incidents}
          onClose={() => setActiveDispatchDept(null)}
          onConfirmDispatch={handleConfirmDispatch}
        />
      )}
    </div>
  );
}

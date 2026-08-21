import React, { useState } from 'react';
import { Database, Download, Filter, Search, ShieldAlert, CheckCircle2, MapPin, Users, Cpu, FileText } from 'lucide-react';

export default function IntelligencePage({ incidents, onSelectIncident, setActivePage }) {
  const [filter, setFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [exported, setExported] = useState(false);

  const filtered = incidents.filter(inc => {
    const matchesPriority = filter === 'ALL' || inc.priority === filter;
    const matchesSearch = inc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          inc.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          inc.sector.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesPriority && matchesSearch;
  });

  const handleExportReport = () => {
    setExported(true);
    setTimeout(() => setExported(false), 3000);
  };

  return (
    <div className="w-full h-full bg-command-bg p-4 flex flex-col overflow-y-auto space-y-4 font-sans">
      {/* Top Header */}
      <div className="bg-command-surface border border-command-border rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-md">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-command-accent/20 border border-command-accent/40 flex items-center justify-center">
            <Database className="w-6 h-6 text-command-accent" />
          </div>
          <div>
            <h2 className="text-base font-mono font-bold text-command-text uppercase">
              RESCUE INTELLIGENCE REGISTER
            </h2>
            <p className="text-xs text-command-subtle font-mono">
              AI-Detected Victim & Hazard Logs with GPS Provenance
            </p>
          </div>
        </div>

        {/* Export Button */}
        <button
          onClick={handleExportReport}
          className="px-4 py-2 bg-command-surface2 hover:bg-command-surface3 border border-command-border text-command-text font-mono text-xs font-bold rounded-lg flex items-center space-x-2 shadow-sm transition-all"
        >
          <Download className="w-4 h-4 text-command-accent" />
          <span>{exported ? 'REPORT EXPORTED (CSV)' : 'EXPORT INTELLIGENCE REPORT'}</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-command-surface border border-command-border rounded-xl p-3 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-xs shadow-sm">
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-command-subtle" />
          <span className="text-command-subtle font-bold">URGENCY:</span>
          {['ALL', 'CRITICAL', 'HIGH', 'LOW'].map(p => (
            <button
              key={p}
              onClick={() => setFilter(p)}
              className={`px-3 py-1 rounded text-xs font-semibold border transition-all ${
                filter === p
                  ? 'bg-command-accent text-[#0B1118] border-command-accent'
                  : 'bg-command-bg text-command-muted border-command-border hover:text-command-text'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-command-subtle absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search incident ID, sector..."
            className="w-full pl-8 pr-3 py-1.5 rounded bg-command-bg border border-command-border text-command-text text-xs focus:outline-none focus:border-command-accent font-mono"
          />
        </div>
      </div>

      {/* Main Table Register */}
      <div className="bg-command-surface border border-command-border rounded-xl overflow-hidden shadow-md flex-1">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="bg-command-surface2 text-command-subtle text-[10px] uppercase border-b border-command-border">
                <th className="p-3">INCIDENT ID</th>
                <th className="p-3">TITLE / DESCRIPTION</th>
                <th className="p-3">PRIORITY</th>
                <th className="p-3">VICTIMS</th>
                <th className="p-3">GPS LOCATION</th>
                <th className="p-3">AI CONF.</th>
                <th className="p-3">DETECTED TIME</th>
                <th className="p-3">ASSIGNED AGENCY</th>
                <th className="p-3 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-command-border text-command-text">
              {filtered.map(inc => {
                const isCritical = inc.priority === 'CRITICAL';
                const isHigh = inc.priority === 'HIGH';
                let priorityBadge = 'bg-command-lowBg text-command-low border-command-low/30';
                if (isCritical) priorityBadge = 'bg-command-criticalBg text-command-critical border-command-critical/40';
                else if (isHigh) priorityBadge = 'bg-command-highBg text-command-high border-command-high/40';

                return (
                  <tr key={inc.id} className="hover:bg-command-surface2/60 transition-colors">
                    <td className="p-3 font-bold text-command-accent">{inc.id}</td>
                    <td className="p-3 font-sans font-semibold max-w-xs">{inc.title}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${priorityBadge}`}>
                        {inc.priority}
                      </span>
                    </td>
                    <td className="p-3 font-bold">
                      {inc.victimCount > 0 ? `${inc.victimCount} PERSONS` : 'HAZARD'}
                    </td>
                    <td className="p-3 text-command-muted text-[11px]">
                      {inc.gps.lat.toFixed(4)}, {inc.gps.lng.toFixed(4)}
                    </td>
                    <td className="p-3 font-bold text-command-success">{inc.confidence}%</td>
                    <td className="p-3 text-command-subtle">{inc.detectedTime}</td>
                    <td className="p-3">
                      {inc.assignedDepartment ? (
                        <span className="bg-command-accentGlow text-command-accent text-[10px] px-2 py-0.5 rounded border border-command-accent/30 font-bold">
                          {inc.assignedDepartment}
                        </span>
                      ) : (
                        <span className="text-command-subtle text-[10px]">UNASSIGNED</span>
                      )}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => {
                          onSelectIncident(inc.id);
                          setActivePage('TACTICAL');
                        }}
                        className="px-2.5 py-1 rounded bg-command-surface2 hover:bg-command-surface3 border border-command-border text-command-accent hover:underline text-[11px]"
                      >
                        VIEW ON MAP →
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

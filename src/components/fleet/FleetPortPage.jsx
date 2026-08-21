import React from 'react';
import { Navigation, Battery, Cpu, Play, Pause, Home, Plus, Video, Sparkles, CheckCircle2, Shield } from 'lucide-react';

export default function FleetPortPage({
  fleetDrones,
  onDeployDrone,
  onDeploySwarm,
  onOpenDroneModal,
  onSetPrimaryFeed
}) {
  const activeCount = fleetDrones.filter(d => d.status === 'SURVEYING' || d.status === 'HOVERING').length;
  const standbyCount = fleetDrones.filter(d => d.status === 'STANDBY').length;

  return (
    <div className="w-full h-full bg-command-bg p-4 flex flex-col overflow-y-auto space-y-4">
      {/* Top Banner: Fleet Control Header */}
      <div className="bg-command-surface border border-command-border rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-md">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-command-accent/20 border border-command-accent/40 flex items-center justify-center">
            <Cpu className="w-6 h-6 text-command-accent" />
          </div>
          <div>
            <h2 className="text-base font-mono font-bold text-command-text uppercase">
              MULTI-DRONE FLEET OPERATIONS PORT
            </h2>
            <p className="text-xs text-command-subtle font-mono">
              Autonomous Swarm Coordination & Individual Mission Control
            </p>
          </div>
        </div>

        {/* Fleet Action Buttons */}
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <button
            onClick={onDeploySwarm}
            className="flex-1 md:flex-none px-4 py-2 bg-command-accent hover:bg-command-accent/90 text-[#0B1118] font-mono text-xs font-bold rounded-lg flex items-center justify-center space-x-2 shadow-md transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span>DEPLOY AI SWARM COORDINATION</span>
          </button>

          <button
            onClick={onDeployDrone}
            disabled={standbyCount === 0}
            className={`flex-1 md:flex-none px-4 py-2 border font-mono text-xs font-bold rounded-lg flex items-center justify-center space-x-2 transition-all ${
              standbyCount > 0
                ? 'bg-command-surface2 hover:bg-command-surface3 border-command-border text-command-text'
                : 'bg-command-surface opacity-50 border-command-border text-command-subtle cursor-not-allowed'
            }`}
          >
            <Plus className="w-4 h-4 text-command-success" />
            <span>DEPLOY STANDBY DRONE ({standbyCount})</span>
          </button>
        </div>
      </div>

      {/* Quick Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
        <div className="bg-command-surface p-3 rounded-lg border border-command-border flex justify-between items-center">
          <div>
            <div className="text-[10px] text-command-subtle">TOTAL FLEET</div>
            <div className="text-lg font-bold text-command-text">{fleetDrones.length} DRONES</div>
          </div>
          <Cpu className="w-5 h-5 text-command-accent opacity-60" />
        </div>

        <div className="bg-command-surface p-3 rounded-lg border border-command-border flex justify-between items-center">
          <div>
            <div className="text-[10px] text-command-subtle">ACTIVE IN AIR</div>
            <div className="text-lg font-bold text-command-success">{activeCount} ACTIVE</div>
          </div>
          <Navigation className="w-5 h-5 text-command-success opacity-60" />
        </div>

        <div className="bg-command-surface p-3 rounded-lg border border-command-border flex justify-between items-center">
          <div>
            <div className="text-[10px] text-command-subtle">STANDBY ON PORT</div>
            <div className="text-lg font-bold text-command-high">{standbyCount} STANDBY</div>
          </div>
          <Home className="w-5 h-5 text-command-high opacity-60" />
        </div>

        <div className="bg-command-surface p-3 rounded-lg border border-command-border flex justify-between items-center">
          <div>
            <div className="text-[10px] text-command-subtle">AI SWARM STATUS</div>
            <div className="text-xs font-bold text-command-accent">SYNCHRONIZED</div>
          </div>
          <Sparkles className="w-5 h-5 text-command-accent opacity-60" />
        </div>
      </div>

      {/* Fleet Drones Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {fleetDrones.map(drone => {
          const isActive = drone.status === 'SURVEYING' || drone.status === 'HOVERING';
          return (
            <div
              key={drone.id}
              onClick={() => onOpenDroneModal(drone.id)}
              className={`bg-command-surface border rounded-xl p-4 flex flex-col justify-between space-y-3 cursor-pointer group transition-all hover:shadow-xl ${
                isActive
                  ? 'border-command-accent/60 hover:border-command-accent bg-command-surface'
                  : 'border-command-border hover:border-command-borderBright bg-command-surface2/60'
              }`}
            >
              {/* Card Header */}
              <div className="flex items-center justify-between pb-2 border-b border-command-border">
                <div className="flex items-center space-x-2">
                  <Navigation className={`w-4 h-4 ${isActive ? 'text-command-accent animate-pulse' : 'text-command-subtle'}`} />
                  <span className="font-mono font-bold text-xs text-command-text group-hover:text-command-accent transition-colors">
                    {drone.id}
                  </span>
                </div>

                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                  isActive
                    ? 'bg-command-accentGlow text-command-accent border-command-accent/30'
                    : 'bg-command-bg text-command-subtle border-command-border'
                }`}>
                  {drone.status}
                </span>
              </div>

              {/* Drone Specs & Status */}
              <div className="space-y-1.5 font-mono text-xs">
                <div className="text-xs font-bold text-command-text">{drone.name}</div>
                <div className="text-[11px] text-command-subtle">{drone.type}</div>

                <div className="grid grid-cols-2 gap-2 pt-2 text-[11px]">
                  <div className="bg-command-bg p-2 rounded border border-command-border">
                    <span className="text-[9px] text-command-subtle block">BATTERY</span>
                    <span className="font-bold text-command-success">{drone.battery}%</span>
                  </div>

                  <div className="bg-command-bg p-2 rounded border border-command-border">
                    <span className="text-[9px] text-command-subtle block">ALTITUDE</span>
                    <span className="font-bold text-command-text">{drone.altitude}m</span>
                  </div>
                </div>

                <div className="bg-command-bg p-2 rounded border border-command-border text-[10px]">
                  <span className="text-command-subtle block">ASSIGNED SECTOR</span>
                  <span className="text-command-text font-semibold">{drone.sector}</span>
                </div>
              </div>

              {/* Card Actions */}
              <div className="pt-2 border-t border-command-border flex items-center justify-between text-xs font-mono">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSetPrimaryFeed(drone.id);
                  }}
                  className="px-2.5 py-1 rounded bg-command-surface2 hover:bg-command-surface3 border border-command-border text-command-accent flex items-center space-x-1"
                >
                  <Video className="w-3 h-3" />
                  <span>VIEW STREAM</span>
                </button>

                <span className="text-[11px] text-command-accent font-semibold group-hover:underline">
                  MANAGE DRONE →
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

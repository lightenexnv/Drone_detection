import React, { useState, useRef, useEffect } from 'react';
import TacticalMap from '../map/TacticalMap';
import AerialFeed from '../feed/AerialFeed';
import PriorityAlertQueue from '../alerts/PriorityAlertQueue';
import IncidentInspector from '../inspector/IncidentInspector';
import DroneTelemetryPanel from '../inspector/DroneTelemetryPanel';
import { GripVertical, GripHorizontal } from 'lucide-react';

export default function TacticalCommandPage({
  incidents,
  selectedIncidentId,
  onSelectIncident,
  selectedIncident,
  droneTelemetry,
  fleetDrones,
  departments,
  connectionStatus,
  onDispatchRescue,
  onOpenDroneModal
}) {
  // Resizable Panel Split Ratios (in percentages)
  const [splitX, setSplitX] = useState(58); // Left column width % vs Right column
  const [leftSplitY, setLeftSplitY] = useState(55); // Map height % vs Aerial Feed
  const [rightSplitY, setRightSplitY] = useState(45); // Alert Queue height % vs Inspector

  const containerRef = useRef(null);
  const leftColRef = useRef(null);
  const rightColRef = useRef(null);

  // --- Horizontal Splitter (Left vs Right Column) ---
  const handleStartDragX = (e) => {
    e.preventDefault();
    const startX = e.clientX;
    const startSplit = splitX;
    const containerWidth = containerRef.current?.getBoundingClientRect().width || 1200;

    const onMouseMove = (moveEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaPercent = (deltaX / containerWidth) * 100;
      const newSplit = Math.max(30, Math.min(80, startSplit + deltaPercent));
      setSplitX(newSplit);
      window.dispatchEvent(new Event('resize')); // Notify Leaflet map to adjust bounds
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  // --- Left Column Vertical Splitter (Map vs Aerial Footage) ---
  const handleStartDragLeftY = (e) => {
    e.preventDefault();
    const startY = e.clientY;
    const startSplit = leftSplitY;
    const leftHeight = leftColRef.current?.getBoundingClientRect().height || 700;

    const onMouseMove = (moveEvent) => {
      const deltaY = moveEvent.clientY - startY;
      const deltaPercent = (deltaY / leftHeight) * 100;
      const newSplit = Math.max(20, Math.min(80, startSplit + deltaPercent));
      setLeftSplitY(newSplit);
      window.dispatchEvent(new Event('resize'));
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  // --- Right Column Vertical Splitter (Alert Queue vs Inspector) ---
  const handleStartDragRightY = (e) => {
    e.preventDefault();
    const startY = e.clientY;
    const startSplit = rightSplitY;
    const rightHeight = rightColRef.current?.getBoundingClientRect().height || 700;

    const onMouseMove = (moveEvent) => {
      const deltaY = moveEvent.clientY - startY;
      const deltaPercent = (deltaY / rightHeight) * 100;
      const newSplit = Math.max(20, Math.min(75, startSplit + deltaPercent));
      setRightSplitY(newSplit);
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  return (
    <div
      ref={containerRef}
      className="flex-1 p-3 flex flex-col lg:flex-row gap-0 overflow-hidden select-none"
    >
      {/* LEFT SECTION: Tactical GIS Map & Aerial Footage */}
      <section
        ref={leftColRef}
        style={{ width: `${splitX}%` }}
        className="flex flex-col h-full overflow-hidden transition-[width] duration-75 min-w-[280px]"
      >
        {/* Map Surface */}
        <div
          style={{ height: `${leftSplitY}%` }}
          className="min-h-[160px] overflow-hidden"
        >
          <TacticalMap
            incidents={incidents}
            selectedIncidentId={selectedIncidentId}
            onSelectIncident={onSelectIncident}
            droneTelemetry={droneTelemetry}
            fleetDrones={fleetDrones}
            departments={departments}
            onOpenDroneModal={onOpenDroneModal}
          />
        </div>

        {/* Vertical Resizable Splitter Slider (Between Map & Footage) */}
        <div
          onMouseDown={handleStartDragLeftY}
          className="h-2.5 bg-command-bg hover:bg-command-accent/30 active:bg-command-accent cursor-row-resize flex items-center justify-center group transition-colors my-0.5 rounded border-y border-command-border/40 shrink-0"
          title="Drag up/down to resize Map vs Camera Footage panels"
        >
          <div className="w-12 h-1 rounded-full bg-command-border group-hover:bg-command-accent flex items-center justify-center transition-colors">
            <GripHorizontal className="w-3 h-3 text-command-subtle group-hover:text-command-accent" />
          </div>
        </div>

        {/* Aerial Footage Panel */}
        <div
          style={{ height: `calc(${100 - leftSplitY}% - 10px)` }}
          className="min-h-[160px] overflow-hidden"
        >
          <AerialFeed
            droneTelemetry={droneTelemetry}
            selectedIncident={selectedIncident}
            connectionStatus={connectionStatus}
          />
        </div>
      </section>

      {/* Main Horizontal Resizable Splitter Slider (Between Left & Right Sections) */}
      <div
        onMouseDown={handleStartDragX}
        className="hidden lg:flex w-3 bg-command-bg hover:bg-command-accent/30 active:bg-command-accent cursor-col-resize flex-col items-center justify-center group transition-colors mx-0.5 rounded border-x border-command-border/40 shrink-0"
        title="Drag left/right to resize Tactical Surface vs Intelligence Inspector"
      >
        <div className="h-12 w-1.5 rounded-full bg-command-border group-hover:bg-command-accent flex items-center justify-center transition-colors">
          <GripVertical className="w-3 h-3 text-command-subtle group-hover:text-command-accent" />
        </div>
      </div>

      {/* RIGHT SECTION: Priority Alerts, Inspector & Drone Telemetry */}
      <section
        ref={rightColRef}
        style={{ width: `calc(${100 - splitX}% - 12px)` }}
        className="flex flex-col h-full overflow-hidden transition-[width] duration-75 min-w-[260px]"
      >
        {/* Priority Rescue Alerts Queue */}
        <div
          style={{ height: `${rightSplitY}%` }}
          className="min-h-[140px] overflow-hidden"
        >
          <PriorityAlertQueue
            incidents={incidents}
            selectedIncidentId={selectedIncidentId}
            onSelectIncident={onSelectIncident}
          />
        </div>

        {/* Vertical Resizable Splitter Slider (Between Alerts & Inspector) */}
        <div
          onMouseDown={handleStartDragRightY}
          className="h-2.5 bg-command-bg hover:bg-command-accent/30 active:bg-command-accent cursor-row-resize flex items-center justify-center group transition-colors my-0.5 rounded border-y border-command-border/40 shrink-0"
          title="Drag up/down to resize Alert Queue vs Inspector panel"
        >
          <div className="w-12 h-1 rounded-full bg-command-border group-hover:bg-command-accent flex items-center justify-center transition-colors">
            <GripHorizontal className="w-3 h-3 text-command-subtle group-hover:text-command-accent" />
          </div>
        </div>

        {/* Incident Inspector */}
        <div
          className="flex-1 min-h-[160px] overflow-hidden mb-1"
        >
          <IncidentInspector
            incident={selectedIncident}
            onDispatchRescue={onDispatchRescue}
          />
        </div>

        {/* Compact Drone Telemetry Controls */}
        <div className="shrink-0">
          <DroneTelemetryPanel
            droneTelemetry={droneTelemetry}
            connectionStatus={connectionStatus}
          />
        </div>
      </section>
    </div>
  );
}

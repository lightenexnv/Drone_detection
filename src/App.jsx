import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import HeaderBar from './components/shell/HeaderBar';
import ConnectionBanner from './components/common/ConnectionBanner';

import TacticalCommandPage from './components/page/TacticalCommandPage';
import FleetPortPage from './components/fleet/FleetPortPage';
import DroneControlModal from './components/fleet/DroneControlModal';
import DepartmentsPage from './components/departments/DepartmentsPage';
import IntelligencePage from './components/intelligence/IntelligencePage';

import {
  INITIAL_FLEET_DRONES,
  EMERGENCY_DEPARTMENTS,
  INITIAL_INCIDENTS,
  SIMULATED_NEW_INCIDENT
} from './mock/rescueData';

function MainApp() {
  const [activePage, setActivePage] = useState('TACTICAL'); // TACTICAL | FLEET | DEPARTMENTS | INTELLIGENCE
  const [incidents, setIncidents] = useState(INITIAL_INCIDENTS);
  const [selectedIncidentId, setSelectedIncidentId] = useState('INC-0042');
  const [fleetDrones, setFleetDrones] = useState(INITIAL_FLEET_DRONES);
  const [departments, setDepartments] = useState(EMERGENCY_DEPARTMENTS);
  const [connectionStatus, setConnectionStatus] = useState('CONNECTED'); // CONNECTED | DEGRADED | DISCONNECTED
  const [isSimulating, setIsSimulating] = useState(false);
  const [managedDroneId, setManagedDroneId] = useState(null);

  // Selected Incident
  const selectedIncident = incidents.find(i => i.id === selectedIncidentId) || incidents[0];
  
  // Primary Feed Drone Telemetry
  const primaryDrone = fleetDrones.find(d => d.isPrimaryView) || fleetDrones[0];

  // Dynamic Fleet Telemetry Simulation Loop (Real-Time Drone Flight Sweep @ 25 km/h)
  useEffect(() => {
    if (connectionStatus === 'DISCONNECTED') return;

    const interval = setInterval(() => {
      setFleetDrones(prevDrones =>
        prevDrones.map(drone => {
          if (drone.status !== 'SURVEYING' && drone.status !== 'HOVERING') return drone;

          // 25 km/h flight velocity vector (~6.94 m/s => 0.0000125 degrees per 200ms tick)
          const angleRad = (drone.heading * Math.PI) / 180;
          const speedMeterPerTick = 6.94 * 0.2; // meters in 200ms
          const deltaLat = (Math.cos(angleRad) * speedMeterPerTick) / 111111;
          const deltaLng = (Math.sin(angleRad) * speedMeterPerTick) / (111111 * Math.cos((drone.currentPos.lat * Math.PI) / 180));

          const newLat = drone.currentPos.lat + deltaLat;
          const newLng = drone.currentPos.lng + deltaLng;
          const newHeading = Math.round((drone.heading + (Math.random() - 0.5) * 2 + 360) % 360);
          const newAlt = Number((drone.altitude + (Math.random() - 0.5) * 0.2).toFixed(1));
          const newSpeed = Number((25.0 + (Math.random() - 0.5) * 0.8).toFixed(1)); // ~25.0 km/h

          return {
            ...drone,
            currentPos: { lat: newLat, lng: newLng },
            heading: newHeading,
            altitude: Math.max(30, Math.min(100, newAlt)),
            speed: newSpeed
          };
        })
      );
    }, 200);

    return () => clearInterval(interval);
  }, [connectionStatus]);

  // Handler for Deploying a Standby Drone
  const handleDeployDrone = () => {
    setFleetDrones(prev => {
      const standbyIndex = prev.findIndex(d => d.status === 'STANDBY');
      if (standbyIndex === -1) return prev;
      const updated = [...prev];
      updated[standbyIndex] = {
        ...updated[standbyIndex],
        status: 'SURVEYING',
        currentPos: { lat: 20.2940 + Math.random() * 0.004, lng: 85.8200 + Math.random() * 0.008 },
        altitude: 50,
        speed: 16.5,
        heading: 90
      };
      return updated;
    });
  };

  // Handler for Deploying AI Swarm Coordination (Activates all 4 drones into coordinated survey)
  const handleDeploySwarm = () => {
    setFleetDrones(prev =>
      prev.map((d, idx) => ({
        ...d,
        status: 'SURVEYING',
        currentPos: { lat: 20.2920 + idx * 0.002, lng: 85.8180 + idx * 0.003 },
        altitude: 45 + idx * 5,
        speed: 15.0 + idx * 2,
        heading: 45 * idx
      }))
    );
  };

  // Handler for Updating Specific Drone Task
  const handleUpdateDroneTask = (droneId, newStatus, newAlt) => {
    setFleetDrones(prev =>
      prev.map(d => (d.id === droneId ? { ...d, status: newStatus, altitude: newAlt } : d))
    );
  };

  // Handler for Setting Primary Camera Stream Drone
  const handleSetPrimaryFeed = (droneId) => {
    setFleetDrones(prev =>
      prev.map(d => ({ ...d, isPrimaryView: d.id === droneId }))
    );
  };

  // Handler for Simulating New AI Frame Detection
  const handleSimulateDetection = () => {
    if (isSimulating) return;
    setIsSimulating(true);

    setTimeout(() => {
      setIncidents(prev => {
        if (prev.some(i => i.id === SIMULATED_NEW_INCIDENT.id)) return prev;
        return [SIMULATED_NEW_INCIDENT, ...prev];
      });
      setSelectedIncidentId(SIMULATED_NEW_INCIDENT.id);
      setIsSimulating(false);
    }, 1200);
  };

  // Dispatch Rescue Team Handler
  const handleDispatchRescue = (incidentId) => {
    setIncidents(prev =>
      prev.map(inc => (inc.id === incidentId ? { ...inc, status: 'RESCUE DISPATCHED' } : inc))
    );
  };

  // Dispatch Department Handler
  const handleDispatchDepartment = (deptId, incidentId) => {
    setDepartments(prev =>
      prev.map(d => (d.id === deptId ? { ...d, status: 'EN ROUTE', assignedIncidents: [...d.activeIncidents, incidentId] } : d))
    );
    setIncidents(prev =>
      prev.map(inc => (inc.id === incidentId ? { ...inc, assignedDepartment: deptId, status: 'RESCUE DISPATCHED' } : inc))
    );
  };

  const managedDrone = fleetDrones.find(d => d.id === managedDroneId);

  return (
    <div className="flex flex-col h-screen w-screen bg-command-bg text-command-text font-sans overflow-hidden select-none transition-colors duration-200">
      {/* Header Shell */}
      <HeaderBar
        activePage={activePage}
        setActivePage={setActivePage}
        connectionStatus={connectionStatus}
        setConnectionStatus={setConnectionStatus}
        droneTelemetry={primaryDrone}
        fleetDroneCount={fleetDrones.length}
        activeIncidentCount={incidents.length}
        onSimulateDetection={handleSimulateDetection}
        isSimulating={isSimulating}
      />

      {/* Network Loss / Degraded Banner */}
      <ConnectionBanner connectionStatus={connectionStatus} />

      {/* Main Operational Pages */}
      <main className="flex-1 overflow-hidden relative flex flex-col">
        {activePage === 'TACTICAL' && (
          <TacticalCommandPage
            incidents={incidents}
            selectedIncidentId={selectedIncidentId}
            onSelectIncident={setSelectedIncidentId}
            selectedIncident={selectedIncident}
            droneTelemetry={primaryDrone}
            fleetDrones={fleetDrones}
            departments={departments}
            connectionStatus={connectionStatus}
            onDispatchRescue={handleDispatchRescue}
            onOpenDroneModal={(droneId) => setManagedDroneId(droneId)}
          />
        )}

        {activePage === 'FLEET' && (
          <FleetPortPage
            fleetDrones={fleetDrones}
            onDeployDrone={handleDeployDrone}
            onDeploySwarm={handleDeploySwarm}
            onOpenDroneModal={(droneId) => setManagedDroneId(droneId)}
            onSetPrimaryFeed={handleSetPrimaryFeed}
          />
        )}

        {activePage === 'DEPARTMENTS' && (
          <DepartmentsPage
            departments={departments}
            incidents={incidents}
            onDispatchDepartment={handleDispatchDepartment}
          />
        )}

        {activePage === 'INTELLIGENCE' && (
          <IntelligencePage
            incidents={incidents}
            onSelectIncident={setSelectedIncidentId}
            setActivePage={setActivePage}
          />
        )}
      </main>

      {/* Modal Drawer for Managing Specific Drone */}
      {managedDrone && (
        <DroneControlModal
          drone={managedDrone}
          onClose={() => setManagedDroneId(null)}
          onUpdateDroneTask={handleUpdateDroneTask}
          onSetPrimaryFeed={handleSetPrimaryFeed}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <MainApp />
    </ThemeProvider>
  );
}

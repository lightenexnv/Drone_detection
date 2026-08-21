import React, { useState, useEffect } from 'react';
import { Shield, Clock, Zap, Sun, Moon } from 'lucide-react';
import NavigationTabs from './NavigationTabs';
import { useTheme } from '../../context/ThemeContext';

export default function HeaderBar({
  activePage,
  setActivePage,
  connectionStatus,
  setConnectionStatus,
  droneTelemetry,
  fleetDroneCount,
  activeIncidentCount,
  onSimulateDetection,
  isSimulating
}) {
  const [timeStr, setTimeStr] = useState('');
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="bg-command-surface border-b border-command-border px-4 py-2 flex flex-col md:flex-row items-center justify-between gap-3 shrink-0 select-none z-30 shadow-md">
      {/* Left: App Identity & Multi-Page Navigation */}
      <div className="flex items-center space-x-4 w-full md:w-auto justify-between md:justify-start">
        <div className="flex items-center space-x-2 bg-command-surface2 px-2.5 py-1 rounded border border-command-border">
          <Shield className="w-5 h-5 text-command-accent stroke-[2.5]" />
          <div>
            <div className="text-xs font-bold tracking-wider text-command-text uppercase flex items-center gap-1.5">
              Disaster Response
              <span className="bg-command-accent/20 text-command-accent text-[9px] px-1.5 py-0.5 rounded font-mono font-semibold">
                SIH25047
              </span>
            </div>
            <div className="text-[10px] font-mono text-command-subtle tracking-tight leading-none">
              RESCUE COMMAND v2.4
            </div>
          </div>
        </div>

        {/* Multi-Page Navigation Tabs */}
        <NavigationTabs
          activePage={activePage}
          setActivePage={setActivePage}
          activeIncidentCount={activeIncidentCount}
          fleetDroneCount={fleetDroneCount}
        />
      </div>

      {/* Right: Telemetry Controls, Theme Switcher & AI Simulator */}
      <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
        {/* Simulate AI Frame Analysis */}
        <button
          onClick={onSimulateDetection}
          disabled={isSimulating || connectionStatus === 'DISCONNECTED'}
          className={`px-3 py-1.5 rounded text-xs font-mono font-medium flex items-center space-x-1.5 transition-all border ${
            isSimulating
              ? 'bg-command-accent/20 border-command-accent text-command-accent cursor-wait'
              : 'bg-command-surface2 hover:bg-command-surface3 border-command-border text-command-text hover:border-command-accent/50'
          } ${connectionStatus === 'DISCONNECTED' ? 'opacity-40 cursor-not-allowed' : ''}`}
          title="Trigger dynamic ESP32-CAM frame AI analysis and live GPS alert dispatch"
        >
          <Zap className={`w-3.5 h-3.5 ${isSimulating ? 'animate-spin text-command-accent' : 'text-command-accent'}`} />
          <span className="hidden sm:inline">{isSimulating ? 'AI ANALYZING FRAME...' : 'SIMULATE AI DETECTION'}</span>
        </button>

        {/* Theme Toggle Button (Light / Dark) */}
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded bg-command-surface2 hover:bg-command-surface3 border border-command-border text-command-muted hover:text-command-text transition-colors flex items-center space-x-1 text-xs font-mono"
          title={`Switch to ${theme === 'dark' ? 'Light Tactical Sunlight' : 'Dark Command Center'} theme`}
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-4 h-4 text-command-low" />
              <span className="hidden xl:inline">LIGHT MODE</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-command-accent" />
              <span className="hidden xl:inline">DARK MODE</span>
            </>
          )}
        </button>

        {/* Network / Connection Mode Selector */}
        <div className="hidden lg:flex items-center space-x-1 bg-command-bg p-0.5 rounded border border-command-border text-xs">
          <button
            onClick={() => setConnectionStatus('CONNECTED')}
            className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors ${
              connectionStatus === 'CONNECTED'
                ? 'bg-command-success/20 text-command-success font-semibold border border-command-success/40'
                : 'text-command-muted hover:text-command-text'
            }`}
          >
            LIVE
          </button>
          <button
            onClick={() => setConnectionStatus('DEGRADED')}
            className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors ${
              connectionStatus === 'DEGRADED'
                ? 'bg-command-high/20 text-command-high font-semibold border border-command-high/40'
                : 'text-command-muted hover:text-command-text'
            }`}
          >
            DEGRADED
          </button>
          <button
            onClick={() => setConnectionStatus('DISCONNECTED')}
            className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors ${
              connectionStatus === 'DISCONNECTED'
                ? 'bg-command-critical/20 text-command-critical font-semibold border border-command-critical/40'
                : 'text-command-muted hover:text-command-text'
            }`}
          >
            OFFLINE
          </button>
        </div>

        {/* Live System Clock */}
        <div className="flex items-center space-x-1.5 text-xs font-mono text-command-text bg-command-surface2 px-2.5 py-1 rounded border border-command-border">
          <Clock className="w-3.5 h-3.5 text-command-muted" />
          <span>{timeStr}</span>
        </div>
      </div>
    </header>
  );
}

import React from 'react';
import { LayoutDashboard, Radio, Building2, Database, ShieldAlert, Cpu } from 'lucide-react';

export default function NavigationTabs({ activePage, setActivePage, activeIncidentCount, fleetDroneCount }) {
  const tabs = [
    {
      id: 'TACTICAL',
      label: 'Tactical Command',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'FLEET',
      label: 'Fleet Operations',
      icon: Cpu,
      badge: `${fleetDroneCount} Drones`
    },
    {
      id: 'DEPARTMENTS',
      label: 'Emergency Departments',
      icon: Building2,
      badge: '4 Agencies'
    },
    {
      id: 'INTELLIGENCE',
      label: 'Rescue Intelligence',
      icon: Database,
      badge: `${activeIncidentCount} AI Logs`
    }
  ];

  return (
    <nav className="flex items-center space-x-1 font-mono text-xs">
      {tabs.map(tab => {
        const Icon = tab.icon;
        const isActive = activePage === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActivePage(tab.id)}
            className={`px-3 py-1.5 rounded-md flex items-center space-x-2 transition-all border ${
              isActive
                ? 'bg-command-accent/20 border-command-accent text-command-accent font-bold shadow-sm'
                : 'bg-command-surface2 hover:bg-command-surface3 border-command-border text-command-muted hover:text-command-text'
            }`}
          >
            <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-command-accent' : 'text-command-subtle'}`} />
            <span>{tab.label}</span>
            {tab.badge && (
              <span className={`text-[9px] px-1.5 py-0.2 rounded font-semibold ${
                isActive ? 'bg-command-accent text-[#0B1118]' : 'bg-command-bg text-command-subtle border border-command-border'
              }`}>
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}

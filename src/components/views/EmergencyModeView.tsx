import React, { useState } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  Siren,
  MapPin,
  Users,
  Zap,
  Droplets,
  Activity,
  CheckCircle2,
  PhoneCall,
  Flame,
  Truck,
  Building,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PublicAsset } from '../../types';

interface EmergencyModeViewProps {
  assets: PublicAsset[];
  isEmergencyActive: boolean;
  onToggleEmergency: () => void;
  onSelectAsset: (asset: PublicAsset) => void;
}

export const EmergencyModeView: React.FC<EmergencyModeViewProps> = ({
  assets,
  isEmergencyActive,
  onToggleEmergency,
  onSelectAsset,
}) => {
  const [filterGenerator, setFilterGenerator] = useState(false);
  const [filterWater, setFilterWater] = useState(false);
  const [filterHelipad, setFilterHelipad] = useState(false);

  const emergencyAssets = assets.filter((a) => {
    if (!a.emergencySuitability?.isShelterReady) return false;
    if (filterGenerator && !a.facilities?.powerBackup) return false;
    if (filterWater && (!a.emergencySuitability?.waterStorageLiters || a.emergencySuitability.waterStorageLiters < 10000)) return false;
    if (filterHelipad && !a.emergencySuitability?.helipadAccessible) return false;
    return true;
  });

  const [mobilizedCount, setMobilizedCount] = useState(isEmergencyActive ? Math.min(8, emergencyAssets.length) : 0);
  const [mobilizing, setMobilizing] = useState(false);

  // Derive capacity dynamically from actual shelter capacity specs
  const activeMobilizedAssets = emergencyAssets.slice(0, mobilizedCount);
  const currentMobilizedCapacity = activeMobilizedAssets.reduce(
    (sum, a) => sum + (a.emergencySuitability?.maxEmergencyCapacity || a.capacity * 2),
    0
  );
  const totalPotentialCapacity = emergencyAssets.reduce(
    (sum, a) => sum + (a.emergencySuitability?.maxEmergencyCapacity || a.capacity * 2),
    0
  );

  const handleMobilize10Shelters = () => {
    setMobilizing(true);
    setTimeout(() => {
      setMobilizedCount((prev) => Math.min(prev + 10, emergencyAssets.length));
      setMobilizing(false);
      try {
        confetti({
          particleCount: 60,
          spread: 60,
          colors: ['#ef4444', '#f59e0b', '#dc2626'],
        });
      } catch {}
    }, 1000);
  };

  return (
    <div id="emergency-mode-view" className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner with Alert State */}
      <div className={`p-6 rounded-xl border shadow-sm relative overflow-hidden transition-all ${
        isEmergencyActive
          ? 'bg-slate-900 border-red-800'
          : 'bg-slate-900 border-slate-800'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded uppercase tracking-wider ${
                isEmergencyActive
                  ? 'bg-red-950/60 text-red-300 border border-red-700/60'
                  : 'bg-slate-800 text-slate-300 border border-slate-700'
              }`}>
                <Siren className="w-3.5 h-3.5" />
                {isEmergencyActive ? 'DISASTER EMERGENCY PROTOCOL ACTIVE' : 'EMERGENCY READINESS NETWORK'}
              </span>
              <span className="text-xs text-slate-400 font-mono">NDMA / SDMA Grid</span>
            </div>

            <h1 className="text-xl sm:text-2xl font-semibold text-slate-100 tracking-tight">
              Emergency Response Infrastructure Network
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Instantly converts government schools, indoor sports auditoriums, and community centers into disaster relief camps, triage clinics, and supply staging centers.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="btn-toggle-emergency-protocol"
              onClick={onToggleEmergency}
              className={`px-4 py-2.5 rounded-lg font-semibold text-xs transition-colors flex items-center gap-2 cursor-pointer ${
                isEmergencyActive
                  ? 'bg-red-600 hover:bg-red-500 text-white'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
              <span>{isEmergencyActive ? 'DEACTIVATE EMERGENCY' : 'ACTIVATE EMERGENCY PROTOCOL'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Real-time Emergency Deployment Dashboard */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl bg-slate-900/90 border border-red-500/40 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-bold uppercase">
            <span>Shelters Activated</span>
            <Building className="w-4 h-4 text-red-400" />
          </div>
          <div className="text-2xl font-extrabold text-red-400 mt-1">{mobilizedCount}</div>
          <span className="text-[10px] text-slate-400">High-capacity civic nodes</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-bold uppercase">
            <span>Capacity Available</span>
            <Users className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold text-amber-400 mt-1">
            {(mobilizedCount > 0 ? currentMobilizedCapacity : totalPotentialCapacity).toLocaleString()} Citizens
          </div>
          <span className="text-[10px] text-slate-400">
            {mobilizedCount > 0 ? `Summed from ${mobilizedCount} mobilized nodes` : `Across ${emergencyAssets.length} verified shelters`}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-bold uppercase">
            <span>Relief Teams Dispatched</span>
            <Truck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-400 mt-1">6 Teams</div>
          <span className="text-[10px] text-slate-400">SDRF & Medical Squads</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-bold uppercase">
            <span>Resource Readiness</span>
            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-extrabold text-cyan-400 mt-1">98.2%</div>
          <span className="text-[10px] text-slate-400">Power, water & comms</span>
        </div>
      </div>

      {/* Instant Mobilization Action Bar */}
      <div className="p-4 rounded-xl bg-slate-900 border border-red-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-red-950/60 text-red-400 border border-red-800/60">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-100">
              One-Click District Emergency Infrastructure Mobilization
            </h4>
            <p className="text-xs text-slate-400">
              Immediately triggers statutory priority overrides across 10 nearest safe disaster shelters.
            </p>
          </div>
        </div>

        <button
          id="btn-mobilize-10-shelters"
          onClick={handleMobilize10Shelters}
          disabled={mobilizing}
          className="px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <Siren className="w-4 h-4" />
          <span>{mobilizing ? 'Dispatching Emergency Overrides...' : 'Mobilize 10 Safe Shelters in District'}</span>
        </button>
      </div>

      {/* Shelter Capability Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-slate-400 text-[11px] font-semibold">Filter Facilities:</span>
          <button
            onClick={() => setFilterGenerator(!filterGenerator)}
            className={`px-3 py-1 rounded-lg border transition-all flex items-center gap-1.5 ${
              filterGenerator
                ? 'bg-amber-950 text-amber-300 border-amber-500/50'
                : 'bg-slate-950 text-slate-400 border-slate-800'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Heavy Generator Backup</span>
          </button>

          <button
            onClick={() => setFilterWater(!filterWater)}
            className={`px-3 py-1 rounded-lg border transition-all flex items-center gap-1.5 ${
              filterWater
                ? 'bg-blue-950 text-blue-300 border-blue-500/50'
                : 'bg-slate-950 text-slate-400 border-slate-800'
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            <span>Safe Water Storage (10kL+)</span>
          </button>

          <button
            onClick={() => setFilterHelipad(!filterHelipad)}
            className={`px-3 py-1 rounded-lg border transition-all flex items-center gap-1.5 ${
              filterHelipad
                ? 'bg-emerald-950 text-emerald-300 border-emerald-500/50'
                : 'bg-slate-950 text-slate-400 border-slate-800'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Helipad / Air-Drop Ground</span>
          </button>
        </div>

        <span className="text-xs text-slate-400 font-mono">
          Ready Shelters: <strong className="text-red-400">{emergencyAssets.length}</strong>
        </span>
      </div>

      {/* Emergency Asset Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {emergencyAssets.map((asset) => (
          <div
            key={asset.id}
            className="p-5 rounded-2xl bg-slate-900/90 border border-red-500/30 hover:border-red-500 transition-all flex flex-col justify-between space-y-3 shadow-xl"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-500/30">
                  READY DISASTER SHELTER
                </span>
                <span className="text-xs font-extrabold text-amber-400">
                  Capacity: {asset.emergencySuitability.maxEmergencyCapacity} Persons
                </span>
              </div>

              <h3 className="font-bold text-sm text-white">{asset.name}</h3>
              <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                {asset.location}
              </p>

              {/* Verified Checklist */}
              <div className="mt-3 p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/80 text-[11px] space-y-1 text-slate-300">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Generator: {asset.facilities.powerBackup ? 'Active Dedicated Backup' : 'Standard Grid Power'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Water Supply: {asset.emergencySuitability.waterStorageLiters.toLocaleString()}L Overhead Reservoir</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Access: {asset.emergencySuitability.helipadAccessible ? 'Air-Drop / Helipad Access' : 'Four-lane arterial ambulance corridor'}</span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
              <button
                onClick={() => onSelectAsset(asset)}
                className="text-xs text-slate-300 hover:text-white underline"
              >
                Inspect Asset Record
              </button>

              <button
                onClick={() => {
                  alert(`Dispatched Emergency Mobilization Order for ${asset.name}. Nodal Caretaker SMS alerted.`);
                }}
                className="px-3 py-1.5 rounded-md bg-red-700 hover:bg-red-800 text-white font-medium text-xs transition-colors"
              >
                Issue Mobilization Order
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

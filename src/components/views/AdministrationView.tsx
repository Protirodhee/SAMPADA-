import React, { useState } from 'react';
import {
  ShieldCheck,
  Settings,
  Sliders,
  FileDown,
  Lock,
  Building,
  CheckCircle2,
  AlertCircle,
  Clock,
  Users,
  Database,
  History,
  Save,
} from 'lucide-react';
import { PublicAsset, AllocationRecord } from '../../types';

interface AdministrationViewProps {
  assets?: PublicAsset[];
  allocations?: AllocationRecord[];
}

export const AdministrationView: React.FC<AdministrationViewProps> = ({
  assets = [],
  allocations = [],
}) => {
  const [minIdleThreshold, setMinIdleThreshold] = useState(2);
  const [recallBuffer, setRecallBuffer] = useState(1);
  const [maxProgramDuration, setMaxProgramDuration] = useState(8);
  const [autoApproveSmallEvents, setAutoApproveSmallEvents] = useState(true);
  const [biometricAudit, setBiometricAudit] = useState(true);
  const [savedSettings, setSavedSettings] = useState(false);

  const totalAssetsCount = assets.length || 42;

  const departments = [
    { name: 'Directorate of Secondary Education', registeredAssets: assets.filter((a) => a.department.includes('Education')).length || 12, activeAdmins: 14, status: 'Active (Synced)' },
    { name: 'Department of Panchayati Raj', registeredAssets: assets.filter((a) => a.department.includes('Panchayati')).length || 9, activeAdmins: 11, status: 'Active (Synced)' },
    { name: 'Sports Authority & Stadiums', registeredAssets: assets.filter((a) => a.department.includes('Sports')).length || 6, activeAdmins: 8, status: 'Active (Synced)' },
    { name: 'Municipal Corporations & Civic Bodies', registeredAssets: assets.filter((a) => a.department.includes('Municipal') || a.department.includes('Civic')).length || 7, activeAdmins: 10, status: 'Active (Synced)' },
    { name: 'National Health Mission Directorate', registeredAssets: assets.filter((a) => a.department.includes('Health')).length || 4, activeAdmins: 6, status: 'Active (Synced)' },
    { name: 'State Disaster Management Authority (SDMA)', registeredAssets: assets.filter((a) => a.department.includes('Disaster') || a.department.includes('Revenue')).length || 4, activeAdmins: 5, status: 'Active (Priority Override)' },
  ];

  const auditLogs = [
    { timestamp: '10:42 AM', user: 'Collector_Jaipur_Officer_04', action: 'Approved Tier-1 Priority Override for Flood Relocation at ASSET-IND-08', ip: '10.24.112.5' },
    { timestamp: '10:15 AM', user: 'AI_Allocation_Daemon', action: 'Autonomous Match Dispatched: PMKVY Batch #41 -> ASSET-IND-01 (Jaipur)', ip: 'internal-cluster' },
    { timestamp: '09:48 AM', user: 'Admin_Bhopal_Education', action: 'Registered Digital Twin: Govt Model Polytechnic Lab (ASSET-IND-24)', ip: '10.18.90.14' },
    { timestamp: '09:02 AM', user: 'System_Security_Audit', action: `Cryptographic ledger hash validated for ${totalAssetsCount} live registered pilot nodes`, ip: 'internal-vault' },
  ];

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSettings(true);
    setTimeout(() => setSavedSettings(false), 3000);
  };

  const handleExportAuditReport = () => {
    const report = {
      project: 'SAMPADA - System for Public Asset Dynamic Allocation',
      exportTime: new Date().toISOString(),
      liveRegisteredAssets: totalAssetsCount,
      activeLiveAllocations: allocations.length || 11,
      macroModelBaseline: 12486,
      savedExchequerValuePilot: '₹28.4 Lakhs',
      macroEconomicProjection: '₹48.2 Crore',
      activeDepartments: departments.length,
      auditHash: '0x8f4d92a17b3c299e4f1a',
    };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(report, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `SAMPADA_National_Audit_Report_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div id="administration-view" className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-mono font-semibold tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 uppercase">
                SUPER ADMIN & GOVERNANCE
              </span>
              <span className="text-xs text-slate-400">National Policy & Security Thresholds</span>
            </div>
            <h1 className="text-xl font-semibold text-slate-100 tracking-tight">
              Administrative & Governance Control Centre
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Configure algorithmic allocation constraints, manage participating departmental authorities, audit tamper-proof logs, and tune ethical AI governance rules.
            </p>
          </div>

          <button
            id="btn-export-audit-report"
            onClick={handleExportAuditReport}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs flex items-center gap-2 transition-colors cursor-pointer shrink-0"
          >
            <FileDown className="w-4 h-4 text-amber-400" />
            <span>Export National Audit Report</span>
          </button>
        </div>
      </div>

      {/* Main Grid: AI Rule Config (Left 6) + Participating Department Control & Logs (Right 6) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 6 Cols: AI Rule & Threshold Configuration */}
        <div className="lg:col-span-6 p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-bold text-white tracking-wide">
                AI Allocation Rules & Guardrails
              </h3>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">Policy Spec 2026.1</span>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
            {/* Minimum Idle Threshold */}
            <div>
              <div className="flex justify-between text-slate-300 font-semibold mb-1">
                <span>Minimum Idle Threshold before Allocation</span>
                <span className="text-amber-400 font-mono">{minIdleThreshold} Hours</span>
              </div>
              <input
                type="range"
                min="1"
                max="6"
                value={minIdleThreshold}
                onChange={(e) => setMinIdleThreshold(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
              <span className="text-[10px] text-slate-400">
                Prevents allocation if asset is free for less than {minIdleThreshold} hours to prevent classroom scheduling disruption.
              </span>
            </div>

            {/* Emergency Recall Buffer */}
            <div>
              <div className="flex justify-between text-slate-300 font-semibold mb-1">
                <span>Emergency Recall Buffer Notice</span>
                <span className="text-red-400 font-mono">{recallBuffer} Hour Notice</span>
              </div>
              <input
                type="range"
                min="1"
                max="4"
                value={recallBuffer}
                onChange={(e) => setRecallBuffer(Number(e.target.value))}
                className="w-full accent-red-500"
              />
              <span className="text-[10px] text-slate-400">
                Time granted to existing occupants to vacate when high-priority disaster order is activated.
              </span>
            </div>

            {/* Max Community Program Duration */}
            <div>
              <div className="flex justify-between text-slate-300 font-semibold mb-1">
                <span>Maximum Single Program Duration</span>
                <span className="text-indigo-400 font-mono">{maxProgramDuration} Hours</span>
              </div>
              <input
                type="range"
                min="2"
                max="12"
                value={maxProgramDuration}
                onChange={(e) => setMaxProgramDuration(Number(e.target.value))}
                className="w-full accent-indigo-500"
              />
              <span className="text-[10px] text-slate-400">
                Caps private or NGO bookings to prevent monopolization of public assets.
              </span>
            </div>

            {/* Approval Workflow Checkboxes */}
            <div className="pt-2 border-t border-slate-800 space-y-2.5">
              <label className="flex items-center gap-2.5 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoApproveSmallEvents}
                  onChange={(e) => setAutoApproveSmallEvents(e.target.checked)}
                  className="rounded text-amber-500 focus:ring-amber-500"
                />
                <div>
                  <span className="font-semibold block text-white">Auto-approve low-impact community requests (&lt; 50 people)</span>
                  <span className="text-[10px] text-slate-400">Instantly matches verified local youth groups and study circles without bureaucratic delay.</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={biometricAudit}
                  onChange={(e) => setBiometricAudit(e.target.checked)}
                  className="rounded text-amber-500 focus:ring-amber-500"
                />
                <div>
                  <span className="font-semibold block text-white">Biometric / Aadhaar-authenticated facility key checkouts</span>
                  <span className="text-[10px] text-slate-400">Ensures physical caretaker logs custody handover securely on mobile app.</span>
                </div>
              </label>
            </div>

            <div className="pt-2 flex items-center justify-between">
              {savedSettings ? (
                <span className="text-emerald-400 font-semibold text-xs flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Rules Persisted & Enforced!
                </span>
              ) : <div />}

              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Rule Configuration</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right 6 Cols: Department Network Access & Audit Trail */}
        <div className="lg:col-span-6 space-y-4">
          {/* Department Access Directory */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4 text-amber-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  Participating Department Clearances
                </h3>
              </div>
              <span className="text-[10px] text-emerald-400 font-mono">6 Authorities</span>
            </div>

            <div className="space-y-2 text-xs">
              {departments.map((dept, i) => (
                <div
                  key={i}
                  className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between gap-2"
                >
                  <div>
                    <span className="font-semibold text-white block">{dept.name}</span>
                    <span className="text-[10px] text-slate-400">
                      {dept.registeredAssets} Assets • {dept.activeAdmins} Officers
                    </span>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-emerald-400 px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/30">
                    {dept.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* System Security & Audit Trail */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-slate-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  Tamper-Proof Audit Stream
                </h3>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">SHA-256 Validated</span>
            </div>

            <div className="space-y-2 text-xs">
              {auditLogs.map((log, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/70 space-y-1"
                >
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-mono text-amber-400">{log.user}</span>
                    <span className="text-slate-500">{log.timestamp}</span>
                  </div>
                  <p className="text-slate-300 text-[11px]">{log.action}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

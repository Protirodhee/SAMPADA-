import React, { useState } from 'react';
import {
  Share2,
  Building,
  TrendingUp,
  DollarSign,
  Award,
  ArrowRight,
  Handshake,
  CheckCircle2,
  FileCheck,
  Zap,
  Users,
  Clock,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PublicAsset, AllocationRecord } from '../../types';

interface DepartmentNetworkViewProps {
  assets?: PublicAsset[];
  allocations?: AllocationRecord[];
}

export const DepartmentNetworkView: React.FC<DepartmentNetworkViewProps> = ({
  assets = [],
  allocations = [],
}) => {
  const [mouModalOpen, setMouModalOpen] = useState(false);
  const [mouSubmitted, setMouSubmitted] = useState(false);

  const totalAllocations = allocations.length || 11;
  const activeCorridors = 4;

  const stats = [
    { label: 'Active Cross-Agency Bookings', value: `${totalAllocations} Active`, sub: 'Across 6 pilot states', icon: Award, color: 'text-amber-400' },
    { label: 'Public Exchequer Cost Saved', value: '₹28.4 Lakhs', sub: 'Saved vs renting private commercial space', icon: DollarSign, color: 'text-emerald-400' },
    { label: 'Participating Directorates', value: '8 Depts', sub: 'Education, Sports, Health & Panchayats', icon: Building, color: 'text-cyan-400' },
    { label: 'Active Inter-Department MoUs', value: `${activeCorridors} Corridors`, sub: 'Digital protocols with auto-custody', icon: Handshake, color: 'text-purple-400' },
  ];

  const collaborations = [
    {
      sourceDept: 'School Education Directorate',
      targetDept: 'Skill Development & Entrepreneurship (PMKVY)',
      sharedAssets: 'High-School Computer Labs (After 3:30 PM - Jaipur, Delhi, Indore)',
      hoursShared: '480 Hours / Month',
      costSaved: '₹8.4 Lakhs',
      status: 'Active Protocol (SLA 99.1%)',
      impact: 'Certified 120 rural youth in basic IT without purchasing a single new computer',
      assetCode: 'ASSET-IND-01 & ASSET-IND-09',
    },
    {
      sourceDept: 'Youth Affairs & Sports Authority',
      targetDept: 'Ministry of Ayush & Health Department',
      sharedAssets: 'Indoor Sports Complexes & Synthetic Grounds (Morning Shift)',
      hoursShared: '320 Hours / Month',
      costSaved: '₹6.2 Lakhs',
      status: 'Active Protocol (SLA 98.4%)',
      impact: 'Conducted weekly morning yoga and monthly non-communicable disease screening camps',
      assetCode: 'ASSET-IND-06 & ASSET-IND-14',
    },
    {
      sourceDept: 'Panchayati Raj & Rural Development',
      targetDept: 'National Health Mission (NHM)',
      sharedAssets: 'Model Panchayat Bhavans & Community Halls (Midday Slots)',
      hoursShared: '410 Hours / Month',
      costSaved: '₹7.8 Lakhs',
      status: 'Active Protocol (SLA 97.8%)',
      impact: 'Held maternal immunization drives and diagnostic clinics across model gram panchayats',
      assetCode: 'ASSET-IND-04 & ASSET-IND-12',
    },
    {
      sourceDept: 'Revenue & District Administration',
      targetDept: 'State Disaster Management Authority (SDMA)',
      sharedAssets: 'Sub-Divisional Auditoriums & Disaster Staging Shelters',
      hoursShared: '260 Hours Standby / Drills',
      costSaved: '₹6.0 Lakhs',
      status: 'Pre-Approved Standing Order',
      impact: 'Rapid operationalization of flood relief logistics and mock drill staging nodes',
      assetCode: 'ASSET-IND-08 & ASSET-IND-16',
    },
  ];

  const handleCreateMoU = (e: React.FormEvent) => {
    e.preventDefault();
    setMouSubmitted(true);
    try {
      confetti({ particleCount: 60, spread: 60 });
    } catch {}
    setTimeout(() => {
      setMouSubmitted(false);
      setMouModalOpen(false);
    }, 2000);
  };

  return (
    <div id="department-network-view" className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-mono font-semibold tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 uppercase">
                COOPERATIVE GOVERNANCE
              </span>
              <span className="text-xs text-slate-400">Breaking Administrative Silos</span>
            </div>
            <h1 className="text-xl font-semibold text-slate-100 tracking-tight">
              Inter-Department Public Asset Exchange Network
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
              India’s ministries and directorates frequently operate within strict bureaucratic silos. SAMPADA creates a seamless, accountable digital clearinghouse for multi-agency resource sharing with automated custody tracking.
            </p>
          </div>

          <button
            id="btn-initiate-mou"
            onClick={() => setMouModalOpen(true)}
            className="px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-2 transition-colors cursor-pointer shrink-0"
          >
            <Handshake className="w-4 h-4 text-slate-950" />
            <span>Initiate Cross-Department MoU</span>
          </button>
        </div>
      </div>

      {/* High-Level Impact KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        {stats.map((s, idx) => {
          const Icon = s.icon;
          return (
            <div key={idx} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 shadow-md">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider">{s.label}</span>
                <Icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <div className={`text-2xl font-extrabold ${s.color}`}>{s.value}</div>
              <p className="text-[10px] text-slate-400 mt-1">{s.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Active Inter-Department Sharing Alliances */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Active Multi-Agency Infrastructure Corridors
          </h3>
          <span className="text-[10px] text-slate-400 font-mono">Asset Custody &amp; Operational Monitoring</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {collaborations.map((collab, i) => (
            <div
              key={i}
              className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between space-y-3 shadow-xl"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-950 text-emerald-400 border border-emerald-500/40">
                    {collab.status}
                  </span>
                  <span className="text-xs font-mono font-bold text-amber-400">
                    Savings: {collab.costSaved}
                  </span>
                </div>

                {/* Transfer Pipeline */}
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="font-semibold text-white">{collab.sourceDept}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-amber-500 shrink-0 mx-2" />
                    <span className="font-semibold text-white">{collab.targetDept}</span>
                  </div>
                  <p className="text-[11px] text-indigo-300">
                    Resource: {collab.sharedAssets}
                  </p>
                </div>

                <div className="mt-3 text-xs text-slate-300 leading-relaxed">
                  <strong className="text-slate-400 block text-[10px] uppercase font-semibold mb-0.5">
                    Civic Impact Dividend:
                  </strong>
                  {collab.impact}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>Cumulative Hours: <strong className="text-white">{collab.hoursShared}</strong></span>
                <button
                  onClick={() => alert(`Reviewing SLA terms for ${collab.sourceDept} ⇄ ${collab.targetDept}`)}
                  className="text-amber-400 hover:underline font-semibold"
                >
                  View Custody SLA &rarr;
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MoU Modal */}
      {mouModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="max-w-lg w-full p-6 rounded-2xl bg-[#091129] border border-amber-500 shadow-2xl text-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Handshake className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-base text-white">
                  Initiate Inter-Department Sharing MoU
                </h3>
              </div>
              <button
                onClick={() => setMouModalOpen(false)}
                className="text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            {mouSubmitted ? (
              <div className="p-6 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
                <h4 className="font-bold text-base text-white">Memorandum Draft Dispatched</h4>
                <p className="text-xs text-slate-300">
                  Automated digital signatures requested from Principal Secretaries of both directorates via e-Office gateway.
                </p>
              </div>
            ) : (
              <form onSubmit={handleCreateMoU} className="space-y-3 text-xs">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">
                    Providing Department (Asset Custodian)
                  </label>
                  <select className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white">
                    <option>Directorate of Secondary Education</option>
                    <option>Panchayati Raj Department</option>
                    <option>Sports & Youth Affairs Authority</option>
                    <option>Municipal Corporation Services</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">
                    Requesting Department (User Agency)
                  </label>
                  <select className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white">
                    <option>Skill Development & PMKVY Mission</option>
                    <option>National Health Mission (NHM)</option>
                    <option>Social Welfare Department</option>
                    <option>State Disaster Management Authority</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">
                    Weekly Shared Window
                  </label>
                  <input
                    type="text"
                    defaultValue="Mon-Fri 04:00 PM to 08:00 PM & Sat All Day"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setMouModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
                  >
                    Generate & Dispatch MoU
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

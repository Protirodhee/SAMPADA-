import React, { useState, useMemo } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Search,
  Filter,
  Eye,
  PlusCircle,
  Compass,
  MapPin,
  RefreshCw,
  Activity,
  Layers,
} from 'lucide-react';
import { PublicAsset, ActivityNotification, AllocationRecord } from '../../types';
import { calculateDistrictDemandIntelligence } from '../../services/demandIntelligenceEngine';
import { IndiaMap } from '../common/IndiaMap';

interface OverviewDashboardProps {
  assets: PublicAsset[];
  activityFeed: ActivityNotification[];
  onSelectAsset: (asset: PublicAsset) => void;
  onNavigate: (page: string) => void;
  allocations?: AllocationRecord[];
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  assets,
  activityFeed,
  onSelectAsset,
  onNavigate,
  allocations = [],
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [districtFilter, setDistrictFilter] = useState<string>('All');
  const [showMap, setShowMap] = useState(false);

  // 1. Precise Grounded Operational Metrics
  const registeredAssetsCount = assets.length;
  const currentlyInUseCount = assets.filter(
    (a) => a.status === 'Active' || a.status === 'Occupied'
  ).length;
  const availableWindowsCount = assets.filter(
    (a) => a.status === 'Idle' || a.status === 'Reserved'
  ).length;
  const activeAllocationsCount = allocations.filter(
    (a) => a.allocationStatus === 'Active'
  ).length;

  // 2. Calculate Real-time Demand Intelligence for Infrastructure Pressure
  const demandSummary = useMemo(() => {
    return calculateDistrictDemandIntelligence({
      assets,
      allocations,
      reallocationHistory: [],
      activityFeed,
      isEmergencyActive: false,
    });
  }, [assets, allocations, activityFeed]);

  // Unique districts for filtering
  const districts = useMemo(() => {
    const list = Array.from(new Set(assets.map((a) => a.district).filter(Boolean)));
    return ['All', ...list];
  }, [assets]);

  // Filtered Assets for Utilization Table
  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      const matchesSearch =
        asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.district.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.type.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === 'All' || asset.status === statusFilter;

      const matchesDistrict =
        districtFilter === 'All' || asset.district === districtFilter;

      return matchesSearch && matchesStatus && matchesDistrict;
    });
  }, [assets, searchTerm, statusFilter, districtFilter]);

  // Helper for Status Badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Active':
      case 'Occupied':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-300">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mr-1.5" />
            In Use
          </span>
        );
      case 'Idle':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mr-1.5" />
            Available
          </span>
        );
      case 'Emergency Reserved':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-red-50 text-red-800 border border-red-300">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600 mr-1.5" />
            Emergency
          </span>
        );
      case 'Maintenance':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-stone-100 text-slate-700 border border-stone-300">
            <span className="w-1.5 h-1.5 rounded-full bg-stone-500 mr-1.5" />
            Maintenance
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-blue-50 text-blue-800 border border-blue-300">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mr-1.5" />
            {status}
          </span>
        );
    }
  };

  return (
    <div id="overview-dashboard-view" className="space-y-6">
      {/* 1. Header Section */}
      <div className="bg-white border border-stone-200 rounded-lg p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 font-display">
                PUBLIC INFRASTRUCTURE OPERATIONS
              </h1>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium tracking-wide uppercase bg-stone-100 text-slate-700 border border-stone-200">
                LIVE PILOT DATA
              </span>
            </div>
            <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">
              Live overview of registered assets, utilization, allocations and availability across the monitored pilot network.
            </p>
            <div className="flex items-center gap-4 mt-2 text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                Registry Status: <strong className="text-slate-700 font-semibold">Active Pilot (42 Assets)</strong>
              </span>
              <span>•</span>
              <span>Last synchronized: Just now</span>
              <span>•</span>
              <span className="text-slate-600">Registry synchronized</span>
            </div>
          </div>

          {/* Primary Administrative Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              id="btn-overview-new-allocation"
              onClick={() => onNavigate('allocation')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ New Allocation</span>
            </button>
            <button
              id="btn-overview-view-registry"
              onClick={() => onNavigate('explorer')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-white hover:bg-stone-50 text-slate-800 border border-stone-300 text-xs font-medium transition-colors"
            >
              <Compass className="w-4 h-4 text-slate-600" />
              <span>View Registry</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Compact Operational Metrics Bar (Flatter Institutional Layout) */}
      <div className="bg-white border border-stone-200 rounded-lg overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-stone-200">
          {/* Metric 1: REGISTERED ASSETS */}
          <div id="metric-registered-assets" className="p-4 sm:p-5">
            <div className="text-3xl font-bold font-mono text-slate-900 tracking-tight">
              {registeredAssetsCount}
            </div>
            <div className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-700">
              REGISTERED ASSETS
            </div>
            <div className="mt-0.5 text-xs text-slate-500">
              Pilot network
            </div>
          </div>

          {/* Metric 2: CURRENTLY IN USE */}
          <div id="metric-currently-in-use" className="p-4 sm:p-5">
            <div className="text-3xl font-bold font-mono text-slate-900 tracking-tight">
              {currentlyInUseCount}
            </div>
            <div className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-700">
              CURRENTLY IN USE
            </div>
            <div className="mt-0.5 text-xs text-slate-500">
              {((currentlyInUseCount / registeredAssetsCount) * 100).toFixed(0)}% occupancy
            </div>
          </div>

          {/* Metric 3: AVAILABLE WINDOWS */}
          <div id="metric-available-windows" className="p-4 sm:p-5">
            <div className="text-3xl font-bold font-mono text-slate-900 tracking-tight">
              {availableWindowsCount}
            </div>
            <div className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-700">
              AVAILABLE WINDOWS
            </div>
            <div className="mt-0.5 text-xs text-slate-500">
              Available for allocation
            </div>
          </div>

          {/* Metric 4: ACTIVE ALLOCATIONS */}
          <div id="metric-active-allocations" className="p-4 sm:p-5">
            <div className="text-3xl font-bold font-mono text-slate-900 tracking-tight">
              {activeAllocationsCount}
            </div>
            <div className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-700">
              ACTIVE ALLOCATIONS
            </div>
            <div className="mt-0.5 text-xs text-slate-500">
              Current bookings
            </div>
          </div>
        </div>
      </div>

      {/* 3. Main Content: ASSET UTILIZATION TABLE & INFRASTRUCTURE PRESSURE */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left 2 Cols: ASSET UTILIZATION TABLE */}
        <div className="xl:col-span-2 space-y-4">
          <div className="bg-white border border-stone-200 rounded-lg p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-200">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold tracking-tight text-slate-900 uppercase">
                    Asset Utilization & Status Registry
                  </h2>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-stone-100 text-slate-600 border border-stone-200 uppercase">
                    DERIVED METRIC
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Showing {filteredAssets.length} of {assets.length} monitored assets
                </p>
              </div>

              {/* Table Controls */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Filter by name, district..."
                    className="pl-8 pr-3 py-1 text-xs rounded-md bg-stone-50 border border-stone-300 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-amber-600 w-44 sm:w-48"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="py-1 px-2 text-xs rounded-md bg-stone-50 border border-stone-300 text-slate-700 focus:outline-none focus:border-amber-600"
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">In Use</option>
                  <option value="Idle">Available</option>
                  <option value="Occupied">Occupied</option>
                  <option value="Emergency Reserved">Emergency</option>
                  <option value="Maintenance">Maintenance</option>
                </select>

                <select
                  value={districtFilter}
                  onChange={(e) => setDistrictFilter(e.target.value)}
                  className="py-1 px-2 text-xs rounded-md bg-stone-50 border border-stone-300 text-slate-700 focus:outline-none focus:border-amber-600"
                >
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d === 'All' ? 'All Districts' : d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto mt-2">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-stone-200 text-[11px] font-semibold text-slate-600 uppercase tracking-wider bg-stone-50/75">
                    <th className="py-2.5 px-3">Asset</th>
                    <th className="py-2.5 px-3">District</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Utilization</th>
                    <th className="py-2.5 px-3">Next Available</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-slate-800">
                  {(filteredAssets || []).slice(0, 12).map((asset) => (
                    <tr
                      key={asset.id}
                      className="hover:bg-stone-50/80 transition-colors group"
                    >
                      <td className="py-2.5 px-3 font-medium text-slate-900">
                        <div className="truncate max-w-[180px] font-semibold">
                          {asset.name}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {asset.id} • Cap: {asset.capacity}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">
                        <div className="truncate max-w-[120px]">{asset.district}</div>
                        <div className="text-[10px] text-slate-500">{asset.state}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-medium bg-stone-100 text-slate-700 border border-stone-200">
                          {asset.type}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        {getStatusBadge(asset.status)}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-stone-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                asset.utilizationScore >= 75
                                  ? 'bg-amber-600'
                                  : asset.utilizationScore >= 40
                                  ? 'bg-blue-600'
                                  : 'bg-emerald-600'
                              }`}
                              style={{ width: `${Math.min(100, asset.utilizationScore)}%` }}
                            />
                          </div>
                          <span className="font-mono text-[11px] font-medium text-slate-700">
                            {asset.utilizationScore}%
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 text-[11px]">
                        {asset.upcomingAvailability?.nextIdleSlot || 'Immediate'}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          onClick={() => onSelectAsset(asset)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium text-slate-700 bg-stone-100 hover:bg-stone-200 border border-stone-200 transition-colors"
                          title="Inspect Asset Digital Twin"
                        >
                          <Eye className="w-3 h-3 text-slate-500" />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredAssets.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="py-8 text-center text-slate-500 text-xs"
                      >
                        No assets matched the current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="mt-3 pt-3 border-t border-stone-200 flex items-center justify-between text-xs text-slate-500">
              <span>
                Displaying 1-{Math.min(12, filteredAssets.length)} of {filteredAssets.length} assets
              </span>
              <button
                onClick={() => onNavigate('explorer')}
                className="text-amber-700 hover:text-amber-800 font-medium inline-flex items-center gap-1"
              >
                <span>Open full Asset Registry</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right 1 Col: INFRASTRUCTURE PRESSURE & OPERATIONS FEED */}
        <div className="space-y-6">
          {/* Infrastructure Pressure Box */}
          <div
            id="overview-infrastructure-pressure"
            className="bg-white border border-stone-200 rounded-lg p-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Infrastructure Pressure
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Real-time demand vs. available capacity
                </p>
              </div>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-stone-100 text-slate-600 border border-stone-200 uppercase">
                DERIVED METRIC
              </span>
            </div>

            <div className="mt-3 space-y-3">
              {(demandSummary?.districts || demandSummary?.districtModels || []).slice(0, 6).map((item) => {
                const interpretation = item.gapInterpretation || item.gapScoreInterpretation;
                const isHighGap = interpretation === 'Critical Gap' || interpretation === 'High Gap';
                return (
                  <div
                    key={item.district}
                    className="p-2.5 rounded-md bg-stone-50 border border-stone-200 text-xs"
                  >
                    <div className="flex items-center justify-between font-medium">
                      <span className="font-semibold text-slate-900">
                        {item.district}
                      </span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                          isHighGap
                            ? 'bg-red-50 text-red-800 border border-red-200'
                            : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        {interpretation}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-stone-200 text-[11px] text-slate-600">
                      <div>
                        <span className="text-slate-500">Demand:</span>{' '}
                        <strong className="text-slate-800 font-mono">
                          {item.totalRequestedCapacity} seats
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-500">Gap Score:</span>{' '}
                        <strong className="text-slate-800 font-mono">
                          {item.infrastructureGapScore}/100
                        </strong>
                      </div>
                    </div>

                    <div className="mt-1.5 text-[10px] text-slate-500 truncate">
                      Idle buffer: {item.totalIdleCapacity} capacity ({item.idleAssetsCount} assets)
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-stone-200 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">Demand Model v1.2</span>
              <button
                onClick={() => onNavigate('demand')}
                className="text-xs text-amber-700 hover:text-amber-800 font-medium inline-flex items-center gap-1"
              >
                <span>Demand Intelligence details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Operational Activity Stream */}
          <div className="bg-white border border-stone-200 rounded-lg p-5">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Operational Activity Feed
              </h3>
              <span className="text-[10px] text-slate-500 font-mono">LIVE LOG</span>
            </div>

            <div className="mt-3 space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {(activityFeed || []).slice(0, 5).map((log) => (
                <div
                  key={log.id}
                  className="p-2 rounded bg-stone-50 border border-stone-200 text-xs"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-800 truncate max-w-[180px]">
                      {log.title}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {log.timestamp || log.time}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1 leading-snug">
                    {log.description || log.message}
                  </p>
                  {log.assetName && (
                    <div className="mt-1 text-[10px] text-amber-700 font-medium font-mono">
                      Target: {log.assetName}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Spatial View Toggle & Distribution Preview */}
      <div className="bg-white border border-stone-200 rounded-lg p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-200">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Spatial Distribution & Geographic Clustering
              </h3>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-stone-100 text-slate-600 border border-stone-200 uppercase">
                GIS VIEW
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              42 verified public assets mapped across major municipal jurisdictions
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowMap(!showMap)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-medium border border-stone-300 transition-colors"
            >
              <Layers className="w-3.5 h-3.5 text-slate-500" />
              <span>{showMap ? 'Hide Map Preview' : 'Show Map Preview'}</span>
            </button>
            <button
              onClick={() => onNavigate('demand')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-stone-50 text-slate-700 text-xs font-medium border border-stone-300 transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-amber-600" />
              <span>Open Spatial Planning</span>
            </button>
          </div>
        </div>

        {showMap && (
          <div className="mt-4 pt-2">
            <IndiaMap
              assets={assets}
              onSelectAsset={onSelectAsset}
              selectedAsset={null}
            />
          </div>
        )}
      </div>
    </div>
  );
};

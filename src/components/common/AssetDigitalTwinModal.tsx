import React, { useState, useMemo } from 'react';
import {
  X,
  Building,
  MapPin,
  Users,
  Cpu,
  Wifi,
  Zap,
  Shield,
  Calendar,
  Clock,
  Phone,
  AlertCircle,
  AlertTriangle,
  TrendingUp,
  Sparkles,
  CheckCircle2,
  Car,
  Accessibility,
  Droplet,
  ArrowRight,
  RefreshCw,
  BarChart2,
  FileText,
  Layers,
  Info,
  History,
  Check,
  ChevronRight,
  DollarSign,
  Compass,
} from 'lucide-react';
import {
  PublicAsset,
  AllocationRecord,
  ReallocationHistoryItem,
  ActivityNotification,
  ResourceStatus,
} from '../../types';
import {
  calculateAssetIntelligence,
  AssetIntelligenceModel,
  AssetRiskFlag,
} from '../../services/assetIntelligenceEngine';
import { explainAssetIntelligenceClient } from '../../services/geminiService';

interface AssetDigitalTwinModalProps {
  asset: PublicAsset | null;
  assets: PublicAsset[];
  allocations: AllocationRecord[];
  reallocationHistory: ReallocationHistoryItem[];
  activityFeed?: ActivityNotification[];
  isEmergencyActive: boolean;
  onClose: () => void;
  onRequestAllocation: (asset: PublicAsset) => void;
  onUpdateAssetStatus?: (assetId: string, newStatus: ResourceStatus) => void;
}

type TwinTab = 'overview' | 'ledger' | 'intelligence' | 'demand_recall' | 'gemini_brief';

export const AssetDigitalTwinModal: React.FC<AssetDigitalTwinModalProps> = ({
  asset,
  assets,
  allocations,
  reallocationHistory,
  activityFeed = [],
  isEmergencyActive,
  onClose,
  onRequestAllocation,
  onUpdateAssetStatus,
}) => {
  const [activeTab, setActiveTab] = useState<TwinTab>('overview');
  const [geminiLang, setGeminiLang] = useState<'EN' | 'HI' | 'HING'>('EN');
  const [geminiExplanation, setGeminiExplanation] = useState<string | null>(null);
  const [isGeminiLoading, setIsGeminiLoading] = useState<boolean>(false);
  const [geminiError, setGeminiError] = useState<string | null>(null);

  // 1. Live Asset Synchronization: Find latest record in master registry
  const currentAsset = useMemo(() => {
    if (!asset) return null;
    return assets.find((a) => a.id === asset.id) || asset;
  }, [assets, asset]);

  // 2. Authoritative Asset Intelligence Engine integration
  const assetIntelligence: AssetIntelligenceModel | null = useMemo(() => {
    if (!currentAsset) return null;
    return calculateAssetIntelligence(currentAsset, {
      assets,
      allocations,
      reallocationHistory,
      activityFeed,
      isEmergencyActive,
    });
  }, [currentAsset, assets, allocations, reallocationHistory, activityFeed, isEmergencyActive]);

  // 3. Live Booking / Occupancy Ledger derived from live allocations
  const assetAllocations = useMemo(() => {
    if (!currentAsset) return [];
    return allocations.filter((a) => a.resourceId === currentAsset.id);
  }, [allocations, currentAsset]);

  const activeBookings = useMemo(() => {
    return assetAllocations.filter((a) => a.allocationStatus === 'Active');
  }, [assetAllocations]);

  const pastOrReallocatedBookings = useMemo(() => {
    return assetAllocations.filter((a) => a.allocationStatus !== 'Active');
  }, [assetAllocations]);

  // 4. Live Availability calculation
  const currentOccupancyStatus = useMemo(() => {
    if (!currentAsset) return { isOccupied: false, label: 'Free', details: 'Available for immediate allocation' };
    if (activeBookings.length > 0) {
      const primary = activeBookings[0];
      return {
        isOccupied: true,
        label: 'Occupied',
        details: `Reserved for ${primary.department} (${primary.startTime}${primary.endTime ? ` - ${primary.endTime}` : ''})`,
      };
    }
    if (currentAsset.status === 'Idle') {
      return {
        isOccupied: false,
        label: 'Idle & Available',
        details: 'Zero active bookings. Shovel-ready for immediate activation.',
      };
    }
    if (currentAsset.status === 'Emergency Reserved') {
      return {
        isOccupied: true,
        label: 'Emergency Standby',
        details: 'Reserved for disaster mobilization and civil protection.',
      };
    }
    return {
      isOccupied: false,
      label: currentAsset.status,
      details: 'Registered in active inventory without concurrent bookings.',
    };
  }, [currentAsset, activeBookings]);

  // 5. Smart Recall / Reallocation History for this specific asset
  const assetReallocations = useMemo(() => {
    if (!currentAsset) return [];
    return reallocationHistory.filter(
      (h) => h.originalResourceId === currentAsset.id || h.replacementResourceId === currentAsset.id
    );
  }, [reallocationHistory, currentAsset]);

  // 6. Gemini live analysis handler
  const handleRunGeminiAnalysis = async () => {
    if (!assetIntelligence) return;
    setIsGeminiLoading(true);
    setGeminiError(null);
    try {
      const res = await explainAssetIntelligenceClient({
        assetIntelligence,
        language: geminiLang,
      });
      if (res.success && res.explanation) {
        setGeminiExplanation(res.explanation);
      } else {
        setGeminiError(res.error || 'Gemini service is temporarily unavailable. Displaying deterministic insights.');
      }
    } catch (err: any) {
      setGeminiError('Network error connecting to Gemini AI service. Core SAMPADA systems remain operational.');
    } finally {
      setIsGeminiLoading(false);
    }
  };

  if (!currentAsset || !assetIntelligence) return null;

  return (
    <div
      id="asset-digital-twin-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-5xl max-h-[94vh] flex flex-col rounded-xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden text-slate-100">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-slate-800 text-amber-400 border border-slate-700">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-mono font-semibold tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 uppercase">
                  DIGITAL TWIN • {currentAsset.id}
                </span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${assetIntelligence.utilizationHealthColor.badge}`}>
                  ● HEALTH: {assetIntelligence.utilizationHealth.toUpperCase()}
                </span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                  currentOccupancyStatus.isOccupied
                    ? 'bg-amber-950/40 text-amber-300 border border-amber-500/30'
                    : 'bg-emerald-950/40 text-emerald-300 border border-emerald-500/30'
                }`}>
                  {currentOccupancyStatus.isOccupied ? '● OCCUPIED' : '● AVAILABLE'}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-semibold text-slate-100 mt-0.5 flex items-center gap-2">
                <span>{currentAsset.name}</span>
                <span className="text-xs font-normal text-slate-400 hidden sm:inline">
                  ({currentAsset.district}, {currentAsset.state})
                </span>
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onUpdateAssetStatus && (
              <div className="hidden sm:flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-lg p-1 text-[11px]">
                <span className="text-slate-400 px-1 font-mono">Status:</span>
                {(['Idle', 'Active', 'Reserved'] as ResourceStatus[]).map((st) => (
                  <button
                    key={st}
                    onClick={() => onUpdateAssetStatus(currentAsset.id, st)}
                    className={`px-2 py-0.5 rounded font-medium transition-colors ${
                      currentAsset.status === st
                        ? 'bg-amber-500 text-slate-950 font-semibold'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`}
                    title={`Set status to ${st}`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            )}

            <button
              id="btn-close-digital-twin-modal"
              onClick={onClose}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              title="Close Profile"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Live Emergency Mode Banner (When isEmergencyActive === true) */}
        {isEmergencyActive && (
          <div className="px-5 py-2.5 bg-slate-950 border-b border-red-800 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 text-red-300">
              <Shield className="w-4 h-4 text-red-400 flex-shrink-0" />
              <div>
                <span className="font-semibold text-red-200 uppercase tracking-wider">
                  Disaster Emergency Protocol Active:
                </span>{' '}
                <span className="text-red-300">
                  {currentAsset.emergencySuitability.isShelterReady
                    ? `Designated Tier-1 Disaster Shelter (${currentAsset.emergencySuitability.maxEmergencyCapacity} beds) • Priority Allocation Eligible`
                    : 'Secondary Logistics & Administrative Node'}
                </span>
              </div>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-900 text-white font-bold border border-red-500/50 uppercase">
              STATUTORY OVERRIDE
            </span>
          </div>
        )}

        {/* Top Intelligence Ribbon (Always Visible) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 px-5 py-3 bg-[#070e24] border-b border-slate-800 text-xs">
          <div className="p-2 rounded-lg bg-slate-900/70 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Live Occupancy</span>
            <div className="font-bold text-white flex items-center gap-1.5 mt-0.5 truncate">
              <span className={`w-2 h-2 rounded-full ${currentOccupancyStatus.isOccupied ? 'bg-amber-400' : 'bg-emerald-400'}`} />
              <span className="truncate">{currentOccupancyStatus.label}</span>
            </div>
            <span className="text-[10px] text-slate-400 truncate block">
              {activeBookings.length} active allocation{activeBookings.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="p-2 rounded-lg bg-slate-900/70 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Idle Cost Exposure</span>
            <div className="font-bold text-amber-400 mt-0.5">
              {assetIntelligence.exposureFormatted}
            </div>
            <span className="text-[10px] text-slate-400 truncate block">
              AMC: ₹{(currentAsset.annualMaintenanceCost / 100000).toFixed(1)}L ({assetIntelligence.idlePercentage}% idle)
            </span>
          </div>

          <div className="p-2 rounded-lg bg-slate-900/70 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Activation Potential</span>
            <div className="font-bold text-emerald-400 mt-0.5 flex items-center gap-1">
              <span>{assetIntelligence.activationOpportunityScore} / 100</span>
              <span className="text-[10px] font-normal text-slate-400">({assetIntelligence.activationOpportunityCategory.split(' ')[0]})</span>
            </div>
            <span className="text-[10px] text-slate-400 truncate block">
              District Gap: {assetIntelligence.districtGapScore}/100
            </span>
          </div>

          <div className="p-2 rounded-lg bg-slate-900/70 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Predictive Pressure</span>
            <div className="font-bold text-indigo-300 mt-0.5 flex items-center gap-1">
              <span>{assetIntelligence.futurePressureScore} / 100</span>
              <span className="text-[10px] font-normal text-slate-400">({assetIntelligence.futurePressureCategory.split(' ')[0]})</span>
            </div>
            <span className="text-[10px] text-slate-400 truncate block">
              Facility: {assetIntelligence.facilityAlignment}
            </span>
          </div>
        </div>

        {/* Modular Navigation Tabs */}
        <div className="flex items-center gap-1 px-5 border-b border-slate-800 bg-[#060b1c] overflow-x-auto text-xs">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-1.5 px-3 py-2.5 border-b-2 font-semibold transition-all whitespace-nowrap ${
              activeTab === 'overview'
                ? 'border-amber-400 text-amber-300 bg-amber-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Overview & Utilization</span>
          </button>

          <button
            onClick={() => setActiveTab('ledger')}
            className={`flex items-center gap-1.5 px-3 py-2.5 border-b-2 font-semibold transition-all whitespace-nowrap ${
              activeTab === 'ledger'
                ? 'border-amber-400 text-amber-300 bg-amber-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Live Bookings Ledger</span>
            <span className={`ml-1 text-[10px] px-1.5 py-0.2 rounded-full ${
              activeBookings.length > 0 ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-400'
            }`}>
              {assetAllocations.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('intelligence')}
            className={`flex items-center gap-1.5 px-3 py-2.5 border-b-2 font-semibold transition-all whitespace-nowrap ${
              activeTab === 'intelligence'
                ? 'border-amber-400 text-amber-300 bg-amber-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>Asset Intelligence & Risks</span>
            {assetIntelligence.riskFlags.length > 0 && (
              <span className="ml-1 text-[10px] px-1.5 py-0.2 rounded-full bg-red-950 text-red-300 font-bold border border-red-500/40">
                {assetIntelligence.riskFlags.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('demand_recall')}
            className={`flex items-center gap-1.5 px-3 py-2.5 border-b-2 font-semibold transition-all whitespace-nowrap ${
              activeTab === 'demand_recall'
                ? 'border-amber-400 text-amber-300 bg-amber-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>District Demand & Recalls</span>
            {assetReallocations.length > 0 && (
              <span className="ml-1 text-[10px] px-1.5 py-0.2 rounded-full bg-purple-950 text-purple-300 font-bold border border-purple-500/40">
                {assetReallocations.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('gemini_brief')}
            className={`flex items-center gap-1.5 px-3 py-2.5 border-b-2 font-semibold transition-all whitespace-nowrap ${
              activeTab === 'gemini_brief'
                ? 'border-purple-400 text-purple-300 bg-purple-500/10'
                : 'border-transparent text-purple-400/80 hover:text-purple-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>AI Executive Briefing</span>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          
          {/* TAB 1: OVERVIEW & UTILIZATION */}
          {activeTab === 'overview' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                {/* Visual Image & Physical Location */}
                <div className="md:col-span-5 relative rounded-xl overflow-hidden border border-slate-800 group h-52 md:h-auto">
                  <img
                    src={currentAsset.imageUrl}
                    alt={currentAsset.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-black/60 backdrop-blur-md text-amber-400 border border-white/10 uppercase">
                      {currentAsset.type}
                    </span>
                    <p className="text-xs text-white font-medium flex items-center gap-1 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-amber-500" />
                      {currentAsset.location}
                    </p>
                    <p className="text-[11px] text-slate-300">
                      {currentAsset.district}, {currentAsset.state} • Lat: {currentAsset.lat.toFixed(4)}, Lng: {currentAsset.lng.toFixed(4)}
                    </p>
                  </div>
                </div>

                {/* Core Specifications & Live Status */}
                <div className="md:col-span-7 flex flex-col justify-between space-y-3.5">
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Idle Rate</span>
                      <div className="text-xl font-extrabold text-emerald-400 mt-1">
                        {currentAsset.idleScore}%
                      </div>
                      <span className="text-[10px] text-slate-400">Effective: {assetIntelligence.idlePercentage}%</span>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Utilization</span>
                      <div className="text-xl font-extrabold text-amber-400 mt-1">
                        {currentAsset.utilizationScore}%
                      </div>
                      <span className="text-[10px] text-slate-400">Current baseline</span>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Capacity</span>
                      <div className="text-xl font-extrabold text-white mt-1">
                        {currentAsset.capacity}
                      </div>
                      <span className="text-[10px] text-slate-400">{currentAsset.areaSqFt?.toLocaleString() || currentAsset.builtUpAreaSqFt?.toLocaleString()} sq.ft</span>
                    </div>
                  </div>

                  {/* Calculated Action Recommendation Ribbon */}
                  <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-1.5 text-amber-400 font-semibold">
                        <Sparkles className="w-4 h-4 text-amber-400" />
                        <span>Prescriptive Administrative Action</span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-semibold">
                        +{assetIntelligence.recommendedAction.projectedUtilizationGainPercent}% Projected Gain
                      </span>
                    </div>
                    <p className="text-slate-100 font-semibold text-xs">
                      {assetIntelligence.recommendedAction.primaryAction}
                    </p>
                    <p className="text-slate-400 text-[11px] leading-relaxed mt-0.5">
                      {assetIntelligence.recommendedAction.rationale}
                    </p>
                  </div>

                  {/* Department & Fiscal Overview */}
                  <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                        Department Owner
                      </span>
                      <span className="font-semibold text-slate-200 mt-0.5 block truncate">
                        {currentAsset.department}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                        Annual Upkeep & Exposure
                      </span>
                      <span className="font-semibold text-amber-400 mt-0.5 block">
                        ₹{(currentAsset.annualMaintenanceCost / 100000).toFixed(1)}L / year (Exposure: {assetIntelligence.exposureFormatted})
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Weekly Utilization & Availability Schedule */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* 7-Day Registered Utilization Chart */}
                <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-amber-500" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                        7-Day Utilization Pattern
                      </h4>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                      Baseline Registered Profile
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mb-3">
                    Calibrated sensor baseline profile. Real-time active bookings are managed via the Live Ledger.
                  </p>

                  <div className="flex items-end justify-between h-24 pt-2 gap-2">
                    {currentAsset.utilizationHistory.map((item) => (
                      <div key={item.day} className="flex-1 flex flex-col items-center gap-1">
                        <div className="w-full bg-slate-800 rounded-t overflow-hidden h-16 flex items-end">
                          <div
                            style={{ height: `${Math.max(item.utilization, 6)}%` }}
                            className={`w-full rounded-t transition-all duration-500 ${
                              item.utilization > 60
                                ? 'bg-amber-500'
                                : item.utilization > 20
                                ? 'bg-blue-500'
                                : 'bg-emerald-500'
                            }`}
                            title={`${item.day}: ${item.utilization}%`}
                          />
                        </div>
                        <span className="text-[10px] text-slate-400 font-medium">{item.day}</span>
                        <span className="text-[9px] text-slate-400 font-mono">{item.utilization}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Live Availability & Next Idle Window */}
                <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-indigo-400" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                        Live Availability & Windows
                      </h4>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                      currentOccupancyStatus.isOccupied
                        ? 'bg-amber-950 text-amber-300 border-amber-500/30'
                        : 'bg-emerald-950 text-emerald-300 border-emerald-500/30'
                    }`}>
                      {currentOccupancyStatus.isOccupied ? 'Currently Allocated' : 'Immediate Free Slot'}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">Real-Time Operational Status:</span>
                      <p className="font-semibold text-slate-200 mt-0.5 flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${currentOccupancyStatus.isOccupied ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                        <span>{currentOccupancyStatus.details}</span>
                      </p>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 flex items-center justify-between">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Registered Baseline Idle (Next 48h):</span>
                        <span className="font-bold text-white text-sm">
                          {currentAsset.upcomingAvailability?.predictedIdleHoursNext48h ?? 24} Hours
                        </span>
                        <span className="text-[10px] text-slate-500 block font-mono">
                          (Baseline sensor calibration)
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-400 block text-[10px]">Predictive Pressure Category:</span>
                        <span className="font-bold text-indigo-300 text-sm">
                          {assetIntelligence.futurePressureCategory}
                        </span>
                        <span className="text-[10px] text-slate-500 block font-mono">
                          Score: {assetIntelligence.futurePressureScore}/100
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Physical Facilities Matrix */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-2.5 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500" />
                  Verified Physical Facilities & Infrastructure
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className={`p-2.5 rounded-lg border flex items-center gap-2 ${
                    currentAsset.facilities.electricity ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-slate-950 border-slate-900 text-slate-500'
                  }`}>
                    <Zap className={`w-4 h-4 ${currentAsset.facilities.electricity ? 'text-amber-400' : 'text-slate-600'}`} />
                    <span>3-Phase Power</span>
                  </div>

                  <div className={`p-2.5 rounded-lg border flex items-center gap-2 ${
                    currentAsset.facilities.internet ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-slate-950 border-slate-900 text-slate-500'
                  }`}>
                    <Wifi className={`w-4 h-4 ${currentAsset.facilities.internet ? 'text-blue-400' : 'text-slate-600'}`} />
                    <span>Optical Fibre</span>
                  </div>

                  <div className={`p-2.5 rounded-lg border flex items-center gap-2 ${
                    currentAsset.facilities.computers > 0 ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-slate-950 border-slate-900 text-slate-500'
                  }`}>
                    <Cpu className={`w-4 h-4 ${currentAsset.facilities.computers > 0 ? 'text-indigo-400' : 'text-slate-600'}`} />
                    <span>{currentAsset.facilities.computers} PC Desktops</span>
                  </div>

                  <div className={`p-2.5 rounded-lg border flex items-center gap-2 ${
                    currentAsset.facilities.airConditioned ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-slate-950 border-slate-900 text-slate-500'
                  }`}>
                    <Building className={`w-4 h-4 ${currentAsset.facilities.airConditioned ? 'text-cyan-400' : 'text-slate-600'}`} />
                    <span>Air Conditioned</span>
                  </div>

                  <div className={`p-2.5 rounded-lg border flex items-center gap-2 ${
                    currentAsset.facilities.wheelchairAccessible ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-slate-950 border-slate-900 text-slate-500'
                  }`}>
                    <Accessibility className={`w-4 h-4 ${currentAsset.facilities.wheelchairAccessible ? 'text-emerald-400' : 'text-slate-600'}`} />
                    <span>Accessible Ramps</span>
                  </div>

                  <div className={`p-2.5 rounded-lg border flex items-center gap-2 ${
                    currentAsset.facilities.powerBackup ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-slate-950 border-slate-900 text-slate-500'
                  }`}>
                    <Zap className={`w-4 h-4 ${currentAsset.facilities.powerBackup ? 'text-yellow-400' : 'text-slate-600'}`} />
                    <span>DG / Solar Backup</span>
                  </div>

                  <div className={`p-2.5 rounded-lg border flex items-center gap-2 ${
                    (currentAsset.facilities.parkingSpaces || 0) > 0 ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-slate-950 border-slate-900 text-slate-500'
                  }`}>
                    <Car className="w-4 h-4 text-slate-400" />
                    <span>{currentAsset.facilities.parkingSpaces || 0} Parking Slots</span>
                  </div>

                  <div className={`p-2.5 rounded-lg border flex items-center gap-2 ${
                    currentAsset.facilities.drinkingWater ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-slate-950 border-slate-900 text-slate-500'
                  }`}>
                    <Droplet className="w-4 h-4 text-cyan-400" />
                    <span>RO Drinking Water</span>
                  </div>
                </div>
              </div>

              {/* Nodal Officer Contact Card */}
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Designated Nodal Infrastructure Officer
                  </span>
                  <div className="font-bold text-white text-sm mt-0.5">
                    {currentAsset.contactOfficer?.name || 'Administrative In-Charge'}
                  </div>
                  <div className="text-slate-400 text-[11px]">
                    {currentAsset.contactOfficer?.designation || currentAsset.department}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-amber-400 font-mono text-xs bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 self-start sm:self-auto">
                  <Phone className="w-3.5 h-3.5" />
                  <span>{currentAsset.contactOfficer?.phone || '+91 (Central Registry)'}</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LIVE BOOKING / OCCUPANCY LEDGER */}
          {activeTab === 'ledger' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-amber-400" />
                    <span>Authoritative Allocation Ledger</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Live bookings registered in SAMPADA master state for {currentAsset.name}
                  </p>
                </div>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300">
                  {assetAllocations.length} Total Registered
                </span>
              </div>

              {assetAllocations.length === 0 ? (
                <div className="p-8 rounded-xl bg-slate-900/50 border border-slate-800 text-center space-y-2">
                  <Calendar className="w-10 h-10 text-slate-600 mx-auto" />
                  <p className="font-semibold text-slate-300 text-sm">
                    No active or upcoming allocations for this node.
                  </p>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    This public venue is completely unbooked in the central allocation schedule. It has 100% immediate capacity headroom.
                  </p>
                  <button
                    onClick={() => {
                      onRequestAllocation(currentAsset);
                      onClose();
                    }}
                    className="mt-3 px-4 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition-all inline-flex items-center gap-1.5"
                  >
                    <span>Create First Allocation</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Active Section */}
                  {activeBookings.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Active / Confirmed Bookings ({activeBookings.length})</span>
                      </span>

                      {activeBookings.map((alloc) => (
                        <div
                          key={alloc.allocationId}
                          className="p-3.5 rounded-xl bg-slate-900/90 border border-emerald-500/30 text-xs space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono text-[10px] font-bold text-emerald-300 bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-500/30">
                                  {alloc.allocationId}
                                </span>
                                <span className="font-bold text-white text-sm">
                                  {alloc.requesterPurpose}
                                </span>
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-500/30">
                                  {alloc.department}
                                </span>
                              </div>
                              {alloc.organization && alloc.organization !== alloc.department && (
                                <p className="text-[11px] text-slate-400 mt-0.5">
                                  Entity: {alloc.organization}
                                </p>
                              )}
                            </div>

                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-500/40 whitespace-nowrap">
                              {alloc.priorityLabel} (Tier {alloc.priorityLevel})
                            </span>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-800 text-[11px] text-slate-300">
                            <div>
                              <span className="text-slate-500 block text-[10px]">Date:</span>
                              <span className="font-medium text-white">{alloc.date}</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block text-[10px]">Time Slot:</span>
                              <span className="font-medium text-white">
                                {alloc.startTime} {alloc.endTime ? `- ${alloc.endTime}` : `(${alloc.duration}h)`}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500 block text-[10px]">Beneficiaries:</span>
                              <span className="font-medium text-white">{alloc.peopleCount} Attendees</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block text-[10px]">Match Score:</span>
                              <span className="font-medium text-emerald-400">{alloc.originalMatchScore}% Match</span>
                            </div>
                          </div>

                          {alloc.previousResourceId && (
                            <div className="p-2 rounded bg-amber-950/40 border border-amber-800/40 text-[11px] text-amber-200 flex items-center gap-1.5">
                              <History className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                              <span>
                                Reallocation origin: Displaced from {alloc.previousResourceName || alloc.previousResourceId}. {alloc.reallocationReason}
                              </span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Other / Historical Section */}
                  {pastOrReallocatedBookings.length > 0 && (
                    <div className="space-y-2 pt-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <History className="w-3.5 h-3.5" />
                        <span>Reallocated / Completed Records ({pastOrReallocatedBookings.length})</span>
                      </span>

                      {pastOrReallocatedBookings.map((alloc) => (
                        <div
                          key={alloc.allocationId}
                          className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs opacity-80"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <span className="font-mono text-[10px] text-slate-500 mr-2">{alloc.allocationId}</span>
                              <span className="font-medium text-slate-300">{alloc.requesterPurpose}</span>
                              <span className="text-slate-500 ml-2 text-[11px]">({alloc.department})</span>
                            </div>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                              {alloc.allocationStatus}
                            </span>
                          </div>
                          {alloc.reallocationReason && (
                            <p className="text-[10px] text-amber-400/80 mt-1">
                              Notice: {alloc.reallocationReason}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ASSET INTELLIGENCE & RISKS */}
          {activeTab === 'intelligence' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Health & Opportunity Header */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className={`p-3.5 rounded-xl border ${assetIntelligence.utilizationHealthColor.border} ${assetIntelligence.utilizationHealthColor.bg}`}>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Utilization Health</span>
                  <div className={`text-base font-extrabold mt-1 ${assetIntelligence.utilizationHealthColor.text}`}>
                    {assetIntelligence.utilizationHealth}
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    Based on {currentAsset.utilizationScore}% utilization, {assetIntelligence.idlePercentage}% effective idle rate, and {assetAllocations.length} active allocation(s).
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Activation Opportunity</span>
                  <div className="text-base font-extrabold text-emerald-400 mt-1">
                    {assetIntelligence.activationOpportunityScore} / 100
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1">
                    Classified as <strong className="text-white">{assetIntelligence.activationOpportunityCategory}</strong>. High potential to absorb regional public demand.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Idle Cost Exposure</span>
                  <div className="text-base font-extrabold text-amber-400 mt-1">
                    {assetIntelligence.exposureFormatted}
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1">
                    Estimated annual public funds absorbed by inactive infrastructure without proportional civic delivery.
                  </p>
                </div>
              </div>

              {/* Active Risk Flags */}
              <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <span>Active Operational Risk Flags ({assetIntelligence.riskFlags.length})</span>
                  </h4>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Deterministic Engine Evaluation
                  </span>
                </div>

                {assetIntelligence.riskFlags.length === 0 ? (
                  <div className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>No critical operational risk flags detected. Asset operating within balanced parameters.</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {assetIntelligence.riskFlags.map((flag, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-lg border text-xs flex items-start gap-2.5 ${
                          flag.severity === 'critical'
                            ? 'bg-red-950/40 border-red-500/40 text-red-200'
                            : flag.severity === 'warning'
                            ? 'bg-amber-950/40 border-amber-500/40 text-amber-200'
                            : 'bg-blue-950/40 border-blue-500/40 text-blue-200'
                        }`}
                      >
                        <AlertCircle className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                          flag.severity === 'critical' ? 'text-red-400' : flag.severity === 'warning' ? 'text-amber-400' : 'text-blue-400'
                        }`} />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-[11px]">{flag.label}</span>
                            <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold uppercase ${
                              flag.severity === 'critical' ? 'bg-red-900 text-red-100' : 'bg-amber-900 text-amber-100'
                            }`}>
                              {flag.severity}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                            {flag.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Facility Demand Alignment Details */}
              <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                    <Compass className="w-4 h-4 text-indigo-400" />
                    <span>Facility Demand Alignment</span>
                  </h4>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    assetIntelligence.facilityAlignment === 'High Alignment'
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                      : assetIntelligence.facilityAlignment === 'Moderate Alignment'
                      ? 'bg-amber-950 text-amber-300 border border-amber-500/30'
                      : 'bg-red-950 text-red-300 border border-red-500/30'
                  }`}>
                    {assetIntelligence.facilityAlignment}
                  </span>
                </div>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  {assetIntelligence.facilityAlignmentDetails}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-[11px]">
                  <div>
                    <span className="text-slate-400 block text-[10px] font-semibold">Matched Capabilities:</span>
                    <span className="text-emerald-400 font-medium">
                      {assetIntelligence.matchedFacilities.length > 0 ? assetIntelligence.matchedFacilities.join(', ') : 'None matching regional requirements'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] font-semibold">Demanded But Missing:</span>
                    <span className="text-amber-400 font-medium">
                      {assetIntelligence.missingFacilities.length > 0 ? assetIntelligence.missingFacilities.join(', ') : 'Fully aligned with district demand'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Revitalization Steps Roadmap */}
              <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2.5 text-xs">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  <span>3-Step Prescriptive Revitalization Roadmap</span>
                </h4>
                <div className="space-y-1.5">
                  {assetIntelligence.recommendedAction.revitalizationSteps.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-2 p-2 rounded-lg bg-slate-950/60 border border-slate-800/80">
                      <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-[10px] flex-shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <p className="text-slate-200 text-[11px] leading-relaxed">
                        {step}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: DISTRICT DEMAND & RECALL HISTORY */}
          {activeTab === 'demand_recall' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Contextual District Demand Model */}
              <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-amber-400" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                      District Demand Deficit Profile: {currentAsset.district}
                    </h4>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-500/30">
                    {assetIntelligence.districtDemandCategory}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Infrastructure Gap:</span>
                    <span className="font-extrabold text-amber-400 text-sm">
                      {assetIntelligence.districtGapScore} / 100
                    </span>
                    <span className="text-[10px] text-slate-500 block">
                      {assetIntelligence.districtModel?.gapScoreInterpretation || 'Moderate Gap'}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Capacity Deficit:</span>
                    <span className="font-extrabold text-red-400 text-sm">
                      {assetIntelligence.districtModel?.capacityDeficit.toLocaleString() || 0} Persons
                    </span>
                    <span className="text-[10px] text-slate-500 block">Unmet district demand</span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">District Utilization Pressure:</span>
                    <span className="font-extrabold text-white text-sm">
                      {assetIntelligence.districtModel?.utilizationPressurePercent || 50}%
                    </span>
                    <span className="text-[10px] text-slate-500 block">Regional venue load</span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Available vs Requested:</span>
                    <span className="font-extrabold text-emerald-400 text-sm">
                      {assetIntelligence.districtModel?.availableSuitableCapacity || 0} / {assetIntelligence.districtModel?.totalRequestedCapacity || 0}
                    </span>
                    <span className="text-[10px] text-slate-500 block">Available / Requested</span>
                  </div>
                </div>

                {assetIntelligence.districtModel?.insight && (
                  <div className="p-3 rounded-lg bg-indigo-950/30 border border-indigo-500/30 text-xs text-indigo-200 leading-relaxed">
                    <span className="font-bold text-white block mb-0.5">District Demand Insight:</span>
                    {assetIntelligence.districtModel.insight}
                  </div>
                )}
              </div>

              {/* Smart Recall & Priority Reallocation History */}
              <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-purple-400" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                      Smart Recall & Displacement Audit Log ({assetReallocations.length})
                    </h4>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Dynamic Recall Engine
                  </span>
                </div>

                {assetReallocations.length === 0 ? (
                  <div className="p-5 rounded-lg bg-slate-950/50 border border-slate-800/80 text-center space-y-1">
                    <History className="w-8 h-8 text-slate-600 mx-auto" />
                    <p className="font-semibold text-slate-300 text-xs">
                      No recall or priority displacement events recorded for this asset.
                    </p>
                    <p className="text-[11px] text-slate-500">
                      This node has never been displaced by a higher-priority request or forced into replacement allocation.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {assetReallocations.map((item) => {
                      const isDisplaced = item.originalResourceId === currentAsset.id;
                      return (
                        <div
                          key={item.id}
                          className={`p-3 rounded-lg border text-xs space-y-1.5 ${
                            isDisplaced
                              ? 'bg-amber-950/30 border-amber-500/40 text-amber-200'
                              : 'bg-purple-950/30 border-purple-500/40 text-purple-200'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/40 border border-white/10">
                              {item.id} • {item.reallocatedAt || item.time}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              isDisplaced ? 'bg-amber-900 text-amber-100' : 'bg-purple-900 text-purple-100'
                            }`}>
                              {isDisplaced ? 'Displaced Venue' : 'Replacement Venue'}
                            </span>
                          </div>

                          <div className="font-semibold text-white text-xs">
                            {item.reason}
                          </div>

                          <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-slate-300">
                            <div>
                              <span className="text-slate-400 block text-[10px]">Displaced Session:</span>
                              <span className="font-medium">{item.displacedPurpose}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block text-[10px]">Incoming High Priority:</span>
                              <span className="font-medium text-amber-300">{item.incomingPurpose}</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-1 border-t border-white/10 text-[10px] text-slate-400">
                            <span>Priority Escalation: {item.priorityDifference}</span>
                            <span>Replacement Match: {item.replacementMatchScore}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: AI EXECUTIVE BRIEFING (GEMINI) */}
          {activeTab === 'gemini_brief' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                    <div>
                      <h4 className="text-sm font-semibold text-slate-100">
                        AI-Assisted Operational Briefing
                      </h4>
                      <p className="text-xs text-slate-400">
                        Synthesizes live registry data, active bookings, risk flags, and district gap analysis
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Language Selector */}
                    <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-xs">
                      {(['EN', 'HI', 'HING'] as const).map((lang) => (
                        <button
                          key={lang}
                          onClick={() => setGeminiLang(lang)}
                          className={`px-2 py-1 rounded font-semibold text-[10px] transition-colors ${
                            geminiLang === lang
                              ? 'bg-slate-700 text-slate-100'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {lang === 'EN' ? 'English' : lang === 'HI' ? 'हिन्दी' : 'Hinglish'}
                        </button>
                      ))}
                    </div>

                    <button
                      id="btn-analyze-with-gemini"
                      onClick={handleRunGeminiAnalysis}
                      disabled={isGeminiLoading}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-xs transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {isGeminiLoading ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Generating Brief...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                          <span>{geminiExplanation ? 'Re-Analyze' : 'Analyze with Gemini'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Gemini Output Container */}
                {geminiError && (
                  <div className="p-3 rounded-lg bg-red-950/30 border border-red-800 text-xs text-red-300 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-semibold block">Service Notice:</span>
                      <span>{geminiError}</span>
                    </div>
                  </div>
                )}

                {geminiExplanation ? (
                  <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200 leading-relaxed max-h-96 overflow-y-auto whitespace-pre-line space-y-2">
                    {geminiExplanation}
                  </div>
                ) : !isGeminiLoading && (
                  <div className="p-6 rounded-lg bg-slate-900/50 border border-dashed border-slate-800 text-center space-y-2">
                    <Sparkles className="w-8 h-8 text-slate-600 mx-auto" />
                    <p className="font-semibold text-slate-300 text-xs">
                      No generative briefing generated yet for this session.
                    </p>
                    <p className="text-[11px] text-slate-500 max-w-md mx-auto">
                      Click &quot;Analyze with Gemini&quot; above to generate a grounded executive briefing evaluating {currentAsset.name}&apos;s current utilization health, idle exposure, and cross-department activation roadmap.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer Actions */}
        <div className="px-5 py-3.5 border-t border-slate-800 bg-slate-950 flex items-center justify-between gap-3">
          <div className="text-xs text-slate-400 hidden sm:flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Integrated with Live Master Registry ({assets.length} nodes) & Allocation Ledger ({allocations.length} records)</span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors cursor-pointer"
            >
              Close Twin
            </button>
            <button
              id="btn-modal-request-allocation"
              onClick={() => {
                onRequestAllocation(currentAsset);
                onClose();
              }}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer"
            >
              <span>Request Dynamic Allocation</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

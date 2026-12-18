import React, { useState, useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  Sparkles,
  TrendingUp,
  Building,
  CheckCircle2,
  DollarSign,
  Layers,
  ArrowRight,
  Maximize2,
  FileText,
  Share2,
  Calendar,
  Shield,
  Clock,
  RotateCcw,
  Search,
  Filter,
  Zap,
  AlertCircle,
  HelpCircle,
  Check,
  Loader2,
  ChevronRight,
  Info,
  SlidersHorizontal,
  RefreshCw,
  X,
  Gauge,
  Cpu,
  BookmarkPlus,
} from 'lucide-react';
import {
  PublicAsset,
  AllocationRecord,
  ReallocationHistoryItem,
  ActivityNotification,
  ResourceStatus,
  AllocationRequest,
} from '../../types';
import {
  calculateSystemAssetIntelligence,
  AssetIntelligenceModel,
  UtilizationHealth,
  ActivationOpportunityCategory,
  FacilityAlignmentCategory,
} from '../../services/assetIntelligenceEngine';
import { explainAssetIntelligenceClient } from '../../services/geminiService';

interface AssetIntelligenceViewProps {
  assets: PublicAsset[];
  allocations?: AllocationRecord[];
  reallocationHistory?: ReallocationHistoryItem[];
  activityFeed?: ActivityNotification[];
  isEmergencyActive?: boolean;
  onSelectAsset: (asset: PublicAsset) => void;
  onRequestAllocation?: (request: AllocationRequest) => void;
  onUpdateAssetStatus?: (assetId: string, newStatus: ResourceStatus) => void;
  onNavigate?: (page: string) => void;
}

export const AssetIntelligenceView: React.FC<AssetIntelligenceViewProps> = ({
  assets,
  allocations = [],
  reallocationHistory = [],
  activityFeed = [],
  isEmergencyActive = false,
  onSelectAsset,
  onRequestAllocation,
  onUpdateAssetStatus,
  onNavigate,
}) => {
  // Filters & State
  const [healthFilter, setHealthFilter] = useState<string>('All');
  const [riskFilter, setRiskFilter] = useState<string>('All');
  const [districtFilter, setDistrictFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Selected asset for Revitalization Plan Modal
  const [selectedAssetIdForPlan, setSelectedAssetIdForPlan] = useState<string | null>(null);

  // Gemini Explanation State
  const [geminiTargetAssetId, setGeminiTargetAssetId] = useState<string | null>(null);
  const [geminiLanguage, setGeminiLanguage] = useState<'EN' | 'HI' | 'HING'>('EN');
  const [geminiLoading, setGeminiLoading] = useState<boolean>(false);
  const [geminiExplanation, setGeminiExplanation] = useState<string | null>(null);
  const [geminiError, setGeminiError] = useState<string | null>(null);

  // Compute live, state-driven intelligence across all assets
  const intelligenceSummary = useMemo(() => {
    return calculateSystemAssetIntelligence({
      assets,
      allocations,
      reallocationHistory,
      activityFeed,
      isEmergencyActive,
    });
  }, [assets, allocations, reallocationHistory, activityFeed, isEmergencyActive]);

  // Extract unique districts
  const districtsList = useMemo(() => {
    const set = new Set<string>();
    assets.forEach((a) => {
      if (a.district) set.add(a.district);
    });
    return Array.from(set).sort();
  }, [assets]);

  // Filter models based on user criteria
  const filteredModels = useMemo(() => {
    return intelligenceSummary.models.filter((model) => {
      // Health filter
      if (healthFilter !== 'All') {
        if (healthFilter === 'Dormant' && model.utilizationHealth !== 'Severely Underutilized' && model.utilizationHealth !== 'Underutilized') {
          return false;
        }
        if (healthFilter === 'Severely Underutilized' && model.utilizationHealth !== 'Severely Underutilized') {
          return false;
        }
        if (healthFilter === 'Underutilized' && model.utilizationHealth !== 'Underutilized') {
          return false;
        }
        if (healthFilter === 'Balanced' && model.utilizationHealth !== 'Balanced') {
          return false;
        }
        if (healthFilter === 'High Demand / Saturated' && model.utilizationHealth !== 'High Demand' && model.utilizationHealth !== 'Saturated') {
          return false;
        }
        if (healthFilter === 'Priority Candidate' && model.activationOpportunityCategory !== 'Priority Activation Candidate') {
          return false;
        }
      }

      // Risk filter
      if (riskFilter !== 'All') {
        const hasFlag = model.riskFlags.some((f) => f.type === riskFilter);
        if (!hasFlag) return false;
      }

      // District filter
      if (districtFilter !== 'All' && model.district !== districtFilter) {
        return false;
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = model.asset.name.toLowerCase().includes(q);
        const matchesDept = model.asset.department.toLowerCase().includes(q);
        const matchesType = model.asset.type.toLowerCase().includes(q);
        const matchesLocation = model.asset.location.toLowerCase().includes(q);
        if (!matchesName && !matchesDept && !matchesType && !matchesLocation) {
          return false;
        }
      }

      return true;
    });
  }, [intelligenceSummary.models, healthFilter, riskFilter, districtFilter, searchQuery]);

  // Active Model for Revitalization Plan Modal
  const activePlanModel = useMemo(() => {
    if (!selectedAssetIdForPlan) return null;
    return intelligenceSummary.modelsByAssetId[selectedAssetIdForPlan] || null;
  }, [selectedAssetIdForPlan, intelligenceSummary]);

  // Active Model for Gemini Explanation Modal
  const activeGeminiModel = useMemo(() => {
    if (!geminiTargetAssetId) return null;
    return intelligenceSummary.modelsByAssetId[geminiTargetAssetId] || null;
  }, [geminiTargetAssetId, intelligenceSummary]);

  // Handle Gemini explanation request
  const handleRequestGeminiExplanation = async (
    model: AssetIntelligenceModel,
    lang: 'EN' | 'HI' | 'HING' = geminiLanguage
  ) => {
    setGeminiTargetAssetId(model.assetId);
    setGeminiLanguage(lang);
    setGeminiLoading(true);
    setGeminiExplanation(null);
    setGeminiError(null);

    const payload = {
      assetName: model.asset.name,
      assetType: model.asset.type,
      district: model.district,
      department: model.asset.department,
      status: model.asset.status,
      utilizationHealth: model.utilizationHealth,
      utilizationScore: model.asset.utilizationScore,
      idleScore: model.asset.idleScore,
      idlePercentage: model.idlePercentage,
      annualMaintenanceCost: model.annualMaintenanceCost,
      estimatedIdleCostExposure: model.estimatedIdleCostExposure,
      exposureFormatted: model.exposureFormatted,
      activationOpportunityScore: model.activationOpportunityScore,
      activationOpportunityCategory: model.activationOpportunityCategory,
      facilityAlignment: model.facilityAlignment,
      facilityAlignmentDetails: model.facilityAlignmentDetails,
      demandedFacilitiesInDistrict: model.demandedFacilitiesInDistrict,
      missingFacilities: model.missingFacilities,
      futurePressureScore: model.futurePressureScore,
      futurePressureCategory: model.futurePressureCategory,
      predictiveFactors: model.predictiveFactors,
      riskFlags: model.riskFlags,
      recommendedAction: model.recommendedAction,
      isEmergencyActive,
    };

    try {
      const res = await explainAssetIntelligenceClient({
        assetIntelligence: payload,
        language: lang,
      });

      if (res.success && res.explanation) {
        setGeminiExplanation(res.explanation);
      } else {
        // Deterministic fallback grounded strictly in numbers
        const fallback =
          lang === 'HI'
            ? `${model.asset.name} (${model.district}) का Utilization Health "${model.utilizationHealth}" है। वार्षिक रखरखाव ₹${(model.annualMaintenanceCost / 100000).toFixed(1)} लाख है तथा अनुमानित Idle Cost Exposure ₹${(model.estimatedIdleCostExposure / 100000).toFixed(1)} लाख (${model.idlePercentage}% निष्क्रियता) है। Activation Opportunity Score ${model.activationOpportunityScore}/100 है। अनुशंसित कार्यवाही: ${model.recommendedAction.primaryAction}।`
            : lang === 'HING'
            ? `${model.asset.name} (${model.district}) currently "${model.utilizationHealth}" category mein classified hai. Annual maintenance ₹${(model.annualMaintenanceCost / 100000).toFixed(1)} Lakhs hai jisme se ₹${(model.estimatedIdleCostExposure / 100000).toFixed(1)} Lakhs (${model.idlePercentage}%) idle cost exposure hai. Activation Opportunity Score ${model.activationOpportunityScore}/100 hai. Recommended action: ${model.recommendedAction.primaryAction}.`
            : `${model.asset.name} in ${model.district} is classified as ${model.utilizationHealth} with ${model.asset.utilizationScore}% active utilization. The facility incurs ₹${(model.annualMaintenanceCost / 100000).toFixed(1)} Lakhs in annual upkeep, resulting in an estimated prototype idle cost exposure of ${model.exposureFormatted} (${model.idlePercentage}% idle rate). Its Activation Opportunity Score is ${model.activationOpportunityScore}/100 (${model.activationOpportunityCategory}). Recommended strategy: ${model.recommendedAction.primaryAction} (${model.recommendedAction.rationale}).`;

        setGeminiExplanation(fallback);
      }
    } catch (err: any) {
      setGeminiError(
        'AI explanation currently unavailable. Core deterministic calculation remains active.'
      );
    } finally {
      setGeminiLoading(false);
    }
  };

  // Quick toggle status handler for testing live reactivity
  const handleToggleStatus = (asset: PublicAsset) => {
    if (!onUpdateAssetStatus) return;
    const isCurrentlyIdle = asset.status === 'Idle';
    const newStatus: ResourceStatus = isCurrentlyIdle ? 'Reserved' : 'Idle';
    onUpdateAssetStatus(asset.id, newStatus);
  };

  return (
    <div id="asset-intelligence-view" className="space-y-6 animate-in fade-in duration-300">
      {/* 1. Header Banner */}
      <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-mono font-semibold tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 uppercase flex items-center gap-1">
                <Cpu className="w-3 h-3 text-amber-400" />
                DETERMINISTIC ASSET INTELLIGENCE &amp; PREDICTIVE UTILIZATION ENGINE
              </span>
              <span className="text-xs text-slate-400">Master Asset Registry Data</span>
            </div>
            <h1 className="text-xl font-semibold text-slate-100 tracking-tight flex items-center gap-2">
              <span>Public Asset Intelligence</span>
              {isEmergencyActive && (
                <span className="text-xs px-2.5 py-0.5 rounded bg-red-950/60 text-red-300 border border-red-700/60 font-mono uppercase tracking-wide flex items-center gap-1">
                  <Shield className="w-3 h-3" />
                  Disaster Protocol Mode Active
                </span>
              )}
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Dynamically analyzes municipal real estate, comparing recurring government maintenance upkeep against real citizen utilization to compute idle cost exposure, activation opportunity, and predictive strain.
            </p>
          </div>

          {/* Quick System KPIs */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 flex flex-col">
              <span className="text-[10px] uppercase font-medium text-slate-500">Dormant Capital</span>
              <strong className="text-sm text-slate-200">
                {intelligenceSummary.dormantAssetsCount} / {assets.length} Nodes
              </strong>
            </div>

            <div className="px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-red-300 flex flex-col">
              <span className="text-[10px] uppercase font-medium text-slate-500">Estimated Idle Exposure</span>
              <strong className="text-sm text-red-300">
                ₹{(intelligenceSummary.totalEstimatedIdleCostExposure / 100000).toFixed(1)} Lakhs/yr
              </strong>
            </div>

            <div className="px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-emerald-300 flex flex-col">
              <span className="text-[10px] uppercase font-medium text-slate-500">Priority Activation</span>
              <strong className="text-sm text-emerald-300">
                {intelligenceSummary.priorityActivationCandidatesCount} Candidates
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* 2. GHOST INFRASTRUCTURE & DORMANT CAPITAL FORMULA CARD */}
      <div className="p-5 rounded-xl bg-slate-900 border border-red-800/60 shadow-sm relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-red-950/60 text-red-300 border border-red-700/60 uppercase tracking-wide flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                GHOST INFRASTRUCTURE DETECTOR
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Formula: Annual Maintenance × Idle Percentage
              </span>
            </div>

            <h3 className="text-lg font-bold text-white">
              High Maintenance + Low Utilization = Prototype Infrastructure Activation Opportunity
            </h3>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Across state departments, public funds are expended annually maintaining buildings, computer centers, and halls that sit underutilized. SAMPADA correlates actual booking records to identify candidates for multi-department co-sharing and community repurposing.
            </p>
          </div>

          {/* Live System Formula Block */}
          <div className="flex items-center gap-2 sm:gap-3 p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-center shrink-0">
            <div className="p-2 rounded-lg bg-red-950/60 border border-red-900/60 text-xs min-w-[90px]">
              <span className="text-[10px] text-slate-400 block uppercase">Total Upkeep</span>
              <strong className="text-red-300 text-xs">
                ₹{(intelligenceSummary.totalAnnualMaintenanceBudget / 100000).toFixed(1)}L/yr
              </strong>
            </div>
            <span className="text-base font-bold text-slate-500">×</span>
            <div className="p-2 rounded-lg bg-amber-950/60 border border-amber-900/60 text-xs min-w-[90px]">
              <span className="text-[10px] text-slate-400 block uppercase">System Idle Rate</span>
              <strong className="text-amber-300 text-xs">
                {intelligenceSummary.overallIdleExposurePercentage}%
              </strong>
            </div>
            <span className="text-base font-bold text-slate-500">=</span>
            <div className="p-2 rounded-lg bg-emerald-950/60 border border-emerald-500/60 text-xs min-w-[100px]">
              <span className="text-[10px] text-emerald-400 block uppercase font-bold">Idle Exposure</span>
              <strong className="text-emerald-300 text-xs">
                ₹{(intelligenceSummary.totalEstimatedIdleCostExposure / 100000).toFixed(1)} Lakhs
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Filter Controls & Search Toolbar */}
      <div className="space-y-3">
        {/* Primary Health Categorization Tabs */}
        <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
          <button
            onClick={() => setHealthFilter('All')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
              healthFilter === 'All'
                ? 'bg-slate-800 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All Monitored Assets ({assets.length})
          </button>

          <button
            onClick={() => setHealthFilter('Severely Underutilized')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 ${
              healthFilter === 'Severely Underutilized'
                ? 'bg-red-600 text-white font-bold shadow'
                : 'text-red-400 hover:bg-red-950/30'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-red-500" />
            Severely Underutilized ({intelligenceSummary.severelyUnderutilizedCount})
          </button>

          <button
            onClick={() => setHealthFilter('Underutilized')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 ${
              healthFilter === 'Underutilized'
                ? 'bg-amber-500 text-slate-950 font-bold shadow'
                : 'text-amber-400 hover:bg-amber-950/30'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            Underutilized ({intelligenceSummary.underutilizedCount})
          </button>

          <button
            onClick={() => setHealthFilter('Balanced')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 ${
              healthFilter === 'Balanced'
                ? 'bg-emerald-500 text-slate-950 font-bold shadow'
                : 'text-emerald-400 hover:bg-emerald-950/30'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Balanced ({intelligenceSummary.balancedCount})
          </button>

          <button
            onClick={() => setHealthFilter('High Demand / Saturated')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 ${
              healthFilter === 'High Demand / Saturated'
                ? 'bg-purple-600 text-white font-bold shadow'
                : 'text-purple-400 hover:bg-purple-950/30'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-purple-400" />
            High Demand / Saturated ({intelligenceSummary.highDemandCount + intelligenceSummary.saturatedCount})
          </button>

          <button
            onClick={() => setHealthFilter('Priority Candidate')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 ${
              healthFilter === 'Priority Candidate'
                ? 'bg-cyan-500 text-slate-950 font-bold shadow'
                : 'text-cyan-400 hover:bg-cyan-950/30'
            }`}
          >
            <Sparkles className="w-3 h-3 text-cyan-300" />
            Priority Candidates ({intelligenceSummary.priorityActivationCandidatesCount})
          </button>
        </div>

        {/* Secondary Filters Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative min-w-[220px]">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search node, type, district..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-500 text-xs focus:outline-none focus:border-purple-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              )}
            </div>

            {/* District Filter Dropdown */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 text-[11px] font-medium">District:</span>
              <select
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-purple-500"
              >
                <option value="All">All Districts ({districtsList.length})</option>
                {districtsList.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {/* Risk Flag Filter Dropdown */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 text-[11px] font-medium">Risk Flags:</span>
              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-purple-500"
              >
                <option value="All">All Risk Conditions</option>
                <option value="HIGH_IDLE_COST">
                  High Idle Cost Exposure ({intelligenceSummary.highCostExposureRiskCount})
                </option>
                <option value="CAPACITY_SATURATION">
                  Capacity Saturation Risk ({intelligenceSummary.saturatedRiskCount})
                </option>
                <option value="EMERGENCY_RISK">
                  Emergency Availability Risk ({intelligenceSummary.emergencyRiskCount})
                </option>
                <option value="FACILITY_MISALIGNMENT">
                  Facility-Demand Misalignment ({intelligenceSummary.misalignedCount})
                </option>
                <option value="REPEATED_REALLOCATION">
                  Repeated Reallocation Pressure
                </option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400 text-[11px]">
              Showing <strong className="text-white">{filteredModels.length}</strong> of {assets.length} nodes
            </span>
            {(healthFilter !== 'All' || riskFilter !== 'All' || districtFilter !== 'All' || searchQuery) && (
              <button
                onClick={() => {
                  setHealthFilter('All');
                  setRiskFilter('All');
                  setDistrictFilter('All');
                  setSearchQuery('');
                }}
                className="text-[10px] text-amber-400 hover:text-amber-300 underline"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4. Asset Intelligence Cards Grid */}
      {filteredModels.length === 0 ? (
        <div className="p-12 rounded-2xl bg-slate-900/50 border border-slate-800 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-slate-500 mx-auto" />
          <h4 className="text-sm font-semibold text-slate-200">No matching assets found</h4>
          <p className="text-xs text-slate-400">Try adjusting your health, risk, or district filters.</p>
          <button
            onClick={() => {
              setHealthFilter('All');
              setRiskFilter('All');
              setDistrictFilter('All');
              setSearchQuery('');
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredModels.map((model) => {
            const asset = model.asset;
            const health = model.utilizationHealth;
            const isRed = health === 'Severely Underutilized';
            const isYellow = health === 'Underutilized';
            const isSaturated = health === 'Saturated';
            const isHighDemand = health === 'High Demand';

            return (
              <div
                key={model.assetId}
                className={`p-5 rounded-xl border transition-colors flex flex-col justify-between space-y-4 shadow-sm relative bg-slate-900 ${
                  isRed
                    ? 'border-red-800/60 hover:border-red-700'
                    : isSaturated
                    ? 'border-rose-800/60 hover:border-rose-700'
                    : isYellow
                    ? 'border-slate-800 hover:border-amber-500/50'
                    : isHighDemand
                    ? 'border-slate-800 hover:border-slate-700'
                    : 'border-slate-800 hover:border-emerald-600/50'
                }`}
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800">
                        {asset.type}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-950/80 text-slate-400 border border-slate-800">
                        {asset.status}
                      </span>
                    </div>

                    {/* Utilization Health Classification Badge */}
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded uppercase tracking-wide shrink-0 ${model.utilizationHealthColor.badge}`}
                    >
                      {health}
                    </span>
                  </div>

                  {/* Title & Location */}
                  <h3 className="font-bold text-sm text-white line-clamp-1">
                    {asset.name}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                    {asset.department} • <strong className="text-slate-300">{asset.district}</strong> ({asset.capacity} seats)
                  </p>

                  {/* Risk Flags Indicator */}
                  {model.riskFlags.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1">
                      {model.riskFlags.map((flag, idx) => (
                        <span
                          key={idx}
                          className={`text-[9px] font-bold px-2 py-0.5 rounded flex items-center gap-1 ${
                            flag.severity === 'critical'
                              ? 'bg-red-950 text-red-300 border border-red-500/40'
                              : flag.severity === 'warning'
                              ? 'bg-amber-950 text-amber-300 border border-amber-500/40'
                              : 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                          }`}
                          title={flag.description}
                        >
                          <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
                          <span>{flag.label}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Key Deterministic Metrics Grid (4-box) */}
                  <div className="grid grid-cols-2 gap-2 mt-3 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs">
                    <div>
                      <span className="text-slate-400 text-[10px] uppercase font-semibold block">
                        Actual Utilization
                      </span>
                      <div className="flex items-baseline gap-1 mt-0.5">
                        <span
                          className={`text-base font-extrabold ${
                            isRed ? 'text-red-400' : isYellow ? 'text-amber-400' : 'text-emerald-400'
                          }`}
                        >
                          {asset.utilizationScore}%
                        </span>
                        <span className="text-[10px] text-slate-500">
                          ({model.activeAllocationsCount} active)
                        </span>
                      </div>
                    </div>

                    <div>
                      <span className="text-slate-400 text-[10px] uppercase font-semibold block">
                        Annual Upkeep
                      </span>
                      <span className="text-base font-extrabold text-white mt-0.5 block">
                        ₹{(asset.annualMaintenanceCost / 100000).toFixed(1)} Lakhs
                      </span>
                    </div>

                    <div className="pt-2 border-t border-slate-800/80">
                      <span className="text-slate-400 text-[10px] uppercase font-semibold block">
                        Est. Idle Cost Exposure
                      </span>
                      <div className="flex items-baseline gap-1 mt-0.5">
                        <span className="text-xs font-bold text-red-300">
                          {model.exposureFormatted}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          ({model.idlePercentage}% idle)
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-800/80">
                      <span className="text-slate-400 text-[10px] uppercase font-semibold block">
                        Activation Opportunity
                      </span>
                      <div className="flex items-baseline gap-1 mt-0.5">
                        <span
                          className={`text-xs font-bold ${
                            model.activationOpportunityScore >= 76
                              ? 'text-cyan-400'
                              : model.activationOpportunityScore >= 51
                              ? 'text-emerald-400'
                              : 'text-slate-300'
                          }`}
                        >
                          {model.activationOpportunityScore}/100
                        </span>
                        <span className="text-[9px] text-slate-400 truncate">
                          {model.activationOpportunityCategory.replace(' Opportunity', '')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Predictive Pressure Bar */}
                  <div className="mt-2.5 p-2 rounded-lg bg-slate-950/60 border border-slate-800/80 text-xs">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-slate-400 font-semibold flex items-center gap-1">
                        <Gauge className="w-3 h-3 text-purple-400" />
                        Prototype Predictive Pressure
                      </span>
                      <span
                        className={`font-bold ${
                          model.futurePressureScore >= 70
                            ? 'text-red-400'
                            : model.futurePressureScore >= 35
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        {model.futurePressureCategory} ({model.futurePressureScore}/100)
                      </span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full h-1.5 bg-slate-800 rounded-full mt-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          model.futurePressureScore >= 70
                            ? 'bg-red-500'
                            : model.futurePressureScore >= 35
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${model.futurePressureScore}%` }}
                      />
                    </div>
                  </div>

                  {/* Facility Demand Alignment Snippet */}
                  <div className="mt-2.5 p-2 rounded-lg bg-slate-950/60 border border-slate-800/80 text-xs space-y-1">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-slate-400 font-semibold">District Demand Alignment:</span>
                      <span
                        className={`font-bold px-1.5 py-0.2 rounded text-[9px] ${
                          model.facilityAlignment === 'High Alignment'
                            ? 'bg-emerald-950 text-emerald-300'
                            : model.facilityAlignment === 'Moderate Alignment'
                            ? 'bg-amber-950 text-amber-300'
                            : 'bg-red-950 text-red-300'
                        }`}
                      >
                        {model.facilityAlignment}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-300 line-clamp-1 leading-relaxed">
                      {model.facilityAlignmentDetails}
                    </p>
                  </div>

                  {/* Action Recommendation Box */}
                  <div className="mt-3 p-2.5 rounded-lg bg-purple-950/30 border border-purple-500/30 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-1 text-[10px] font-bold text-purple-300 uppercase">
                      <span className="flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        Recommended Strategy
                      </span>
                      {model.recommendedAction.projectedUtilizationGainPercent > 0 && (
                        <span className="text-emerald-400 font-mono">
                          +{model.recommendedAction.projectedUtilizationGainPercent}% projected
                        </span>
                      )}
                    </div>
                    <strong className="text-white text-xs block">
                      {model.recommendedAction.primaryAction}
                    </strong>
                    <p className="text-slate-300 text-[11px] leading-relaxed line-clamp-2">
                      {model.recommendedAction.rationale}
                    </p>
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="pt-3 border-t border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      onClick={() => onSelectAsset(asset)}
                      className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                    >
                      <Maximize2 className="w-3 h-3" />
                      <span>Inspect Twin</span>
                    </button>

                    {onUpdateAssetStatus && (
                      <button
                        onClick={() => handleToggleStatus(asset)}
                        title="Toggle status to test real-time intelligence reactivity"
                        className={`text-[10px] font-mono px-2 py-1 rounded border transition-colors flex items-center gap-1 ${
                          asset.status === 'Idle'
                            ? 'bg-amber-950/50 border-amber-500/40 text-amber-300 hover:bg-amber-900/60'
                            : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        <RefreshCw className="w-2.5 h-2.5" />
                        <span>{asset.status === 'Idle' ? 'Mark Reserved' : 'Mark Idle'}</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedAssetIdForPlan(model.assetId)}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors flex items-center justify-center gap-1"
                    >
                      <FileText className="w-3 h-3" />
                      <span>Revitalization Plan</span>
                    </button>

                    <button
                      onClick={() => handleRequestGeminiExplanation(model, 'EN')}
                      className="px-2.5 py-1.5 rounded-lg bg-purple-950/70 hover:bg-purple-900/80 border border-purple-500/40 text-purple-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                      title="Explain this asset's intelligence using explainable Gemini AI"
                    >
                      <Sparkles className="w-3 h-3 text-purple-300" />
                      <span>AI Brief</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 5. UPGRADED REVITALIZATION PLAN MODAL (Derived Deterministically) */}
      {activePlanModel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="max-w-2xl w-full p-6 rounded-2xl bg-[#091129] border border-amber-500 shadow-2xl text-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="font-bold text-base text-white">
                    SAMPADA Asset Revitalization Plan
                  </h3>
                  <span className="text-[10px] text-slate-400 font-mono uppercase">
                    Autonomous Multi-Department Protocol
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedAssetIdForPlan(null)}
                className="text-slate-400 hover:text-white text-xs px-2 py-1 bg-slate-800 rounded"
              >
                ✕ Close
              </button>
            </div>

            {/* Target Asset Overview */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-amber-400 uppercase font-bold">
                  Target Node: {activePlanModel.asset.name}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${activePlanModel.utilizationHealthColor.badge}`}>
                  {activePlanModel.utilizationHealth}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Department: <strong className="text-white">{activePlanModel.asset.department}</strong> • District: <strong className="text-white">{activePlanModel.district}</strong> • Capacity: {activePlanModel.asset.capacity} seats
              </p>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/70 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Annual Upkeep</span>
                  <strong className="text-white">₹{(activePlanModel.annualMaintenanceCost / 100000).toFixed(1)} Lakhs</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Idle Exposure</span>
                  <strong className="text-red-400">{activePlanModel.exposureFormatted}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Opportunity Score</span>
                  <strong className="text-cyan-400">{activePlanModel.activationOpportunityScore}/100</strong>
                </div>
              </div>
            </div>

            {/* Prescribed Action Strategy */}
            <div>
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-white">
                  Prescribed Strategy: {activePlanModel.recommendedAction.primaryAction}
                </h4>
                <span className="text-emerald-400 text-xs font-mono font-bold">
                  +{activePlanModel.recommendedAction.projectedUtilizationGainPercent}% Projected Gain
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {activePlanModel.recommendedAction.rationale}
              </p>
            </div>

            {/* Action Steps */}
            <div className="space-y-2 text-xs">
              <span className="text-[11px] uppercase font-bold text-slate-400 block">
                Execution Steps:
              </span>
              {activePlanModel.recommendedAction.revitalizationSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white text-xs block">Step {idx + 1}:</strong>
                    <p className="text-slate-300 text-[11px] mt-0.5 leading-relaxed">{step}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* District Alignment Context */}
            <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800/80 text-xs space-y-1">
              <span className="text-[10px] font-bold text-purple-300 uppercase block">
                District Demand Grounding ({activePlanModel.district})
              </span>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                {activePlanModel.facilityAlignmentDetails}
              </p>
            </div>

            {/* Modal Footer */}
            <div className="pt-2 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs border-t border-slate-800">
              <span className="text-slate-400 font-mono text-[11px]">
                Ground Truth: SAMPADA Ledger &amp; Live Registry Data
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedAssetIdForPlan(null)}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
                >
                  Close
                </button>

                <button
                  onClick={() => {
                    if (onUpdateAssetStatus && activePlanModel.asset.status === 'Idle') {
                      onUpdateAssetStatus(activePlanModel.assetId, 'Reserved');
                    }
                    setSelectedAssetIdForPlan(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg"
                >
                  <BookmarkPlus className="w-4 h-4" />
                  <span>Adopt &amp; Stage Activation</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. GEMINI EXPLAINABLE AI MODAL (STEP 11) */}
      {activeGeminiModel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="max-w-2xl w-full p-6 rounded-2xl bg-[#0b1026] border border-purple-500/80 shadow-2xl text-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-400" />
                <div>
                  <h3 className="font-bold text-base text-white">
                    Explainable AI: Asset Intelligence Brief
                  </h3>
                  <span className="text-[10px] text-purple-300 font-mono">
                    Grounded strictly in deterministic calculations • No score tampering
                  </span>
                </div>
              </div>
              <button
                onClick={() => {
                  setGeminiTargetAssetId(null);
                  setGeminiExplanation(null);
                }}
                className="text-slate-400 hover:text-white text-xs px-2 py-1 bg-slate-800 rounded"
              >
                ✕ Close
              </button>
            </div>

            {/* Target Asset Sub-Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800/80 text-xs">
              <div>
                <strong className="text-white text-sm">{activeGeminiModel.asset.name}</strong>
                <span className="text-slate-400 block text-[11px]">
                  {activeGeminiModel.asset.department} • {activeGeminiModel.district}
                </span>
              </div>

              {/* Language Selection Buttons */}
              <div className="flex items-center gap-1.5 p-1 rounded-lg bg-slate-900 border border-slate-800">
                <button
                  onClick={() => handleRequestGeminiExplanation(activeGeminiModel, 'EN')}
                  className={`px-2 py-1 rounded text-[11px] font-semibold transition-all ${
                    geminiLanguage === 'EN'
                      ? 'bg-purple-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  English
                </button>
                <button
                  onClick={() => handleRequestGeminiExplanation(activeGeminiModel, 'HI')}
                  className={`px-2 py-1 rounded text-[11px] font-semibold transition-all ${
                    geminiLanguage === 'HI'
                      ? 'bg-purple-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  हिन्दी
                </button>
                <button
                  onClick={() => handleRequestGeminiExplanation(activeGeminiModel, 'HING')}
                  className={`px-2 py-1 rounded text-[11px] font-semibold transition-all ${
                    geminiLanguage === 'HING'
                      ? 'bg-purple-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Hinglish
                </button>
              </div>
            </div>

            {/* Content Area */}
            {geminiLoading ? (
              <div className="p-10 text-center space-y-3">
                <Loader2 className="w-8 h-8 text-purple-400 animate-spin mx-auto" />
                <p className="text-xs text-purple-200">
                  Synthesizing administrative briefing from live registry metrics...
                </p>
                <span className="text-[10px] text-slate-500 block font-mono">
                  Grounding: Utilization Health ({activeGeminiModel.utilizationHealth}) • Idle Cost ({activeGeminiModel.exposureFormatted}) • Opportunity ({activeGeminiModel.activationOpportunityScore}/100)
                </span>
              </div>
            ) : geminiError ? (
              <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-300 space-y-2">
                <p>{geminiError}</p>
                <button
                  onClick={() => handleRequestGeminiExplanation(activeGeminiModel)}
                  className="px-3 py-1 bg-red-900/60 rounded text-[11px] font-semibold hover:bg-red-800"
                >
                  Retry Briefing
                </button>
              </div>
            ) : geminiExplanation ? (
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-3 leading-relaxed">
                <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-purple-300">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  Administrative Briefing ({geminiLanguage})
                </div>
                <div className="text-slate-200 whitespace-pre-wrap text-xs leading-relaxed font-sans">
                  {geminiExplanation}
                </div>
              </div>
            ) : null}

            {/* Grounding Fact Audit Panel */}
            <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80 text-[11px] space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                Deterministic State Verified by SAMPADA:
              </span>
              <ul className="text-slate-400 space-y-0.5 list-disc list-inside text-[10px]">
                <li>Utilization Health: <strong className="text-white">{activeGeminiModel.utilizationHealth}</strong> ({activeGeminiModel.asset.utilizationScore}%)</li>
                <li>Estimated Prototype Idle Cost Exposure: <strong className="text-red-400">{activeGeminiModel.exposureFormatted}</strong> / ₹{(activeGeminiModel.annualMaintenanceCost / 100000).toFixed(1)}L annual upkeep</li>
                <li>Activation Opportunity Score: <strong className="text-cyan-400">{activeGeminiModel.activationOpportunityScore}/100</strong> ({activeGeminiModel.activationOpportunityCategory})</li>
                <li>Predictive Pressure: <strong className="text-amber-400">{activeGeminiModel.futurePressureScore}/100</strong> ({activeGeminiModel.futurePressureCategory})</li>
              </ul>
            </div>

            {/* Modal Footer */}
            <div className="pt-2 flex justify-between items-center text-xs border-t border-slate-800">
              <span className="text-[10px] text-slate-500 font-mono">
                Model: Gemini 3.8 Flash • Zero-Tampering Policy
              </span>
              <button
                onClick={() => {
                  setGeminiTargetAssetId(null);
                  setGeminiExplanation(null);
                }}
                className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

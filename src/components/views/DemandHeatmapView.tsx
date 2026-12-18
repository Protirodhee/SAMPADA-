import React, { useState, useMemo } from 'react';
import {
  Flame,
  MapPin,
  TrendingUp,
  AlertOctagon,
  Sparkles,
  BarChart3,
  CheckCircle2,
  Filter,
  ArrowRight,
  ShieldCheck,
  Building,
  Globe,
  X,
  Loader2,
  Activity,
  Info,
  Layers,
  Maximize2,
  Sliders,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';
import {
  PublicAsset,
  AllocationRecord,
  ReallocationHistoryItem,
  ActivityNotification,
  ResourceStatus,
} from '../../types';
import {
  calculateDistrictDemandIntelligence,
  DistrictDemandModel,
  DemandCategory,
  SECTOR_MAPPINGS,
} from '../../services/demandIntelligenceEngine';
import { explainDistrictDemandPressureClient } from '../../services/geminiService';

interface DemandHeatmapViewProps {
  assets?: PublicAsset[];
  allocations?: AllocationRecord[];
  reallocationHistory?: ReallocationHistoryItem[];
  activityFeed?: ActivityNotification[];
  isEmergencyActive?: boolean;
  onSelectAssetForTwin?: (asset: PublicAsset) => void;
  onRequestAllocation?: (asset: PublicAsset) => void;
  onNavigate?: (page: string) => void;
  onUpdateAssetStatus?: (assetId: string, status: ResourceStatus) => void;
}

export const DemandHeatmapView: React.FC<DemandHeatmapViewProps> = ({
  assets = [],
  allocations = [],
  reallocationHistory = [],
  activityFeed = [],
  isEmergencyActive = false,
  onSelectAssetForTwin,
  onRequestAllocation,
  onNavigate,
  onUpdateAssetStatus,
}) => {
  // Dynamic filter state
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDistrictFilter, setSelectedDistrictFilter] = useState<string>('All');
  const [selectedPriorityFilter, setSelectedPriorityFilter] = useState<string>('All');
  const [emergencyFilterOnly, setEmergencyFilterOnly] = useState<boolean>(false);

  // View presentation state
  const [viewMode, setViewMode] = useState<'map' | 'cards'>('map');
  const [selectedDistrictName, setSelectedDistrictName] = useState<string>('Jaipur');
  const [hoveredDistrictName, setHoveredDistrictName] = useState<string | null>(null);
  const [mobilizeSuccess, setMobilizeSuccess] = useState<boolean>(false);

  // Gemini Explanation Layer state
  const [explanationState, setExplanationState] = useState<{
    isOpen: boolean;
    isLoading: boolean;
    text: string;
    language: 'EN' | 'HI' | 'HING';
    error: string | null;
  }>({
    isOpen: false,
    isLoading: false,
    text: '',
    language: 'HING',
    error: null,
  });

  const categories = [
    'All',
    'Digital Training',
    'Skill Development',
    'Community Events',
    'Healthcare Programs',
    'Sports Facilities',
    'Education',
  ];

  const priorityOptions = [
    'All',
    'Level 1: Community',
    'Level 2: Skill & Education',
    'Level 3: Inter-Departmental',
    'Level 4: Public Health',
    'Level 5: Disaster Emergency',
  ];

  const allDistrictNames = ['All', 'Delhi', 'Jaipur', 'Bhopal', 'Pune', 'Indore', 'Lucknow', 'Ahmedabad'];

  // Calculate live deterministic demand intelligence using current state & filters
  const demandSummary = useMemo(() => {
    return calculateDistrictDemandIntelligence({
      assets,
      allocations,
      reallocationHistory,
      activityFeed,
      isEmergencyActive: isEmergencyActive || emergencyFilterOnly,
      filters: {
        district: selectedDistrictFilter,
        category: selectedCategory,
        priorityLevel: selectedPriorityFilter,
        emergencyOnly: emergencyFilterOnly,
      },
    });
  }, [
    assets,
    allocations,
    reallocationHistory,
    activityFeed,
    isEmergencyActive,
    selectedDistrictFilter,
    selectedCategory,
    selectedPriorityFilter,
    emergencyFilterOnly,
  ]);

  // Currently inspected district model (fallback to highest deficit district or first in list)
  const activeDistrictModel: DistrictDemandModel | null = useMemo(() => {
    if (demandSummary.districts.length === 0) return null;
    const found = demandSummary.districts.find(
      (d) => d.district.toLowerCase() === selectedDistrictName.toLowerCase()
    );
    return found || demandSummary.highestDeficitDistrict || demandSummary.districts[0];
  }, [demandSummary, selectedDistrictName]);

  const handleDistrictSelect = (district: string) => {
    setSelectedDistrictName(district);
    // Close explanation if switching districts
    setExplanationState((prev) => ({ ...prev, isOpen: false }));
  };

  const handleActivateCluster = () => {
    setMobilizeSuccess(true);
    setTimeout(() => setMobilizeSuccess(false), 4500);
  };

  // Trigger Gemini Plain-Language Explanation of Calculated District Pressure
  const handleExplainDistrict = async (
    targetModel: DistrictDemandModel,
    lang: 'EN' | 'HI' | 'HING' = explanationState.language
  ) => {
    setExplanationState({
      isOpen: true,
      isLoading: true,
      text: '',
      language: lang,
      error: null,
    });

    try {
      const payload = {
        district: targetModel.district,
        demandCategory: targetModel.demandCategory,
        infrastructureGapScore: targetModel.infrastructureGapScore,
        gapInterpretation: targetModel.gapScoreInterpretation,
        activeRequests: targetModel.activeAllocationRequests,
        totalRequestedSeats: targetModel.totalRequestedCapacity,
        availableSuitableCapacity: targetModel.availableSuitableCapacity,
        totalIdleCapacity: targetModel.totalIdleCapacity,
        capacityDeficit: targetModel.capacityDeficit,
        utilizationPressurePercent: targetModel.utilizationPressurePercent,
        reallocationsCount: targetModel.reallocationCount,
        emergencyReadyCapacity: targetModel.emergencyReadyCapacity,
        isEmergencyActive,
        deterministicInsight: targetModel.insight,
        recommendedAction: targetModel.recommendedAction,
      };

      const result = await explainDistrictDemandPressureClient({
        districtModel: payload,
        language: lang,
      });

      if (result.success && result.explanation) {
        setExplanationState((prev) => ({
          ...prev,
          isLoading: false,
          text: result.explanation!,
        }));
      } else {
        // Fallback explanation grounded in deterministic numbers if Gemini service is unavailable
        const fallback =
          lang === 'HI'
            ? `${targetModel.district} जिले में Infrastructure Gap Score ${targetModel.infrastructureGapScore}/100 है। कुल मांग ${targetModel.totalRequestedCapacity} सीटों की है जबकि उपलब्ध क्षमता ${targetModel.availableSuitableCapacity} सीटें हैं। ${targetModel.insight}`
            : lang === 'HING'
            ? `${targetModel.district} district ka Infrastructure Gap Score ${targetModel.infrastructureGapScore}/100 calculate hua hai. Requested demand ${targetModel.totalRequestedCapacity} seats hai aur available capacity ${targetModel.availableSuitableCapacity} seats hai. ${targetModel.insight} Recommendation: ${targetModel.recommendedAction}`
            : `District ${targetModel.district} has an Infrastructure Gap Score of ${targetModel.infrastructureGapScore}/100 (${targetModel.gapScoreInterpretation}). Total demand is ${targetModel.totalRequestedCapacity} seats vs. available idle capacity of ${targetModel.availableSuitableCapacity} seats. ${targetModel.insight} Recommendation: ${targetModel.recommendedAction}`;

        setExplanationState((prev) => ({
          ...prev,
          isLoading: false,
          text: fallback,
        }));
      }
    } catch (err: any) {
      setExplanationState((prev) => ({
        ...prev,
        isLoading: false,
        error: 'AI explanation currently unavailable. Core deterministic calculation remains active.',
      }));
    }
  };

  const getDemandColorClasses = (category: DemandCategory) => {
    switch (category) {
      case 'Critical Demand':
        return {
          badge: 'bg-red-50 text-red-800 border-red-200',
          pin: '#dc2626',
          glow: 'transparent',
          border: 'border-red-200',
          bg: 'bg-red-50/50',
        };
      case 'High Demand':
        return {
          badge: 'bg-amber-50 text-amber-800 border-amber-200',
          pin: '#d97706',
          glow: 'transparent',
          border: 'border-amber-200',
          bg: 'bg-amber-50/50',
        };
      case 'Moderate Demand':
        return {
          badge: 'bg-blue-50 text-blue-800 border-blue-200',
          pin: '#2563eb',
          glow: 'transparent',
          border: 'border-blue-200',
          bg: 'bg-blue-50/50',
        };
      case 'Low Demand':
      default:
        return {
          badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          pin: '#059669',
          glow: 'transparent',
          border: 'border-emerald-200',
          bg: 'bg-emerald-50/50',
        };
    }
  };

  return (
    <div id="demand-heatmap-view" className="space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="p-5 rounded-lg bg-white border border-stone-200 shadow-xs relative overflow-hidden text-slate-900">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-mono font-semibold tracking-wider px-2 py-0.5 rounded bg-stone-100 text-slate-700 border border-stone-200 uppercase">
                GIS DEMAND INTELLIGENCE ENGINE
              </span>
              <span className="text-xs text-slate-500">Citizen & Civic Allocation Analytics</span>
              {isEmergencyActive && (
                <span className="text-[10px] px-2 py-0.5 rounded bg-red-50 text-red-800 border border-red-300 font-semibold">
                  EMERGENCY MODE ACTIVE
                </span>
              )}
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Infrastructure Demand & Gap Intelligence
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
              Dynamically calculates district infrastructure deficits, utilization pressure, and idle absorption opportunity in real-time from active allocations, asset states, and recall events.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="px-3 py-1.5 rounded-md bg-stone-50 border border-stone-200 text-xs">
              <span className="text-slate-500 block text-[10px]">National Gap Index</span>
              <strong className={`font-mono text-sm ${
                demandSummary.overallGapScore > 50 ? 'text-amber-700' : 'text-emerald-700'
              }`}>
                {demandSummary.overallGapScore}/100 ({demandSummary.overallDemandCategory})
              </strong>
            </div>

            <div className="px-3 py-1.5 rounded-md bg-stone-50 border border-stone-200 text-xs">
              <span className="text-slate-500 block text-[10px]">Districts Tracked</span>
              <strong className="text-slate-900 font-mono text-sm">{demandSummary.districts.length} Hubs</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Critical Highlight Banner: Dynamic Selected District Intelligence */}
      {activeDistrictModel && (
        <div className="p-4 rounded-lg bg-white border border-stone-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className={`p-2.5 rounded-md ${
              activeDistrictModel.demandCategory === 'Critical Demand'
                ? 'bg-red-600 text-white'
                : activeDistrictModel.demandCategory === 'High Demand'
                ? 'bg-amber-600 text-white'
                : 'bg-emerald-600 text-white'
            } shrink-0 font-bold`}>
              <AlertOctagon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                  District Intelligence Profile • {activeDistrictModel.district}
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded font-medium border ${getDemandColorClasses(activeDistrictModel.demandCategory).badge}`}>
                  {activeDistrictModel.demandCategory} • Gap Score: {activeDistrictModel.infrastructureGapScore}/100
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  ({activeDistrictModel.gapScoreInterpretation})
                </span>
              </div>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                “{activeDistrictModel.insight}”
              </p>
              <p className="text-xs text-emerald-800 font-semibold mt-1 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span>Operational Action: “{activeDistrictModel.recommendedAction}”</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              id="btn-explain-district-demand"
              type="button"
              onClick={() => handleExplainDistrict(activeDistrictModel)}
              className="px-3 py-2 rounded-md bg-white hover:bg-stone-50 border border-stone-300 text-slate-700 font-medium text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-700" />
              <span>Explain Pressure AI</span>
            </button>

            <button
              id="btn-activate-nearby-labs"
              type="button"
              onClick={handleActivateCluster}
              className="px-4 py-2 rounded-md bg-amber-600 hover:bg-amber-700 text-white font-medium text-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{mobilizeSuccess ? 'Mobilization Notice Sent!' : 'Mobilize District Buffer'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Gemini Plain-Language Explanation Panel (Step 11) */}
      {explanationState.isOpen && activeDistrictModel && (
        <div className="p-4 rounded-lg bg-stone-50 border border-stone-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-stone-200 pb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-700" />
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                Gemini District Infrastructure Analysis • {activeDistrictModel.district}
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-stone-100 text-slate-700 border border-stone-200 font-mono font-medium">
                Deterministic Grounding
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Language switcher */}
              <div className="flex items-center gap-1 bg-white p-0.5 rounded border border-stone-200 text-[10px]">
                <Globe className="w-3 h-3 text-slate-500 ml-1" />
                {(['HING', 'EN', 'HI'] as const).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => handleExplainDistrict(activeDistrictModel, lang)}
                    disabled={explanationState.isLoading}
                    className={`px-1.5 py-0.5 rounded font-bold cursor-pointer transition-colors ${
                      explanationState.language === lang
                        ? 'bg-amber-600 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setExplanationState((prev) => ({ ...prev, isOpen: false }))}
                className="p-1 rounded hover:bg-stone-200 text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {explanationState.isLoading ? (
            <div className="py-4 flex items-center justify-center gap-2 text-xs text-amber-800">
              <Loader2 className="w-4 h-4 animate-spin text-amber-700" />
              <span>Synthesizing district intelligence brief with Gemini 3.8 Flash...</span>
            </div>
          ) : explanationState.error ? (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div>{explanationState.error}</div>
            </div>
          ) : (
            <div className="text-xs text-slate-800 leading-relaxed whitespace-pre-line bg-white p-3.5 rounded-md border border-stone-200">
              {explanationState.text}
            </div>
          )}
        </div>
      )}

      {/* Dynamic Filter Controls Bar (Step 6) */}
      <div className="p-3.5 rounded-lg bg-white border border-stone-200 shadow-xs space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Category Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <Filter className="w-3.5 h-3.5 text-slate-500 shrink-0 mr-1" />
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-amber-600 text-white font-semibold'
                    : 'bg-stone-50 text-slate-700 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-1 bg-stone-100 p-0.5 rounded-md border border-stone-200">
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'map'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>GIS Spatial Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>District Cards</span>
            </button>
          </div>
        </div>

        {/* Secondary Filter Dropdowns */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-200 text-[11px]">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 font-medium">Filter District:</span>
              <select
                value={selectedDistrictFilter}
                onChange={(e) => setSelectedDistrictFilter(e.target.value)}
                className="px-2 py-1 text-xs rounded-md bg-stone-50 border border-stone-300 text-slate-800 focus:outline-none focus:border-amber-600"
              >
                {allDistrictNames.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 font-medium">Filter Priority:</span>
              <select
                value={selectedPriorityFilter}
                onChange={(e) => setSelectedPriorityFilter(e.target.value)}
                className="px-2 py-1 text-xs rounded-md bg-stone-50 border border-stone-300 text-slate-800 focus:outline-none focus:border-amber-600"
              >
                {priorityOptions.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 select-none">
              <input
                type="checkbox"
                checked={emergencyFilterOnly}
                onChange={(e) => setEmergencyFilterOnly(e.target.checked)}
                className="rounded border-stone-300 text-amber-600 focus:ring-amber-500"
              />
              <span>Emergency Ready Shelters Only</span>
            </label>
          </div>

          {(selectedCategory !== 'All' || selectedDistrictFilter !== 'All' || selectedPriorityFilter !== 'All' || emergencyFilterOnly) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSelectedDistrictFilter('All');
                setSelectedPriorityFilter('All');
                setEmergencyFilterOnly(false);
              }}
              className="text-amber-700 hover:text-amber-800 underline text-[11px] cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (6 Cols): Live Geospatial Map OR District Cards */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-700" />
              <span>National Spatial Demand Heatmap ({demandSummary.districts.length} Districts)</span>
            </h3>
            <span className="text-[10px] text-slate-500 font-mono">
              Live State Reactive
            </span>
          </div>

          {viewMode === 'map' ? (
            /* Interactive Spatial SVG Map (Step 5) */
            <div className="relative rounded-lg bg-white border border-stone-200 p-4 overflow-hidden shadow-xs">
              {/* Subtle grid pattern */}
              <div className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:24px_24px]" />

              {/* Map Legend Overlay */}
              <div className="absolute top-3 right-3 p-2.5 rounded-md bg-white border border-stone-200 text-[10px] space-y-1 shadow-xs z-10 hidden sm:block">
                <div className="font-bold text-slate-800 mb-0.5 uppercase tracking-wide">Infrastructure Gap Scale</div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
                  <span className="text-slate-700">Critical Gap (76-100)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-600" />
                  <span className="text-slate-700">High Gap (51-75)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                  <span className="text-slate-700">Moderate Gap (26-50)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                  <span className="text-slate-700">Low Gap (0-25)</span>
                </div>
              </div>

              {/* Bharat SVG Map */}
              <div className="relative w-full h-[400px] flex items-center justify-center bg-[#F8FAFC] rounded-md border border-stone-200">
                <svg viewBox="0 0 650 720" className="w-full h-full max-h-[390px] object-contain select-none">
                  {/* India Border Outline */}
                  <path
                    d="M 330 65 
                       L 365 95 L 390 125 L 430 145 L 460 170 L 490 200 L 520 220 
                       L 550 215 L 590 210 L 610 230 L 600 260 L 560 270 L 540 285 
                       L 500 290 L 480 320 L 470 360 L 450 400 L 430 450 L 400 500 
                       L 370 560 L 340 620 L 320 660 L 310 650 L 290 590 L 270 520 
                       L 250 460 L 230 420 L 200 400 L 170 380 L 190 350 L 220 330 
                       L 250 310 L 260 270 L 270 230 L 280 180 L 300 130 Z"
                    fill="#E2E8F0"
                    stroke="#94A3B8"
                    strokeWidth="1.5"
                  />

                  {/* Internal grid references */}
                  <line x1="260" y1="270" x2="480" y2="290" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="230" y1="420" x2="450" y2="400" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="330" y1="65" x2="320" y2="660" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />

                  {/* Precise District Nodes */}
                  {demandSummary.districts.map((dist) => {
                    const isSelected = selectedDistrictName.toLowerCase() === dist.district.toLowerCase();
                    const colorData = getDemandColorClasses(dist.demandCategory);

                    return (
                      <g
                        key={dist.district}
                        className="cursor-pointer group"
                        onClick={() => handleDistrictSelect(dist.district)}
                        onMouseEnter={() => setHoveredDistrictName(dist.district)}
                        onMouseLeave={() => setHoveredDistrictName(null)}
                      >
                        {/* Selected district indicator ring */}
                        {isSelected && (
                          <circle
                            cx={dist.coordinates.x}
                            cy={dist.coordinates.y}
                            r={14}
                            fill="none"
                            stroke="#0f172a"
                            strokeWidth="1.5"
                          />
                        )}

                        {/* Precise Pin Circle */}
                        <circle
                          cx={dist.coordinates.x}
                          cy={dist.coordinates.y}
                          r={isSelected ? 8 : 6}
                          fill={colorData.pin}
                          stroke="#ffffff"
                          strokeWidth={2}
                        />

                        {/* District Name Label */}
                        <text
                          x={dist.coordinates.x}
                          y={dist.coordinates.y - (isSelected ? 14 : 11)}
                          fill={isSelected ? '#0f172a' : '#475569'}
                          fontSize={isSelected ? '11' : '10'}
                          fontWeight="bold"
                          textAnchor="middle"
                          className="select-none pointer-events-none"
                        >
                          {dist.district.toUpperCase()} ({dist.infrastructureGapScore})
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-stone-200 mt-2">
                <span>Select any node to inspect the 9-point District Intelligence Profile.</span>
                <span className="font-mono font-semibold text-amber-700">Selected: {activeDistrictModel?.district}</span>
              </div>
            </div>
          ) : (
            /* Cards View Mode */
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1 scrollbar-thin">
              {demandSummary.districts.map((dist) => {
                const isSelected = selectedDistrictName.toLowerCase() === dist.district.toLowerCase();
                const colors = getDemandColorClasses(dist.demandCategory);

                return (
                  <div
                    key={dist.district}
                    onClick={() => handleDistrictSelect(dist.district)}
                    className={`p-4 rounded-lg border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-amber-50/50 border-amber-400 shadow-xs'
                        : 'bg-white border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            {dist.district} District
                          </span>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${colors.badge}`}>
                            {dist.demandCategory}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          {dist.totalAssets} Registered Infrastructure Nodes
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-slate-500 block">Gap Score</span>
                        <span className={`text-base font-bold font-mono ${
                          dist.infrastructureGapScore > 50 ? 'text-red-700' : 'text-emerald-700'
                        }`}>
                          {dist.infrastructureGapScore}/100
                        </span>
                      </div>
                    </div>

                    {/* Deficit metrics */}
                    <div className="grid grid-cols-4 gap-2 mt-2 p-2 rounded-md bg-stone-50 border border-stone-200 text-center text-xs">
                      <div>
                        <span className="text-slate-500 block text-[10px]">Requests</span>
                        <span className="font-bold text-slate-900">{dist.activeAllocationRequests} ({dist.totalRequestedCapacity} seats)</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">Idle Supply</span>
                        <span className="font-bold text-emerald-700">{dist.totalIdleCapacity} seats</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">Utilization</span>
                        <span className="font-bold text-amber-700">{dist.utilizationPressurePercent}%</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">Net Deficit</span>
                        <span className={`font-bold ${dist.capacityDeficit > 0 ? 'text-red-700' : 'text-slate-600'}`}>
                          {dist.capacityDeficit > 0 ? `-${dist.capacityDeficit}` : '0'}
                        </span>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-600 mt-2 italic line-clamp-2">
                      “{dist.insight}”
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* 9-Point District Intelligence Profile Card (Step 5) */}
          {activeDistrictModel && (
            <div className="p-4 rounded-lg bg-white border border-stone-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-amber-700" />
                  <h4 className="text-xs font-bold uppercase tracking-wide text-slate-900">
                    {activeDistrictModel.district} • 9-Point Deterministic Metrics
                  </h4>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded font-bold border ${getDemandColorClasses(activeDistrictModel.demandCategory).badge}`}>
                  Gap Score: {activeDistrictModel.infrastructureGapScore}/100
                </span>
              </div>

              {/* 9 Required Metrics Grid */}
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="p-2.5 rounded-md bg-stone-50 border border-stone-200">
                  <span className="text-slate-500 block text-[10px]">1. Demand Category</span>
                  <span className="font-bold text-slate-900 mt-0.5 block">{activeDistrictModel.demandCategory}</span>
                </div>

                <div className="p-2.5 rounded-md bg-stone-50 border border-stone-200">
                  <span className="text-slate-500 block text-[10px]">2. Gap Score</span>
                  <span className="font-bold text-amber-700 mt-0.5 block font-mono">
                    {activeDistrictModel.infrastructureGapScore}/100
                  </span>
                </div>

                <div className="p-2.5 rounded-md bg-stone-50 border border-stone-200">
                  <span className="text-slate-500 block text-[10px]">3. Active Demand</span>
                  <span className="font-bold text-slate-900 mt-0.5 block">
                    {activeDistrictModel.activeAllocationRequests} req ({activeDistrictModel.totalRequestedCapacity} seats)
                  </span>
                </div>

                <div className="p-2.5 rounded-md bg-stone-50 border border-stone-200">
                  <span className="text-slate-500 block text-[10px]">4. Available Capacity</span>
                  <span className="font-bold text-emerald-700 mt-0.5 block">
                    {activeDistrictModel.availableSuitableCapacity} seats
                  </span>
                </div>

                <div className="p-2.5 rounded-md bg-stone-50 border border-stone-200">
                  <span className="text-slate-500 block text-[10px]">5. Idle Capacity</span>
                  <span className="font-bold text-blue-700 mt-0.5 block">
                    {activeDistrictModel.totalIdleCapacity} seats ({activeDistrictModel.idleAssetCount} nodes)
                  </span>
                </div>

                <div className="p-2.5 rounded-md bg-stone-50 border border-stone-200">
                  <span className="text-slate-500 block text-[10px]">6. Utilization Pressure</span>
                  <span className="font-bold text-amber-700 mt-0.5 block">
                    {activeDistrictModel.utilizationPressurePercent}%
                  </span>
                </div>

                <div className="p-2.5 rounded-md bg-stone-50 border border-stone-200">
                  <span className="text-slate-500 block text-[10px]">7. Conflict Pressure</span>
                  <span className="font-bold text-slate-800 mt-0.5 block">
                    {activeDistrictModel.reallocationCount} reallocations
                  </span>
                </div>

                <div className="p-2.5 rounded-md bg-stone-50 border border-stone-200">
                  <span className="text-slate-500 block text-[10px]">8. Emergency Readiness</span>
                  <span className="font-bold text-emerald-700 mt-0.5 block">
                    {activeDistrictModel.emergencyReadyCapacity} shelter seats
                  </span>
                </div>

                <div className="p-2.5 rounded-md bg-stone-50 border border-stone-200">
                  <span className="text-slate-500 block text-[10px]">9. Idle Opportunity</span>
                  <span className="font-bold text-slate-900 mt-0.5 block font-mono">
                    {activeDistrictModel.idleOpportunityScore}% reserve
                  </span>
                </div>
              </div>

              {/* District Asset Quick List & Status Change Test Controls (Step 9 & 13) */}
              <div className="pt-2 border-t border-stone-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-slate-800">
                    Infrastructure Assets in {activeDistrictModel.district} ({activeDistrictModel.keyAssets.length}):
                  </span>
                  <span className="text-[10px] text-slate-500">
                    Click status to test live reactivity
                  </span>
                </div>

                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {activeDistrictModel.keyAssets.map((asset) => {
                    const fullAsset = assets.find((a) => a.id === asset.id);

                    return (
                      <div
                        key={asset.id}
                        className="flex items-center justify-between p-2 rounded-md bg-stone-50 border border-stone-200 text-xs"
                      >
                        <div className="flex items-center gap-2 truncate mr-2">
                          <span className="text-slate-900 font-medium truncate">{asset.name}</span>
                          <span className="text-[10px] text-slate-500 font-mono shrink-0">({asset.capacity} seats)</span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {/* Interactive status badge to toggle Idle <-> Reserved for TEST 4 */}
                          <button
                            type="button"
                            title="Click to toggle status for live reactivity testing"
                            onClick={() => {
                              if (onUpdateAssetStatus) {
                                const next = asset.status === 'Idle' ? 'Reserved' : 'Idle';
                                onUpdateAssetStatus(asset.id, next);
                              }
                            }}
                            className={`text-[10px] font-bold px-2 py-0.5 rounded cursor-pointer transition-colors ${
                              asset.status === 'Idle'
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                                : asset.status === 'Active'
                                ? 'bg-amber-50 text-amber-800 border border-amber-300'
                                : 'bg-stone-100 text-slate-700 border border-stone-300 hover:bg-stone-200'
                            }`}
                          >
                            {asset.status} ⇄
                          </button>

                          {fullAsset && onSelectAssetForTwin && (
                            <button
                              type="button"
                              onClick={() => onSelectAssetForTwin(fullAsset)}
                              className="p-1 rounded hover:bg-stone-200 text-slate-500 hover:text-slate-800"
                              title="Inspect Digital Twin"
                            >
                              <Maximize2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column (6 Cols): Analytical Charts & Authentic Trajectory (Step 8 & 10) */}
        <div className="lg:col-span-6 space-y-4">
          {/* Chart 1: Live Sector Demand vs Supply Breakdown (Step 8) */}
          <div className="p-4 rounded-lg bg-white border border-stone-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-amber-700" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Demand vs Active Supply by Civic Sector
                </h3>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">Live Allocated Seats</span>
            </div>

            <div className="space-y-3 pt-2 text-xs">
              {demandSummary.sectorBreakdown.map((sec, i) => {
                const totalBar = Math.max(1, sec.totalDemandSeats + sec.availableSupplySeats);
                const demandPercent = Math.min(100, Math.round((sec.totalDemandSeats / totalBar) * 100));
                const supplyPercent = Math.max(0, 100 - demandPercent);

                return (
                  <div key={i} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-800">{sec.sector}</span>
                      <span className="text-slate-500 font-mono">
                        Demand: <strong className="text-red-700">{sec.totalDemandSeats}</strong> | Supply:{' '}
                        <strong className="text-emerald-700">{sec.availableSupplySeats}</strong>
                      </span>
                    </div>

                    <div className="w-full h-2.5 rounded-full bg-stone-100 flex overflow-hidden border border-stone-200">
                      <div
                        style={{ width: `${Math.max(5, sec.fulfillmentPercent)}%` }}
                        className="bg-emerald-600 h-full rounded-l transition-all duration-500"
                        title={`Fulfilled: ${sec.fulfillmentPercent}%`}
                      />
                      <div
                        style={{ width: `${Math.max(0, 100 - sec.fulfillmentPercent)}%` }}
                        className="bg-red-500/80 h-full rounded-r transition-all duration-500"
                        title={`Unmet Gap: ${sec.unmetGapSeats} seats`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-[10px] text-slate-500 pt-2 border-t border-stone-200">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-600" /> Fulfilled Infrastructure
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-red-500" /> Unmet Deficit Gap
              </span>
            </div>
          </div>

          {/* Chart 2: District Utilization & Gap Score Multi-Bar (Step 8) */}
          <div className="p-4 rounded-lg bg-white border border-stone-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-700" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Utilization Pressure vs Infrastructure Gap
                </h3>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">Normalized (0-100)</span>
            </div>

            <div className="space-y-2 pt-1 text-xs">
              {(demandSummary?.districts || []).slice(0, 6).map((dist) => (
                <div key={dist.district} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-800 font-medium">{dist.district}</span>
                    <span className="font-mono text-[10px] text-slate-500">
                      Util: <strong className="text-amber-700">{dist.utilizationPressurePercent}%</strong> | Gap:{' '}
                      <strong className={dist.infrastructureGapScore > 50 ? 'text-red-700' : 'text-emerald-700'}>
                        {dist.infrastructureGapScore}
                      </strong>
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="w-full h-2 rounded-full bg-stone-100 overflow-hidden border border-stone-200">
                      <div
                        style={{ width: `${dist.utilizationPressurePercent}%` }}
                        className="bg-amber-600 h-full rounded-full transition-all duration-500"
                        title={`Utilization: ${dist.utilizationPressurePercent}%`}
                      />
                    </div>
                    <div className="w-full h-2 rounded-full bg-stone-100 overflow-hidden border border-stone-200">
                      <div
                        style={{ width: `${dist.infrastructureGapScore}%` }}
                        className={`h-full rounded-full transition-all duration-500 ${
                          dist.infrastructureGapScore > 50 ? 'bg-red-600' : 'bg-emerald-600'
                        }`}
                        title={`Gap Score: ${dist.infrastructureGapScore}`}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between text-[10px] text-slate-500 pt-2 border-t border-stone-200">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-600" /> Utilization Pressure %
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-red-600" /> Infrastructure Gap Score
              </span>
            </div>
          </div>

          {/* Chart 3: Authentic Infrastructure Trajectory from Genuine Ledger (Step 10) */}
          <div className="p-4 rounded-lg bg-white border border-stone-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-700" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Infrastructure Trajectory & Ledger Trend
                </h3>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold">
                Computed from Live Records
              </span>
            </div>

            <div className="h-32 flex items-end justify-between gap-3 pt-4 px-2">
              {demandSummary.trendHistory.map((point, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-stone-100 rounded-t overflow-hidden h-24 flex flex-col-reverse border-b border-stone-300">
                    <div
                      style={{ height: `${point.utilizationPercent}%` }}
                      className="w-full bg-amber-600 rounded-t transition-all duration-300"
                      title={`${point.label}: ${point.utilizationPercent}% utilization`}
                    />
                  </div>
                  <span className="text-[9px] text-slate-500 font-mono text-center truncate max-w-[70px]">
                    {point.label}
                  </span>
                  <span className="text-[9px] text-amber-700 font-bold">{point.utilizationPercent}%</span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-stone-200 text-[11px] text-slate-600 flex items-start gap-2">
              <Info className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                {demandSummary.hasLimitedHistory ? (
                  <span className="text-amber-800 font-medium">
                    Limited historical events in prototype state. Trend is computed strictly from genuine allocation & reallocation ledger records without synthetic fabrication.
                  </span>
                ) : (
                  <span>
                    Derived from {allocations.length} active allocations and {reallocationHistory.length} statutory reallocations. Active demand absorption has raised public efficiency.
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

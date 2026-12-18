import React, { useState, useMemo, useEffect } from 'react';
import {
  RefreshCw,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Building,
  Clock,
  MapPin,
  Users,
  ShieldAlert,
  Sliders,
  RotateCcw,
  Check,
  Zap,
  Info,
  Layers,
  History,
  ShieldCheck,
  FileText,
  ChevronRight,
  ExternalLink,
  Award,
  Calendar,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  PublicAsset,
  AllocationRecord,
  ReallocationHistoryItem,
  IncomingPriorityRequest,
  PriorityTier,
} from '../../types';
import {
  PRIORITY_LEVELS,
  DEMO_RECALL_SCENARIOS,
  DemoRecallScenario,
  evaluateAllocationConflict,
  analyzeReallocationForDisplacedBooking,
  ReallocationAnalysisResult,
  checkTimeOverlap,
  parseTimeToHour,
} from '../../services/recallConflictEngine';
import { MatchEvaluationResult } from '../../services/resourceMatchingEngine';
import { DataClassificationBadge } from '../common/DataClassificationBadge';

interface DynamicRecallViewProps {
  assets: PublicAsset[];
  allocations: AllocationRecord[];
  reallocationHistory: ReallocationHistoryItem[];
  onExecuteReallocation: (params: {
    displacedAllocation: AllocationRecord;
    targetAsset: PublicAsset;
    replacementAsset: PublicAsset;
    incomingRequest: IncomingPriorityRequest;
    replacementMatchScore: number;
  }) => void;
  onDirectAllocateFreeResource?: (params: {
    replacementAsset: PublicAsset;
    incomingRequest: IncomingPriorityRequest;
    matchScore: number;
  }) => void;
  onNotify: (title: string, desc: string) => void;
  onSelectAssetForDigitalTwin?: (asset: PublicAsset) => void;
}

export const DynamicRecallView: React.FC<DynamicRecallViewProps> = ({
  assets,
  allocations,
  reallocationHistory,
  onExecuteReallocation,
  onDirectAllocateFreeResource,
  onNotify,
  onSelectAssetForDigitalTwin,
}) => {
  // Selected Scenario State
  const [activeScenarioId, setActiveScenarioId] = useState<string>('demo-scen-1');
  const [activeTab, setActiveTab] = useState<'demo' | 'custom'>('demo');

  // Custom Incoming Request Form State
  const [customPurpose, setCustomPurpose] = useState<string>(
    'Urgent Disaster Relief Command & Monsoon Flood Logistics Centre'
  );
  const [customDepartment, setCustomDepartment] = useState<string>(
    'District Disaster Management Authority (DDMA)'
  );
  const [customAuthorizedBy, setCustomAuthorizedBy] = useState<string>(
    'District Collector & Executive Magistrate'
  );
  const [customPeopleCount, setCustomPeopleCount] = useState<number>(45);
  const [customDate, setCustomDate] = useState<string>('Tomorrow');
  const [customStartTime, setCustomStartTime] = useState<string>('10:00 AM');
  const [customDuration, setCustomDuration] = useState<number>(5);
  const [customPriority, setCustomPriority] = useState<PriorityTier>(5);
  const [customTargetAssetId, setCustomTargetAssetId] = useState<string>('ASSET-IND-01');
  const [customComputers, setCustomComputers] = useState<boolean>(true);
  const [customProjector, setCustomProjector] = useState<boolean>(true);
  const [customAC, setCustomAC] = useState<boolean>(true);
  const [customAccessibility, setCustomAccessibility] = useState<boolean>(true);
  const [customPowerBackup, setCustomPowerBackup] = useState<boolean>(true);

  // Active Incoming Request constructed from either Demo Scenario or Custom Form
  const currentIncomingRequest: IncomingPriorityRequest = useMemo(() => {
    if (activeTab === 'demo') {
      const demo = DEMO_RECALL_SCENARIOS.find((s) => s.id === activeScenarioId) || DEMO_RECALL_SCENARIOS[0];
      return {
        id: demo.id,
        purpose: demo.purpose,
        department: demo.department,
        authorizedBy: demo.authorizedBy,
        peopleCount: demo.peopleCount,
        date: demo.date,
        startTime: demo.startTime,
        duration: demo.duration,
        district: demo.district,
        requiredFacilities: demo.requiredFacilities,
        accessibilityRequirements: demo.accessibilityRequirements,
        priorityLevel: demo.priorityLevel,
        priorityLabel: PRIORITY_LEVELS[demo.priorityLevel].title,
        targetResourceId: demo.targetAssetId,
      };
    } else {
      return {
        id: `custom-req-${Date.now()}`,
        purpose: customPurpose,
        department: customDepartment,
        authorizedBy: customAuthorizedBy,
        peopleCount: customPeopleCount,
        date: customDate,
        startTime: customStartTime,
        duration: customDuration,
        district: 'Jaipur',
        requiredFacilities: {
          computers: customComputers,
          projector: customProjector,
          airConditioned: customAC,
          wheelchairAccessible: customAccessibility,
          powerBackup: customPowerBackup,
        },
        accessibilityRequirements: customAccessibility,
        priorityLevel: customPriority,
        priorityLabel: PRIORITY_LEVELS[customPriority].title,
        targetResourceId: customTargetAssetId,
      };
    }
  }, [
    activeTab,
    activeScenarioId,
    customPurpose,
    customDepartment,
    customAuthorizedBy,
    customPeopleCount,
    customDate,
    customStartTime,
    customDuration,
    customPriority,
    customTargetAssetId,
    customComputers,
    customProjector,
    customAC,
    customAccessibility,
    customPowerBackup,
  ]);

  // Find Target Asset for this incoming request
  const targetAsset: PublicAsset = useMemo(() => {
    const found = assets.find((a) => a.id === currentIncomingRequest.targetResourceId);
    if (found) return found;
    return assets[0];
  }, [assets, currentIncomingRequest.targetResourceId]);

  // Find All Potentially Conflicted Allocations in the entire system
  const conflictAssessments = useMemo(() => {
    return allocations
      .filter((alloc) => alloc.allocationStatus === 'Active')
      .map((alloc) => {
        const asset = assets.find((a) => a.id === alloc.resourceId) || targetAsset;
        const evaluation = evaluateAllocationConflict(alloc, currentIncomingRequest, asset);
        return {
          allocation: alloc,
          asset,
          evaluation,
        };
      });
  }, [allocations, assets, currentIncomingRequest, targetAsset]);

  // Selected Conflicted Allocation to Analyze (Defaults to the one matching the target asset if conflicted)
  const [selectedConflictedAllocationId, setSelectedConflictedAllocationId] = useState<string | null>(null);

  // Auto-select the first eligible or relevant conflicted allocation
  useEffect(() => {
    const matched = conflictAssessments.find(
      (c) => c.asset.id === targetAsset.id && c.evaluation.hasScheduleConflict
    );
    if (matched) {
      setSelectedConflictedAllocationId(matched.allocation.allocationId);
    } else if (conflictAssessments.length > 0) {
      setSelectedConflictedAllocationId(conflictAssessments[0].allocation.allocationId);
    }
  }, [targetAsset.id, currentIncomingRequest.id, conflictAssessments]);

  const activeConflictedItem = useMemo(() => {
    return (
      conflictAssessments.find((c) => c.allocation.allocationId === selectedConflictedAllocationId) ||
      conflictAssessments[0]
    );
  }, [conflictAssessments, selectedConflictedAllocationId]);

  // Dynamic Analysis Result computed using the real ResourceMatchingEngine!
  const analysisResult: ReallocationAnalysisResult | null = useMemo(() => {
    if (!activeConflictedItem) return null;
    return analyzeReallocationForDisplacedBooking(
      activeConflictedItem.allocation,
      currentIncomingRequest,
      activeConflictedItem.asset,
      assets,
      allocations
    );
  }, [activeConflictedItem, currentIncomingRequest, assets, allocations]);

  // AI Pipeline Stepper State (0 = idle, 1..7 = animated steps, 8 = alternative ready, 9 = executed)
  const [activeStep, setActiveStep] = useState<number>(0);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [confirmationModalOpen, setConfirmationModalOpen] = useState<boolean>(false);
  const [manualReviewModalOpen, setManualReviewModalOpen] = useState<boolean>(false);
  const [alternativeTab, setAlternativeTab] = useState<'best' | 'breakdown' | 'alternatives'>('best');

  // Confirmation checkboxes
  const [notifyViaSMS, setNotifyViaSMS] = useState(true);
  const [transferLogistics, setTransferLogistics] = useState(true);
  const [auditCollectorate, setAuditCollectorate] = useState(true);

  const stepsList = [
    {
      step: 1,
      title: 'Analyze Priority Hierarchy',
      desc: `Evaluating statutory precedence: Incoming ${currentIncomingRequest.priorityLabel} vs Existing ${
        activeConflictedItem?.allocation.priorityLabel || 'Baseline'
      }`,
    },
    {
      step: 2,
      title: 'Verify Space & Time Overlap',
      desc: `Checking spatial collision on ${targetAsset.name} (${currentIncomingRequest.startTime}, ${currentIncomingRequest.duration}h)`,
    },
    {
      step: 3,
      title: 'Evaluate Statutory Recall Justification',
      desc: analysisResult?.conflictCheck.recallEligible
        ? 'Recall is justified: Statutory high-priority supersedes baseline booking'
        : 'Recall check: Evaluating non-disruptive alternative routing rules',
    },
    {
      step: 4,
      title: 'Extract Displaced Booking Requirements',
      desc: `Auto-retrieving original booking specs: ${activeConflictedItem?.allocation.peopleCount || 0} attendees, ${
        activeConflictedItem?.allocation.requesterPurpose || ''
      }`,
    },
    {
      step: 5,
      title: 'Autonomous Alternative Search',
      desc: 'Executing ResourceMatchingEngine across vacant municipal nodes in same district cluster',
    },
    {
      step: 6,
      title: 'Multi-Objective Reallocation Scoring',
      desc: 'Optimizing capacity, specialized facilities, and minimizing spatial transit friction',
    },
    {
      step: 7,
      title: 'Synthesize Reallocation Recommendation',
      desc: analysisResult?.bestAlternative
        ? `Optimized match generated: ${analysisResult.bestAlternative.asset.name} (${analysisResult.bestAlternative.matchScore}% Match)`
        : 'Autonomous analysis completed',
    },
  ];

  // Start Analysis Pipeline
  const handleStartAnalysis = () => {
    setIsSimulating(true);
    setActiveStep(1);

    let current = 1;
    const interval = setInterval(() => {
      current++;
      if (current <= 7) {
        setActiveStep(current);
      } else {
        clearInterval(interval);
        setActiveStep(8); // Ready for authorization
        setIsSimulating(false);
      }
    }, 450);
  };

  // Reset Pipeline
  const handleReset = () => {
    setActiveStep(0);
    setIsSimulating(false);
    setConfirmationModalOpen(false);
    setManualReviewModalOpen(false);
  };

  // Human Authorization: Confirm & Execute Reallocation
  const handleConfirmReallocationExecution = () => {
    if (!analysisResult || !analysisResult.bestAlternative) return;

    setConfirmationModalOpen(false);
    setActiveStep(9); // Executed state

    try {
      confetti({
        particleCount: 90,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#10b981', '#f59e0b', '#3b82f6'],
      });
    } catch {}

    onExecuteReallocation({
      displacedAllocation: analysisResult.conflictedAllocation,
      targetAsset: analysisResult.targetAsset,
      replacementAsset: analysisResult.bestAlternative.asset,
      incomingRequest: currentIncomingRequest,
      replacementMatchScore: analysisResult.bestAlternative.matchScore,
    });
  };

  // Direct Allocate Free Resource (TEST 4)
  const handleExecuteDirectFreeAllocation = () => {
    if (!analysisResult?.freeAlternativeForIncoming) return;
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#3b82f6'],
      });
    } catch {}

    if (onDirectAllocateFreeResource) {
      onDirectAllocateFreeResource({
        replacementAsset: analysisResult.freeAlternativeForIncoming.asset,
        incomingRequest: currentIncomingRequest,
        matchScore: analysisResult.freeAlternativeForIncoming.matchScore,
      });
    }
    setActiveStep(9);
  };

  const currentScenario = DEMO_RECALL_SCENARIOS.find((s) => s.id === activeScenarioId);

  return (
    <div id="dynamic-recall-view" className="space-y-6">
      {/* Governance & Architecture Banner */}
      <div className="p-6 rounded-xl bg-white border border-stone-200 shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-[10px] font-mono font-semibold tracking-wider px-2 py-0.5 rounded bg-stone-100 text-stone-700 border border-stone-200 uppercase">
                GOVERNANCE &amp; RESOLUTION MODULE
              </span>
              <DataClassificationBadge classification="ALGORITHMIC_ALLOCATION" size="sm" />
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                DECISION SUPPORT
              </span>
              <span className="text-[10px] font-mono font-semibold text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded bg-emerald-50">
                ZERO-DISRUPTION REALLOCATION
              </span>
            </div>
            <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
              Dynamic Recall &amp; Smart Reallocation Engine
            </h1>
            <p className="text-xs text-stone-600 mt-1 max-w-3xl leading-relaxed">
              When statutory emergencies, disaster relief missions, or critical government requirements conflict with active bookings, SAMPADA autonomously evaluates priority tiers, extracts original booking criteria, and finds optimal nearby alternatives—guaranteeing zero silent cancellations and requiring human authorization.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeStep > 0 && (
              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200 text-xs font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Engine</span>
              </button>
            )}
            <button
              id="btn-run-conflict-analysis"
              onClick={handleStartAnalysis}
              disabled={isSimulating}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-semibold text-xs transition-colors cursor-pointer ${
                isSimulating
                  ? 'bg-amber-100 text-amber-800 border border-amber-300 cursor-not-allowed'
                  : 'bg-amber-600 hover:bg-amber-700 text-white shadow-xs'
              }`}
            >
              {isSimulating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-amber-800" />
                  <span>Solving Reallocation...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  <span>Run Reallocation Solver</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Safety & Human-in-the-Loop Governance Notice */}
        <div className="mt-4 pt-3 border-t border-stone-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-600">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              <strong className="text-stone-800">Statutory Safety Protocol:</strong> The system may recommend. The authorized user decides. Silent cancellations are strictly forbidden.
            </span>
          </div>
          <span className="text-stone-500 font-mono text-[10px]">
            Connected to Live Asset & Allocation State: {allocations.length} Active Bookings | {assets.length} Public Nodes
          </span>
        </div>
      </div>

      {/* Scenario Selector & Custom Request Builder */}
      <div className="p-5 rounded-xl bg-white border border-stone-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-200">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-amber-600" />
            <h3 className="text-sm font-semibold text-slate-900 tracking-tight">
              Incoming Priority Request Simulation
            </h3>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-stone-100 border border-stone-200 text-xs">
            <button
              onClick={() => setActiveTab('demo')}
              className={`px-3 py-1 rounded-md font-semibold transition-all ${
                activeTab === 'demo'
                  ? 'bg-white text-slate-900 shadow-xs border border-stone-200'
                  : 'text-stone-600 hover:text-slate-900'
              }`}
            >
              Pre-Configured Test Scenarios (1–5)
            </button>
            <button
              onClick={() => setActiveTab('custom')}
              className={`px-3 py-1 rounded-md font-semibold transition-all ${
                activeTab === 'custom'
                  ? 'bg-white text-slate-900 shadow-xs border border-stone-200'
                  : 'text-stone-600 hover:text-slate-900'
              }`}
            >
              Custom Request Builder
            </button>
          </div>
        </div>

        {activeTab === 'demo' ? (
          <div className="space-y-3">
            <p className="text-xs text-stone-600">
              Select one of the validated test scenarios from the specification to test conflict detection, priority evaluation, direct allocation, and alternative search:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
              {DEMO_RECALL_SCENARIOS.map((scen) => {
                const isSelected = activeScenarioId === scen.id;
                const priorityInfo = PRIORITY_LEVELS[scen.priorityLevel];

                return (
                  <button
                    key={scen.id}
                    onClick={() => {
                      setActiveScenarioId(scen.id);
                      setActiveStep(0);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-amber-50/70 border-amber-500 text-slate-900 ring-1 ring-amber-500/30 shadow-xs'
                        : 'bg-stone-50 border-stone-200 text-stone-700 hover:border-stone-300 hover:bg-stone-100/70'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase ${
                            scen.scenarioType === 'test1_valid_recall'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : scen.scenarioType === 'test2_lower_priority'
                              ? 'bg-rose-50 text-rose-800 border-rose-200'
                              : scen.scenarioType === 'test3_no_overlap'
                              ? 'bg-blue-50 text-blue-800 border-blue-200'
                              : scen.scenarioType === 'test4_free_available'
                              ? 'bg-teal-50 text-teal-800 border-teal-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {scen.badge}
                        </span>
                        <span className="text-[10px] font-mono font-semibold text-stone-500">
                          Lvl {scen.priorityLevel}
                        </span>
                      </div>
                      <div className="font-semibold text-xs text-slate-900 line-clamp-2 leading-snug">
                        {scen.name}
                      </div>
                      <p className="text-[11px] text-stone-600 line-clamp-3 leading-relaxed">
                        {scen.explanation}
                      </p>
                    </div>

                    <div className="mt-2 pt-2 border-t border-stone-200 flex items-center justify-between text-[10px] text-stone-500">
                      <span>{scen.startTime} ({scen.duration}h)</span>
                      <span className="font-semibold text-amber-700">{scen.peopleCount} People</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {currentScenario && (
              <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-[10px] font-bold text-amber-800 uppercase tracking-wider">
                    Active Request Configuration:
                  </div>
                  <div className="font-semibold text-slate-900 text-sm">
                    {currentScenario.purpose}
                  </div>
                  <p className="text-stone-600 text-xs">
                    Applicant: <strong className="text-stone-800">{currentScenario.department}</strong> | Authorized: <strong className="text-stone-800">{currentScenario.authorizedBy}</strong> | Target: <strong className="text-stone-800">{targetAsset.name}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${PRIORITY_LEVELS[currentScenario.priorityLevel].badgeClass}`}>
                    {PRIORITY_LEVELS[currentScenario.priorityLevel].title}
                  </span>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Custom Request Builder Form */
          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-1.5">
                <label className="text-[11px] font-semibold text-stone-700">
                  Incoming Purpose / Event Title
                </label>
                <input
                  type="text"
                  value={customPurpose}
                  onChange={(e) => setCustomPurpose(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-stone-300 text-slate-900 font-medium focus:border-amber-600 focus:ring-1 focus:ring-amber-600 focus:outline-none"
                  placeholder="e.g. Flood Crisis Command & Evacuation Staging"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-stone-700">
                  Target Public Asset
                </label>
                <select
                  value={customTargetAssetId}
                  onChange={(e) => setCustomTargetAssetId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-stone-300 text-slate-900 font-medium focus:border-amber-600 focus:ring-1 focus:ring-amber-600 focus:outline-none"
                >
                  {assets.map((asset) => (
                    <option key={asset.id} value={asset.id}>
                      {asset.name} ({asset.district} - {asset.status})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-stone-700">
                  Requesting Department
                </label>
                <input
                  type="text"
                  value={customDepartment}
                  onChange={(e) => setCustomDepartment(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-stone-300 text-slate-900 font-medium focus:border-amber-600 focus:ring-1 focus:ring-amber-600 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-stone-700">
                  Statutory Authorizing Officer
                </label>
                <input
                  type="text"
                  value={customAuthorizedBy}
                  onChange={(e) => setCustomAuthorizedBy(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-stone-300 text-slate-900 font-medium focus:border-amber-600 focus:ring-1 focus:ring-amber-600 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-stone-700">
                  Priority Tier
                </label>
                <select
                  value={customPriority}
                  onChange={(e) => setCustomPriority(Number(e.target.value) as PriorityTier)}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-stone-300 text-slate-900 font-medium focus:border-amber-600 focus:ring-1 focus:ring-amber-600 focus:outline-none"
                >
                  <option value={1}>Level 1: Routine Community Activity</option>
                  <option value={2}>Level 2: Education / Skill Development</option>
                  <option value={3}>Level 3: Government Inter-Departmental</option>
                  <option value={4}>Level 4: Public Health / Critical Government</option>
                  <option value={5}>Level 5: Emergency / Disaster Preparedness</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-stone-700">
                  Attendees Required
                </label>
                <input
                  type="number"
                  value={customPeopleCount}
                  onChange={(e) => setCustomPeopleCount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-stone-300 text-slate-900 font-medium focus:border-amber-600 focus:ring-1 focus:ring-amber-600 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-stone-700">
                  Start Time
                </label>
                <input
                  type="text"
                  value={customStartTime}
                  onChange={(e) => setCustomStartTime(e.target.value)}
                  placeholder="e.g. 10:00 AM"
                  className="w-full px-3 py-2 rounded-lg bg-white border border-stone-300 text-slate-900 font-medium focus:border-amber-600 focus:ring-1 focus:ring-amber-600 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-stone-700">
                  Duration (Hours)
                </label>
                <input
                  type="number"
                  value={customDuration}
                  onChange={(e) => setCustomDuration(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-stone-300 text-slate-900 font-medium focus:border-amber-600 focus:ring-1 focus:ring-amber-600 focus:outline-none"
                />
              </div>
            </div>

            {/* Facilities Checkboxes */}
            <div className="pt-2 border-t border-stone-200 flex flex-wrap items-center gap-4">
              <span className="text-[11px] font-semibold text-stone-600">Required Facilities:</span>
              <label className="flex items-center gap-1.5 cursor-pointer text-stone-700">
                <input
                  type="checkbox"
                  checked={customComputers}
                  onChange={(e) => setCustomComputers(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
                <span>Computers</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer text-stone-700">
                <input
                  type="checkbox"
                  checked={customProjector}
                  onChange={(e) => setCustomProjector(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
                <span>Projector / AV</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer text-stone-700">
                <input
                  type="checkbox"
                  checked={customAC}
                  onChange={(e) => setCustomAC(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
                <span>Air Conditioned</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer text-stone-700">
                <input
                  type="checkbox"
                  checked={customPowerBackup}
                  onChange={(e) => setCustomPowerBackup(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
                <span>Power Backup (DG)</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer text-stone-700">
                <input
                  type="checkbox"
                  checked={customAccessibility}
                  onChange={(e) => setCustomAccessibility(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
                <span>Wheelchair Accessibility</span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Live Conflict Scanner: Detects Conflicts Across All Real System Allocations */}
      <div className="p-5 rounded-xl bg-white border border-stone-200 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-stone-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <h3 className="text-sm font-semibold text-slate-900 tracking-tight">
              Live Allocation Conflict Scanner (Real Application State)
            </h3>
          </div>
          <span className="text-[11px] text-stone-500">
            Evaluating {conflictAssessments.length} Active System Bookings against incoming priority request
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {conflictAssessments.map(({ allocation, asset, evaluation }) => {
            const isSelected = selectedConflictedAllocationId === allocation.allocationId;
            const priorityInfo = PRIORITY_LEVELS[allocation.priorityLevel];

            return (
              <div
                key={allocation.allocationId}
                onClick={() => {
                  setSelectedConflictedAllocationId(allocation.allocationId);
                  setActiveStep(0);
                }}
                className={`p-3.5 rounded-xl border text-xs transition-all cursor-pointer space-y-2 ${
                  isSelected
                    ? 'bg-amber-50/70 border-amber-500 ring-1 ring-amber-500/30 shadow-xs'
                    : 'bg-stone-50 border-stone-200 hover:border-stone-300 hover:bg-stone-100/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] text-stone-500 font-mono">
                      {allocation.allocationId}
                    </span>
                    <h4 className="font-semibold text-slate-900 text-xs mt-0.5 line-clamp-1">
                      {allocation.resourceName}
                    </h4>
                  </div>
                  <span
                    className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase shrink-0 ${
                      evaluation.hasScheduleConflict && evaluation.recallEligible
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : evaluation.hasScheduleConflict && !evaluation.recallEligible
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-stone-100 text-stone-700 border-stone-200'
                    }`}
                  >
                    {evaluation.hasScheduleConflict
                      ? evaluation.recallEligible
                        ? 'Recall Recommended'
                        : 'Recall Rejected'
                      : 'No Schedule Conflict'}
                  </span>
                </div>

                <div className="p-2 rounded-lg bg-white border border-stone-200 space-y-1">
                  <div className="text-slate-900 font-medium text-[11px] line-clamp-1">
                    {allocation.requesterPurpose}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-stone-500">
                    <span>{allocation.startTime} – {allocation.endTime || `${allocation.duration}h`}</span>
                    <span>{allocation.peopleCount} Attendees</span>
                  </div>
                </div>

                <div className="space-y-1 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="text-stone-500">Current Priority:</span>
                    <span className={`px-1.5 py-0.2 rounded text-[10px] font-semibold border ${priorityInfo.badgeClass}`}>
                      {priorityInfo.title}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-stone-500">Priority Delta:</span>
                    <span
                      className={`font-semibold ${
                        evaluation.priorityDifference > 0
                          ? 'text-emerald-700'
                          : evaluation.priorityDifference < 0
                          ? 'text-rose-700'
                          : 'text-stone-600'
                      }`}
                    >
                      {evaluation.priorityDifference > 0
                        ? `+${evaluation.priorityDifference} Tiers (Incoming Higher)`
                        : evaluation.priorityDifference < 0
                        ? `${evaluation.priorityDifference} Tiers (Existing Higher)`
                        : 'Equal Priority'}
                    </span>
                  </div>
                </div>

                <div className="pt-1.5 border-t border-stone-200 flex items-center justify-between text-[11px]">
                  <span className="text-stone-500 text-[10px]">
                    {evaluation.hasScheduleConflict
                      ? `Overlaps by ${evaluation.overlapHours}h`
                      : 'Timings differ'}
                  </span>
                  <span className="font-semibold text-amber-700 text-[11px] flex items-center gap-1">
                    {isSelected ? 'Selected' : 'Click to Analyze'}
                    <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Comparative Arena: Side-by-Side (Current vs Analysis vs Incoming) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 4 Cols: Current Active Baseline Allocation */}
        <div className="lg:col-span-4 p-5 rounded-xl bg-white border border-stone-200 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">
                  Active Baseline Allocation
                </span>
                <h3 className="text-sm font-semibold text-slate-900 mt-0.5">
                  {activeConflictedItem?.allocation.resourceName}
                </h3>
              </div>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                STATUS: {activeConflictedItem?.allocation.allocationStatus.toUpperCase()}
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5">
                <span className="text-stone-500 text-[10px] block uppercase font-mono">
                  Registered Public Program:
                </span>
                <div className="font-semibold text-slate-900 text-sm">
                  {activeConflictedItem?.allocation.requesterPurpose}
                </div>
                <p className="text-stone-600 text-[11px]">
                  Department: {activeConflictedItem?.allocation.department}
                </p>
                <p className="text-stone-600 text-[11px]">
                  Organization: {activeConflictedItem?.allocation.organization || 'Public Agency'}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2 rounded-lg bg-stone-50 border border-stone-200">
                  <span className="text-stone-500 block text-[10px]">Schedule</span>
                  <span className="font-semibold text-slate-900">
                    {activeConflictedItem?.allocation.startTime}
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-stone-50 border border-stone-200">
                  <span className="text-stone-500 block text-[10px]">Attendees</span>
                  <span className="font-semibold text-slate-900">
                    {activeConflictedItem?.allocation.peopleCount} People
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-stone-50 border border-stone-200">
                  <span className="text-stone-500 block text-[10px]">Original Score</span>
                  <span className="font-semibold text-emerald-700">
                    {activeConflictedItem?.allocation.originalMatchScore}%
                  </span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 text-[11px] space-y-1">
                <div className="flex items-center justify-between text-stone-700">
                  <span>Priority Tier:</span>
                  <span className={`px-2 py-0.5 rounded font-bold text-[10px] border ${PRIORITY_LEVELS[activeConflictedItem?.allocation.priorityLevel || 2].badgeClass}`}>
                    {PRIORITY_LEVELS[activeConflictedItem?.allocation.priorityLevel || 2].title}
                  </span>
                </div>
                <div className="flex items-center justify-between text-stone-500 text-[10px]">
                  <span>District / Location:</span>
                  <span className="text-slate-900 font-medium">{activeConflictedItem?.allocation.location}</span>
                </div>
              </div>

              {/* Verified Facilities of Current Allocation */}
              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 text-[11px] space-y-1">
                <span className="text-stone-500 text-[10px] font-mono uppercase block">
                  Original Requirements Extracted:
                </span>
                <div className="flex flex-wrap gap-1">
                  {activeConflictedItem?.allocation.requiredFacilities.computers && (
                    <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 text-[10px]">
                      Computers
                    </span>
                  )}
                  {activeConflictedItem?.allocation.requiredFacilities.projector && (
                    <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 text-[10px]">
                      Projector
                    </span>
                  )}
                  {activeConflictedItem?.allocation.requiredFacilities.airConditioned && (
                    <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 text-[10px]">
                      AC
                    </span>
                  )}
                  {activeConflictedItem?.allocation.requiredFacilities.powerBackup && (
                    <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 text-[10px]">
                      DG Backup
                    </span>
                  )}
                  {activeConflictedItem?.allocation.accessibilityRequirements && (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px]">
                      Barrier-Free Ramps
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2">
            {onSelectAssetForDigitalTwin && activeConflictedItem?.asset && (
              <button
                onClick={() => onSelectAssetForDigitalTwin(activeConflictedItem.asset)}
                className="w-full py-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Inspect Venue Digital Twin</span>
              </button>
            )}
          </div>
        </div>

        {/* Center 4 Cols: Priority & Conflict Verification Matrix */}
        <div className="lg:col-span-4 p-5 rounded-xl bg-white border border-stone-200 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                <h3 className="text-sm font-semibold text-slate-900 tracking-tight">
                  Conflict Verification Matrix
                </h3>
              </div>
              <span className="text-[10px] font-mono text-stone-500">
                Rule 14.2 Gov Protocol
              </span>
            </div>

            {/* Side-by-side priority level comparison */}
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-2 text-xs">
              <div className="text-[10px] font-semibold text-stone-500 uppercase tracking-wider">
                Statutory Priority Tier Comparison
              </div>
              <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white border border-stone-200">
                <div>
                  <span className="text-[10px] text-stone-500 block">Existing</span>
                  <span className="font-semibold text-slate-900">
                    Level {activeConflictedItem?.allocation.priorityLevel}
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-stone-400 shrink-0" />
                <div className="text-right">
                  <span className="text-[10px] text-stone-500 block">Incoming</span>
                  <span className="font-semibold text-amber-700">
                    Level {currentIncomingRequest.priorityLevel}
                  </span>
                </div>
              </div>

              {/* Priority verdict */}
              <div className={`p-2.5 rounded-lg border text-[11px] font-medium leading-relaxed flex items-start gap-2 ${
                analysisResult?.conflictCheck.recallEligible
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}>
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <div>
                  <strong>{analysisResult?.conflictCheck.priorityAssessment}: </strong>
                  {analysisResult?.conflictCheck.eligibilityReason}
                </div>
              </div>
            </div>

            {/* Time collision check */}
            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-2 text-xs">
              <div className="text-[10px] font-semibold text-stone-500 uppercase tracking-wider">
                Schedule & Venue Collision
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 rounded bg-white border border-stone-200">
                  <span className="text-[10px] text-stone-500 block">Venue Match</span>
                  <span className="font-semibold text-slate-900">
                    {analysisResult?.conflictCheck.isSameResource ? 'Same Venue (100%)' : 'Different Venues'}
                  </span>
                </div>
                <div className="p-2 rounded bg-white border border-stone-200">
                  <span className="text-[10px] text-stone-500 block">Overlap Duration</span>
                  <span className="font-semibold text-amber-700">
                    {analysisResult?.conflictCheck.overlapHours} Hours Clash
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Stepper trigger if not run */}
          {activeStep === 0 && (
            <button
              onClick={handleStartAnalysis}
              className="w-full py-2.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer"
            >
              Solve Autonomous Reallocation
            </button>
          )}

          {activeStep > 0 && activeStep < 8 && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-center space-y-1.5">
              <div className="text-xs text-amber-900 font-semibold flex items-center justify-center gap-2">
                <div className="w-3.5 h-3.5 rounded-full border-2 border-amber-600 border-t-transparent animate-spin" />
                <span>Running Step {activeStep} of 7...</span>
              </div>
              <p className="text-[11px] text-stone-600">
                {stepsList[activeStep - 1]?.title}
              </p>
            </div>
          )}
        </div>

        {/* Right 4 Cols: Incoming High-Priority Request */}
        <div className="lg:col-span-4 p-5 rounded-xl bg-white border border-stone-200 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-800">
                  Incoming Priority Requirement
                </span>
                <h3 className="text-sm font-semibold text-slate-900 mt-0.5">
                  {targetAsset.name}
                </h3>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${PRIORITY_LEVELS[currentIncomingRequest.priorityLevel].badgeClass}`}>
                TIER {currentIncomingRequest.priorityLevel} STATUTORY
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-stone-50 border border-amber-200 space-y-1.5">
                <span className="text-amber-800 text-[10px] block uppercase font-mono font-semibold">
                  Incoming Statutory Purpose:
                </span>
                <div className="font-semibold text-slate-900 text-sm">
                  {currentIncomingRequest.purpose}
                </div>
                <p className="text-stone-600 text-[11px]">
                  Requestor: {currentIncomingRequest.department}
                </p>
                <p className="text-stone-600 text-[11px]">
                  Authorized by: <strong className="text-slate-900">{currentIncomingRequest.authorizedBy}</strong>
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2 rounded-lg bg-stone-50 border border-stone-200">
                  <span className="text-stone-500 block text-[10px]">Schedule</span>
                  <span className="font-semibold text-amber-800">
                    {currentIncomingRequest.startTime}
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-stone-50 border border-stone-200">
                  <span className="text-stone-500 block text-[10px]">Duration</span>
                  <span className="font-semibold text-slate-900">
                    {currentIncomingRequest.duration} Hours
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-stone-50 border border-stone-200">
                  <span className="text-stone-500 block text-[10px]">Attendees</span>
                  <span className="font-semibold text-slate-900">
                    {currentIncomingRequest.peopleCount} People
                  </span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 text-[11px] space-y-1">
                <div className="flex items-center justify-between text-stone-700">
                  <span>Priority Class:</span>
                  <span className="font-semibold text-amber-800">
                    {currentIncomingRequest.priorityLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between text-stone-500 text-[10px]">
                  <span>Target District:</span>
                  <span className="text-slate-900 font-medium">{currentIncomingRequest.district}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
            Mandate requires authorized administrative review before displacing any existing civic activity.
          </div>
        </div>
      </div>

      {/* Autonomous Reallocation Solver: Stepper Display & Results */}
      <div className="p-5 rounded-xl bg-white border border-stone-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-stone-200">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <h3 className="text-sm font-semibold text-slate-900 tracking-tight">
              Autonomous AI Reallocation Engine Execution
            </h3>
          </div>
          <span className="text-[10px] font-mono text-stone-500">
            {activeStep === 0
              ? 'Standby'
              : activeStep < 8
              ? `Step ${activeStep} of 7 in Progress`
              : activeStep === 8
              ? 'Optimization Complete (Awaiting Human Sanction)'
              : 'Reallocation Successfully Sanctioned'}
          </span>
        </div>

        {/* 7-Step Progress Cards */}
        <div className="grid grid-cols-1 md:grid-cols-7 gap-2">
          {stepsList.map((st) => {
            const isCompleted = activeStep > st.step || activeStep >= 8;
            const isCurrent = activeStep === st.step;

            return (
              <div
                key={st.step}
                className={`p-2.5 rounded-xl border text-xs transition-all flex flex-col justify-between space-y-2 ${
                  isCompleted
                    ? 'bg-emerald-50 border-emerald-300 text-slate-800'
                    : isCurrent
                    ? 'bg-amber-50 border-amber-400 text-amber-900 font-semibold shadow-xs'
                    : 'bg-stone-50 border-stone-200 text-stone-500'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-stone-500">Step {st.step}</span>
                  {isCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : isCurrent ? (
                    <div className="w-3.5 h-3.5 rounded-full border-2 border-amber-600 border-t-transparent animate-spin" />
                  ) : (
                    <span className="text-[10px] text-stone-400">○</span>
                  )}
                </div>
                <div className="font-semibold text-[11px] text-slate-900 leading-snug line-clamp-2">
                  {st.title}
                </div>
                <div className="text-[10px] text-stone-500 line-clamp-2 leading-tight">
                  {st.desc}
                </div>
              </div>
            );
          })}
        </div>

        {/* CASE 1: DIRECT FREE RESOURCE AVAILABLE (TEST 4) */}
        {activeStep >= 8 && analysisResult?.freeAlternativeForIncoming && (
          <div className="p-4 rounded-xl bg-teal-50 border border-teal-300 shadow-sm space-y-3 animate-in zoom-in-95 duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-700 text-white uppercase tracking-wide">
                  DIRECT ALLOCATION OPPORTUNITY (ZERO DISRUPTION)
                </span>
                <span className="text-xs text-teal-900 font-semibold">
                  Avoid Unnecessary Recall!
                </span>
              </div>
              <span className="text-sm font-bold text-teal-800">
                Match Score: {analysisResult.freeAlternativeForIncoming.matchScore}%
              </span>
            </div>

            <p className="text-xs text-stone-700 leading-relaxed">
              The AI Engine detected that <strong className="text-slate-900">{analysisResult.freeAlternativeForIncoming.asset.name}</strong> ({analysisResult.freeAlternativeForIncoming.asset.location}) is completely vacant, certified for this requirement, and ready for direct allocation. Recall of existing active bookings is <strong>NOT necessary</strong>.
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="text-xs text-stone-600">
                Capacity: <strong>{analysisResult.freeAlternativeForIncoming.asset.capacity} seats</strong> | Distance: <strong>{analysisResult.freeAlternativeForIncoming.distanceKm} km</strong>
              </div>
              <button
                id="btn-direct-allocate-free"
                onClick={handleExecuteDirectFreeAllocation}
                className="px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Allocate Free Resource Directly (No Recall)</span>
              </button>
            </div>
          </div>
        )}

        {/* CASE 2: MANUAL ADMINISTRATIVE REVIEW REQUIRED (TEST 5) */}
        {activeStep >= 8 && analysisResult?.manualReviewRequired && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 shadow-sm space-y-3 animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-700 text-white uppercase tracking-wide">
                MANUAL ADMINISTRATIVE REVIEW MANDATED
              </span>
              <span className="text-xs text-rose-900 font-semibold">
                No Silent Cancellation Permitted
              </span>
            </div>

            <p className="text-xs text-stone-700 leading-relaxed">
              {analysisResult.manualReviewReason ||
                'No alternative resource in this district satisfies the specialized equipment or capacity requirements of the displaced booking. The system will not automatically displace this program without human intervention.'}
            </p>

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setManualReviewModalOpen(true)}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer"
              >
                Open Administrative Override Review
              </button>
            </div>
          </div>
        )}

        {/* CASE 3: VALID ALTERNATIVE FOUND FOR DISPLACED BOOKING (TEST 1) */}
        {activeStep >= 8 &&
          !analysisResult?.manualReviewRequired &&
          analysisResult?.bestAlternative && (
            <div className="p-5 rounded-xl bg-stone-50 border border-stone-200 shadow-sm space-y-4 animate-in zoom-in-95 duration-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone-200">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-700 text-white uppercase tracking-wide">
                    RECOMMENDED DISPLACED REALLOCATION
                  </span>
                  <span className="text-xs text-stone-500">
                    Derived Dynamically via ResourceMatchingEngine
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-base font-bold text-emerald-800">
                    Match Score: {analysisResult.bestAlternative.matchScore}%
                  </span>
                </div>
              </div>

              {/* Best Alternative Summary */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-8 space-y-2">
                  <h4 className="font-semibold text-slate-900 text-base">
                    {analysisResult.bestAlternative.asset.name}
                  </h4>
                  <p className="text-xs text-stone-600 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>
                      {analysisResult.bestAlternative.asset.location} ({analysisResult.bestAlternative.distanceKm} km from original venue)
                    </span>
                  </p>

                  <div className="space-y-1.5 pt-2">
                    <span className="text-[10px] font-semibold text-emerald-800 uppercase tracking-wider block">
                      Verified Suitability Reasons (Dynamic Engine Output):
                    </span>
                    {analysisResult.bestAlternative.reasons.map((reason, idx) => (
                      <div key={idx} className="flex items-start gap-1.5 text-xs text-stone-700">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{reason}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-4 p-3 rounded-xl bg-white border border-stone-200 space-y-2 text-xs">
                  <span className="text-[10px] font-mono text-stone-500 uppercase block">
                    Score Component Breakdown:
                  </span>
                  <div className="space-y-1.5">
                    <div>
                      <div className="flex justify-between text-[11px] text-stone-700">
                        <span>Capacity Match</span>
                        <span className="font-semibold text-slate-900">{analysisResult.bestAlternative.breakdown.capacityScore}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden mt-0.5">
                        <div
                          className="h-full bg-emerald-600 rounded-full"
                          style={{ width: `${analysisResult.bestAlternative.breakdown.capacityScore}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] text-stone-700">
                        <span>Facility Verification</span>
                        <span className="font-semibold text-slate-900">{analysisResult.bestAlternative.breakdown.facilityScore}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden mt-0.5">
                        <div
                          className="h-full bg-emerald-600 rounded-full"
                          style={{ width: `${analysisResult.bestAlternative.breakdown.facilityScore}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] text-stone-700">
                        <span>Spatial Proximity</span>
                        <span className="font-semibold text-slate-900">{analysisResult.bestAlternative.breakdown.distanceScore}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden mt-0.5">
                        <div
                          className="h-full bg-emerald-600 rounded-full"
                          style={{ width: `${analysisResult.bestAlternative.breakdown.distanceScore}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] text-stone-700">
                        <span>Zero Conflict Confidence</span>
                        <span className="font-semibold text-slate-900">{analysisResult.bestAlternative.breakdown.lowConflictScore}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden mt-0.5">
                        <div
                          className="h-full bg-emerald-600 rounded-full"
                          style={{ width: `${analysisResult.bestAlternative.breakdown.lowConflictScore}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Other Ranked Alternatives */}
              {((analysisResult?.topAlternatives?.length ?? 0) > 0) && (
                <div className="pt-2 border-t border-stone-200 space-y-2">
                  <span className="text-[10px] font-semibold text-stone-500 uppercase tracking-wider block">
                    Ranked Alternative Municipal Nodes:
                  </span>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    {(analysisResult?.topAlternatives || []).slice(0, 3).map((alt, i) => (
                      <div
                        key={i}
                        className="p-2.5 rounded-xl bg-white border border-stone-200 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono text-stone-500">Alt #{i + 2}</span>
                          <span className="text-xs font-semibold text-emerald-700">
                            {alt.matchScore}% Match
                          </span>
                        </div>
                        <div className="font-semibold text-slate-900 text-[11px] line-clamp-1">
                          {alt.asset.name}
                        </div>
                        <div className="text-[10px] text-stone-500">
                          {alt.asset.location} (~{alt.distanceKm} km)
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons for Step 8 */}
              {activeStep === 8 && (
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200">
                  <div className="text-xs text-stone-500">
                    Displaced program will seamlessly shift with automated WhatsApp/SMS dispatch.
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setManualReviewModalOpen(true)}
                      className="px-3.5 py-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Administrative Review
                    </button>

                    <button
                      id="btn-open-approve-reallocation"
                      onClick={() => setConfirmationModalOpen(true)}
                      className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Authorize & Execute Reallocation</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Step 9: Reallocation Executed Banner */}
              {activeStep === 9 && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-slate-900 font-semibold text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in zoom-in-95 duration-200">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                    <div>
                      <div className="text-emerald-950 font-bold">Reallocation Successfully Authorized & Dispatched!</div>
                      <div className="text-[11px] font-normal text-stone-600 mt-0.5">
                        Original booking transitioned to {analysisResult.bestAlternative.asset.name}. Target facility reserved for incoming priority. All application state updated.
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleReset}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold shrink-0 cursor-pointer shadow-xs"
                  >
                    Run Another Analysis
                  </button>
                </div>
              )}
            </div>
          )}
      </div>

      {/* Reallocation History Section (Connected to Live Reallocation State) */}
      <div className="p-5 rounded-xl bg-white border border-stone-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between pb-3 border-b border-stone-200">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-amber-600" />
            <h3 className="text-sm font-semibold text-slate-900 tracking-tight">
              Historical Reallocation Ledger (Audit Trail)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-stone-500">
            {reallocationHistory.length} Recorded Interventions
          </span>
        </div>

        {reallocationHistory.length === 0 ? (
          <div className="p-6 text-center text-stone-500 text-xs">
            No previous reallocations executed yet in this session.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500 text-[10px] uppercase font-mono">
                  <th className="pb-2">Original Resource</th>
                  <th className="pb-2">Replacement Resource</th>
                  <th className="pb-2">Displaced Purpose</th>
                  <th className="pb-2">Incoming Priority Purpose</th>
                  <th className="pb-2">Priority Shift</th>
                  <th className="pb-2">Match Score</th>
                  <th className="pb-2">Status</th>
                  <th className="pb-2">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-700">
                {reallocationHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-stone-50/80 transition-colors">
                    <td className="py-2.5 pr-2 font-medium text-slate-900">
                      {item.originalResourceName}
                    </td>
                    <td className="py-2.5 pr-2 font-medium text-emerald-700">
                      {item.replacementResourceName}
                    </td>
                    <td className="py-2.5 pr-2 max-w-[180px] truncate text-stone-600">
                      {item.displacedPurpose}
                    </td>
                    <td className="py-2.5 pr-2 max-w-[200px] truncate text-amber-800 font-medium">
                      {item.incomingPurpose}
                    </td>
                    <td className="py-2.5 pr-2 text-[10px] font-mono font-semibold text-slate-900">
                      {item.priorityDifference}
                    </td>
                    <td className="py-2.5 pr-2 font-semibold text-emerald-700">
                      {item.replacementMatchScore}%
                    </td>
                    <td className="py-2.5 pr-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {item.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-[10px] font-mono text-stone-500">
                      {item.reallocatedAt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirmation & Authorization Modal */}
      {confirmationModalOpen && analysisResult && analysisResult.bestAlternative && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="max-w-xl w-full p-6 rounded-xl bg-white border border-stone-200 shadow-2xl text-slate-900 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-stone-200">
              <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <h3 className="font-semibold text-base text-slate-900">
                  Authorize Priority Reallocation
                </h3>
                <span className="text-[10px] text-amber-700 font-mono uppercase font-semibold">
                  Human-in-the-Loop Statutory Governance Check
                </span>
              </div>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              You are about to reallocate an active baseline booking to accommodate a higher-priority requirement. Please verify the following operational plan:
            </p>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-1">
                <span className="text-[10px] text-stone-500 uppercase font-mono block">
                  1. Displaced Program:
                </span>
                <div className="font-semibold text-slate-900 text-xs line-clamp-1">
                  {analysisResult.conflictedAllocation.requesterPurpose}
                </div>
                <div className="text-[11px] text-emerald-700 font-medium">
                  Moves to: {analysisResult.bestAlternative.asset.name}
                </div>
                <div className="text-[10px] text-stone-500">
                  Match Score: {analysisResult.bestAlternative.matchScore}% ({analysisResult.bestAlternative.distanceKm} km transit)
                </div>
              </div>

              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-1">
                <span className="text-[10px] text-amber-800 uppercase font-mono font-semibold block">
                  2. Priority Requirement:
                </span>
                <div className="font-semibold text-slate-900 text-xs line-clamp-1">
                  {currentIncomingRequest.purpose}
                </div>
                <div className="text-[11px] text-amber-800 font-medium">
                  Assigned to: {targetAsset.name}
                </div>
                <div className="text-[10px] text-stone-500">
                  Priority: {currentIncomingRequest.priorityLabel}
                </div>
              </div>
            </div>

            {/* Checklist */}
            <div className="space-y-2 p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs">
              <label className="flex items-center gap-2 text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyViaSMS}
                  onChange={(e) => setNotifyViaSMS(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
                <span>Notify displaced attendees via automated SMS / WhatsApp with GPS map links</span>
              </label>
              <label className="flex items-center gap-2 text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={transferLogistics}
                  onChange={(e) => setTransferLogistics(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
                <span>Transfer refreshments & presentation equipment to replacement facility</span>
              </label>
              <label className="flex items-center gap-2 text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={auditCollectorate}
                  onChange={(e) => setAuditCollectorate(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
                <span>Publish statutory administrative order to District Collectorate portal</span>
              </label>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setConfirmationModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                id="btn-confirm-execute-reallocation"
                onClick={handleConfirmReallocationExecution}
                className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Sanction & Execute Reallocation</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Administrative Review Modal */}
      {manualReviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="max-w-md w-full p-5 rounded-xl bg-white border border-stone-200 shadow-2xl text-slate-900 space-y-4">
            <h3 className="font-semibold text-base text-slate-900">Manual Administrative Review</h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              As an authorized Nodal Administrator, you can override automated priority rules, arrange municipal bus shuttles, or allocate alternative non-standard community halls.
            </p>
            <div className="space-y-2 text-xs">
              <label className="flex items-center gap-2 text-stone-700 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded text-amber-600 focus:ring-amber-500" />
                <span>Approve special municipal shuttle transit for displaced attendees</span>
              </label>
              <label className="flex items-center gap-2 text-stone-700 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded text-amber-600 focus:ring-amber-500" />
                <span>Confirm standby tea & logistics transfer to District Training Centre</span>
              </label>
            </div>
            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => setManualReviewModalOpen(false)}
                className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 text-xs font-medium cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={() => {
                  setManualReviewModalOpen(false);
                  handleConfirmReallocationExecution();
                }}
                className="px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs cursor-pointer shadow-xs"
              >
                Confirm Administrative Override
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

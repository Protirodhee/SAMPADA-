import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Sparkles,
  MapPin,
  Users,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Zap,
  Mic,
  Sliders,
  Check,
  ChevronRight,
  Building,
  RotateCcw,
  Info,
  X,
  Layers,
  ChevronDown,
  ChevronUp,
  Award,
  AlertTriangle,
  Monitor,
  HeartPulse,
  Flame,
  Briefcase,
  Loader2,
  Globe,
  MessageSquare,
  HelpCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PublicAsset, AllocationRecord, PolicyGuardrail } from '../../types';
import {
  rankAssetsForRequest,
  MatchingCriteria,
  MatchEvaluationResult,
  DEMO_ALLOCATION_SCENARIOS,
  DemoScenario,
} from '../../services/resourceMatchingEngine';
import {
  parseNaturalLanguageRequest,
  explainAlgorithmicScore,
  fetchGeminiStatus,
  ParsedRequirementResult,
} from '../../services/geminiService';
import { DataClassificationBadge } from '../common/DataClassificationBadge';

interface AIAllocationEngineProps {
  assets: PublicAsset[];
  preSelectedAsset?: PublicAsset | null;
  activePolicyGuardrail?: PolicyGuardrail | null;
  onSelectAssetForDigitalTwin: (asset: PublicAsset) => void;
  onAllocationCreated: (allocationNotice: {
    title: string;
    desc: string;
    assetName: string;
    assetId?: string;
    record?: AllocationRecord;
  }) => void;
}

export const AIAllocationEngine: React.FC<AIAllocationEngineProps> = ({
  assets,
  preSelectedAsset,
  activePolicyGuardrail,
  onSelectAssetForDigitalTwin,
  onAllocationCreated,
}) => {
  // Form State
  const [purpose, setPurpose] = useState('Digital Literacy & PMKVY Youth Certification Workshop');
  const [peopleCount, setPeopleCount] = useState(40);
  const [targetDate, setTargetDate] = useState('Tomorrow (10:00 AM)');
  const [durationHours, setDurationHours] = useState(4);
  const [location, setLocation] = useState('Jaipur');
  const [requiredComputers, setRequiredComputers] = useState(true);
  const [requiredProjector, setRequiredProjector] = useState(true);
  const [requiredAC, setRequiredAC] = useState(true);
  const [requiredAccessibility, setRequiredAccessibility] = useState(true);
  const [requiredPowerBackup, setRequiredPowerBackup] = useState(true);
  const [priorityLevel, setPriorityLevel] = useState<
    'Standard Community' | 'Skill & Education' | 'Govt Inter-Departmental' | 'Urgent / Disaster Preparedness'
  >('Skill & Education');

  // AI Pipeline States
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [evaluationResult, setEvaluationResult] = useState<{
    topRecommendation: MatchEvaluationResult | null;
    alternatives: MatchEvaluationResult[];
    rejected: MatchEvaluationResult[];
  } | null>(null);
  const [confirmedAssetId, setConfirmedAssetId] = useState<string | null>(null);
  const [voiceBanner, setVoiceBanner] = useState<string | null>(null);
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>('demo-digital-training');
  const [selectedMatchForBreakdown, setSelectedMatchForBreakdown] = useState<MatchEvaluationResult | null>(null);
  const [showRejectedList, setShowRejectedList] = useState(false);

  // Gemini Generative AI Layer States
  const [nlInput, setNlInput] = useState('');
  const [isParsingNl, setIsParsingNl] = useState(false);
  const [parsedNlResult, setParsedNlResult] = useState<ParsedRequirementResult | null>(null);
  const [nlError, setNlError] = useState<string | null>(null);
  const [geminiStatus, setGeminiStatus] = useState<{ configured: boolean; model: string } | null>(null);

  const [explanationState, setExplanationState] = useState<{
    isOpen: boolean;
    isLoading: boolean;
    text: string | null;
    language: 'HING' | 'EN' | 'HI';
    targetAssetId: string | null;
    error: string | null;
  }>({
    isOpen: false,
    isLoading: false,
    text: null,
    language: 'HING',
    targetAssetId: null,
    error: null,
  });

  useEffect(() => {
    fetchGeminiStatus().then((s) => setGeminiStatus(s)).catch(() => {});
  }, []);

  // If a pre-selected asset was provided from explorer or map
  useEffect(() => {
    if (preSelectedAsset) {
      setLocation(preSelectedAsset.district);
      if (preSelectedAsset.type === 'Computer Lab') setRequiredComputers(true);
      setPurpose(`Community Program at ${preSelectedAsset.name}`);
      setPeopleCount(Math.min(preSelectedAsset.capacity, 45));
      setActiveScenarioId(null);
    }
  }, [preSelectedAsset]);

  const processingSteps = [
    'Parsing spatial coordinates & geo-fencing radius...',
    'Evaluating capacity compatibility curve & spatial overhead...',
    'Querying asset schedules, idle probability & conflict margins...',
    'Benchmarking required facilities, accessibility & municipal power backup...',
    'Computing multi-objective explainable match scores (0–100)...',
  ];

  // Executes dynamic scoring using the ResourceMatchingEngine
  const executeMatching = (customCriteria?: MatchingCriteria) => {
    const criteria: MatchingCriteria = customCriteria || {
      purpose,
      peopleCount,
      targetDate,
      durationHours,
      district: location,
      priorityLevel,
      requiredFacilities: {
        computers: requiredComputers,
        projector: requiredProjector,
        airConditioned: requiredAC,
        wheelchairAccessible: requiredAccessibility,
        powerBackup: requiredPowerBackup,
      },
      accessibilityRequired: requiredAccessibility,
    };

    setIsProcessing(true);
    setEvaluationResult(null);
    setConfirmedAssetId(null);
    setProcessingStep(0);

    // Simulate multi-tier algorithmic pipeline feedback
    const interval = setInterval(() => {
      setProcessingStep((prev) => {
        if (prev < processingSteps.length - 1) {
          return prev + 1;
        } else {
          clearInterval(interval);
          setIsProcessing(false);
          const scored = rankAssetsForRequest(assets, criteria, activePolicyGuardrail);
          setEvaluationResult({
            topRecommendation: scored.topRecommendation,
            alternatives: scored.alternatives,
            rejected: scored.rejected,
          });
          return prev;
        }
      });
    }, 280);
  };

  const handleSimulateVoiceInput = () => {
    setActiveScenarioId(null);
    setVoiceBanner('Voice Request Detected: “Kal 50 logon ke liye computer training lab chahiye Jaipur mein.”');
    setPurpose('Skill Development & Python Coding Bootcamp for Youth');
    setPeopleCount(50);
    setTargetDate('Tomorrow (02:00 PM)');
    setDurationHours(4);
    setLocation('Jaipur');
    setRequiredComputers(true);
    setRequiredProjector(true);
    setRequiredAC(true);
    setRequiredAccessibility(true);
    setRequiredPowerBackup(true);
    setPriorityLevel('Skill & Education');

    executeMatching({
      purpose: 'Skill Development & Python Coding Bootcamp for Youth',
      peopleCount: 50,
      targetDate: 'Tomorrow (02:00 PM)',
      durationHours: 4,
      district: 'Jaipur',
      priorityLevel: 'Skill & Education',
      requiredFacilities: {
        computers: true,
        projector: true,
        airConditioned: true,
        wheelchairAccessible: true,
        powerBackup: true,
      },
      accessibilityRequired: true,
    });
  };

  // Real Gemini-powered Natural Language Parser
  const handleParseNlRequest = async (textToParse?: string) => {
    const text = (textToParse || nlInput).trim();
    if (!text || isParsingNl) return;

    setIsParsingNl(true);
    setNlError(null);
    setVoiceBanner(null);

    try {
      const res = await parseNaturalLanguageRequest(text);
      if (!res.success || !res.data) {
        setNlError(
          res.error ||
            'Gemini API is not configured or currently unavailable. Core SAMPADA decision-support features remain operational. You can configure parameters directly using the form below.'
        );
        setIsParsingNl(false);
        return;
      }

      const parsed = res.data;
      setParsedNlResult(parsed);

      // Auto-populate existing deterministic form parameters
      if (parsed.purpose) setPurpose(parsed.purpose);
      if (typeof parsed.peopleCount === 'number' && parsed.peopleCount > 0) setPeopleCount(parsed.peopleCount);
      if (parsed.location) setLocation(parsed.location);
      if (parsed.date) setTargetDate(parsed.date);
      if (parsed.durationHours) setDurationHours(parsed.durationHours);
      if (parsed.priorityLevel) setPriorityLevel(parsed.priorityLevel);

      setRequiredComputers(Boolean(parsed.requiredFacilities?.computers));
      setRequiredProjector(Boolean(parsed.requiredFacilities?.projector));
      setRequiredAC(Boolean(parsed.requiredFacilities?.airConditioned));
      setRequiredAccessibility(
        Boolean(parsed.accessibilityRequired || parsed.requiredFacilities?.wheelchairAccessible)
      );
      setRequiredPowerBackup(Boolean(parsed.requiredFacilities?.powerBackup));

      setActiveScenarioId(null);

      // Automatically execute deterministic ranking only if all required core params are present
      if (parsed.missingFields.length === 0 && parsed.location && parsed.peopleCount) {
        executeMatching({
          purpose: parsed.purpose,
          peopleCount: parsed.peopleCount,
          targetDate: parsed.date || targetDate,
          durationHours: parsed.durationHours || durationHours,
          district: parsed.location,
          priorityLevel: parsed.priorityLevel,
          requiredFacilities: parsed.requiredFacilities,
          accessibilityRequired: parsed.accessibilityRequired,
        });
      }
    } catch {
      setNlError(
        'AI service is currently unavailable. Core SAMPADA decision-support features remain operational.'
      );
    } finally {
      setIsParsingNl(false);
    }
  };

  // Real Gemini-powered Decision Explanation Generator
  const handleExplainWithGemini = async (
    match: MatchEvaluationResult,
    lang: 'HING' | 'EN' | 'HI' = explanationState.language
  ) => {
    setExplanationState((prev) => ({
      ...prev,
      isOpen: true,
      isLoading: true,
      error: null,
      targetAssetId: match.asset.id,
      language: lang,
    }));

    const criteria: MatchingCriteria = {
      purpose,
      peopleCount,
      targetDate,
      durationHours,
      district: location,
      priorityLevel,
      requiredFacilities: {
        computers: requiredComputers,
        projector: requiredProjector,
        airConditioned: requiredAC,
        wheelchairAccessible: requiredAccessibility,
        powerBackup: requiredPowerBackup,
      },
      accessibilityRequired: requiredAccessibility,
    };

    try {
      const res = await explainAlgorithmicScore({
        matchResult: match,
        criteria,
        language: lang,
      });

      if (res.success && res.explanation) {
        setExplanationState({
          isOpen: true,
          isLoading: false,
          text: res.explanation,
          language: lang,
          targetAssetId: match.asset.id,
          error: null,
        });
      } else {
        setExplanationState((prev) => ({
          ...prev,
          isLoading: false,
          error:
            res.error ||
            'Gemini API is not configured or currently unavailable. Core SAMPADA decision-support features remain operational.',
        }));
      }
    } catch {
      setExplanationState((prev) => ({
        ...prev,
        isLoading: false,
        error:
          'AI service is currently unavailable. Core SAMPADA decision-support features remain operational.',
      }));
    }
  };

  const handleSelectDemoScenario = (scenario: DemoScenario) => {
    setActiveScenarioId(scenario.id);
    setVoiceBanner(null);
    setPurpose(scenario.purpose);
    setPeopleCount(scenario.peopleCount);
    setLocation(scenario.district);
    setDurationHours(scenario.durationHours);
    setPriorityLevel(scenario.priorityLevel);
    setRequiredComputers(scenario.requiredComputers);
    setRequiredProjector(scenario.requiredProjector);
    setRequiredAC(scenario.requiredAC);
    setRequiredAccessibility(scenario.requiredAccessibility);

    executeMatching({
      purpose: scenario.purpose,
      peopleCount: scenario.peopleCount,
      targetDate,
      durationHours: scenario.durationHours,
      district: scenario.district,
      priorityLevel: scenario.priorityLevel,
      requiredFacilities: {
        computers: scenario.requiredComputers,
        projector: scenario.requiredProjector,
        airConditioned: scenario.requiredAC,
        wheelchairAccessible: scenario.requiredAccessibility,
        powerBackup: requiredPowerBackup,
      },
      accessibilityRequired: scenario.requiredAccessibility,
    });
  };

  const handleConfirmAllocation = (match: MatchEvaluationResult) => {
    setConfirmedAssetId(match.asset.id);

    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#10b981', '#3b82f6'],
      });
    } catch {
      // Confetti fallback
    }

    const priorityTier =
      priorityLevel === 'Urgent / Disaster Preparedness'
        ? 5
        : priorityLevel === 'Govt Inter-Departmental'
        ? 3
        : priorityLevel === 'Skill & Education'
        ? 2
        : 1;

    const newAllocationRecord: AllocationRecord = {
      allocationId: `ALLOC-${Date.now()}`,
      resourceId: match.asset.id,
      resourceName: match.asset.name,
      requesterPurpose: purpose,
      department: match.asset.department,
      organization: match.asset.department,
      peopleCount,
      date: targetDate.includes('Tomorrow') ? 'Tomorrow' : targetDate,
      startTime: '10:00 AM',
      endTime: '02:00 PM',
      duration: durationHours,
      location: match.asset.location,
      district: match.asset.district,
      requiredFacilities: {
        computers: requiredComputers,
        projector: requiredProjector,
        airConditioned: requiredAC,
        wheelchairAccessible: requiredAccessibility,
        powerBackup: requiredPowerBackup,
      },
      accessibilityRequirements: requiredAccessibility,
      priorityLevel: priorityTier,
      priorityLabel: priorityLevel,
      allocationStatus: 'Active',
      createdAt: 'Just now',
      originalMatchScore: match.matchScore,
    };

    onAllocationCreated({
      title: 'Allocation Sanctioned & Dispatched',
      desc: `${match.asset.name} dynamically allocated for "${purpose}" (${peopleCount} attendees in ${match.asset.district}).`,
      assetName: match.asset.name,
      assetId: match.asset.id,
      record: newAllocationRecord,
    });
  };

  const topMatch = evaluationResult?.topRecommendation;
  const altMatches = evaluationResult?.alternatives || [];
  const rejectedMatches = evaluationResult?.rejected || [];

  return (
    <div id="ai-allocation-engine-view" className="space-y-6">
      {/* Title & Introduction Banner */}
      <div className="p-5 rounded-xl bg-white border border-stone-200 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="text-[10px] font-mono font-semibold tracking-wider px-2 py-0.5 rounded bg-stone-100 text-stone-700 border border-stone-200 uppercase">
                CORE DECISION SUPPORT MODULE
              </span>
              <DataClassificationBadge type="derived" label="ALGORITHMIC EVALUATION" />
              <span className="text-xs text-stone-500">Infrastructure Resource Allocation System</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span>Resource Matching Engine</span>
              <span className="text-xs font-medium px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-sans">
                AI-Assisted
              </span>
            </h1>
            <p className="text-xs text-stone-600 mt-1 max-w-2xl leading-relaxed">
              Dynamically maps social requirements against idle government infrastructure using multi-objective spatial optimization. Transparent algorithmic scoring evaluates capacity, facilities, proximity, idle probability, and public impact.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              id="btn-voice-first-simulate"
              onClick={handleSimulateVoiceInput}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-300 font-semibold text-xs transition-colors cursor-pointer"
              title="Simulate Voice-first Hindi/English input"
            >
              <Mic className="w-4 h-4 text-amber-600" />
              <span>Voice Prompt Demo</span>
            </button>
          </div>
        </div>

        {voiceBanner && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-between text-xs text-amber-900">
            <span className="font-medium">{voiceBanner}</span>
            <span className="text-[10px] font-mono uppercase bg-amber-600 text-white font-bold px-1.5 py-0.5 rounded">
              Auto-Populated & Evaluated
            </span>
          </div>
        )}

        {activePolicyGuardrail?.status === 'Active' && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs text-emerald-900">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                <strong className="text-emerald-950">Active Policy Guardrail:</strong> {activePolicyGuardrail.name} ({activePolicyGuardrail.tagline})
              </span>
            </div>
            <span className="text-[10px] font-mono uppercase bg-emerald-100 text-emerald-800 border border-emerald-300 font-semibold px-2 py-0.5 rounded">
              Algorithmic Weighting Enforced
            </span>
          </div>
        )}
      </div>

      {/* SIH Prototype Demo Scenarios Strip */}
      <div className="p-4 rounded-xl bg-white border border-stone-200 shadow-sm space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span className="text-xs font-semibold text-slate-900 tracking-wide uppercase">
              Evaluation Scenarios
            </span>
            <span className="text-[10px] text-stone-500">
              (Test dynamic matching logic across different facility archetypes)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 pt-1">
          {DEMO_ALLOCATION_SCENARIOS.map((scenario) => {
            const isSelected = activeScenarioId === scenario.id;
            return (
              <button
                key={scenario.id}
                onClick={() => handleSelectDemoScenario(scenario)}
                className={`p-2.5 rounded-lg text-left border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-amber-50 border-amber-500 text-slate-900 shadow-xs'
                    : 'bg-stone-50 border-stone-200 text-stone-600 hover:border-stone-300 hover:bg-stone-100 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[11px] font-semibold truncate">{scenario.title}</span>
                  {isSelected && <Check className="w-3 h-3 text-amber-600 shrink-0" />}
                </div>
                <div className="text-[10px] font-mono text-amber-700 font-medium">{scenario.badge}</div>
                <div className="text-[10px] text-stone-500 mt-0.5 truncate">{scenario.district}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Requirement Form on Left (5 Cols) vs AI Analysis on Right (7 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Request Form */}
        <div className="lg:col-span-5 p-4 sm:p-5 rounded-xl bg-white border border-stone-200 shadow-sm space-y-4">

          {/* Gemini Natural Language Parsing Module */}
          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span className="text-xs font-semibold text-slate-900 tracking-wide uppercase">
                  Natural Language AI Request
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-white text-stone-700 border border-stone-200 font-medium">
                  {geminiStatus?.configured ? 'Gemini 3.8 Flash' : 'AI Parser'}
                </span>
              </div>
              <span className="text-[10px] text-stone-500">
                English • हिन्दी • Hinglish
              </span>
            </div>

            {/* Input Box */}
            <div className="space-y-2">
              <div className="relative">
                <textarea
                  rows={2}
                  value={nlInput}
                  onChange={(e) => setNlInput(e.target.value)}
                  placeholder="Type naturally in Hindi, Hinglish, or English (e.g., 'Kal Jaipur mein 50 students ke liye computer training centre chahiye')..."
                  className="w-full px-3 py-2 pr-24 rounded-lg bg-white border border-stone-300 text-slate-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-xs leading-relaxed"
                />
                <button
                  type="button"
                  id="btn-parse-gemini-req"
                  onClick={() => handleParseNlRequest()}
                  disabled={!nlInput.trim() || isParsingNl}
                  className="absolute right-2 bottom-2.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {isParsingNl ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Parsing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-white" />
                      <span>Parse AI</span>
                    </>
                  )}
                </button>
              </div>

              {/* Quick Example Chips */}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="text-[10px] text-stone-500">Try:</span>
                <button
                  type="button"
                  onClick={() => {
                    const prompt = 'Kal Jaipur mein 50 students ke liye computer training centre chahiye';
                    setNlInput(prompt);
                    handleParseNlRequest(prompt);
                  }}
                  className="text-[10px] px-2 py-0.5 rounded-lg bg-white hover:bg-stone-100 border border-stone-200 hover:border-stone-300 text-stone-600 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  "50-seat computer training Jaipur"
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const prompt = 'Need a 100-seat community hall in Bhopal for civic forum tomorrow';
                    setNlInput(prompt);
                    handleParseNlRequest(prompt);
                  }}
                  className="text-[10px] px-2 py-0.5 rounded-lg bg-white hover:bg-stone-100 border border-stone-200 hover:border-stone-300 text-stone-600 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  "100-seat hall Bhopal"
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const prompt = 'Mujhe ek computer lab chahiye';
                    setNlInput(prompt);
                    handleParseNlRequest(prompt);
                  }}
                  className="text-[10px] px-2 py-0.5 rounded-lg bg-white hover:bg-stone-100 border border-stone-200 hover:border-stone-300 text-stone-600 hover:text-amber-700 transition-colors cursor-pointer"
                  title="Test incomplete prompt to see missing fields warning"
                >
                  "Mujhe lab chahiye" (test missing fields)
                </button>
              </div>
            </div>

            {/* Parsed Extraction Result Display */}
            {parsedNlResult && (
              <div className="p-3 rounded-lg bg-white border border-stone-200 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800 text-[11px] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Structured Intent Extracted
                  </span>
                  <span className="text-[10px] font-mono uppercase bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded font-semibold">
                    Form Parameters Auto-Filled
                  </span>
                </div>

                {/* Breakdown of extracted params */}
                <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                  <div className="bg-stone-50 p-2 rounded-lg border border-stone-200">
                    <span className="text-stone-500 block text-[10px]">Purpose</span>
                    <span className="text-slate-900 font-medium truncate block">{parsedNlResult.purpose || 'Not specified'}</span>
                  </div>
                  <div className="bg-stone-50 p-2 rounded-lg border border-stone-200">
                    <span className="text-stone-500 block text-[10px]">District / Location</span>
                    <span className="text-slate-900 font-medium">{parsedNlResult.location || 'Not specified'}</span>
                  </div>
                  <div className="bg-stone-50 p-2 rounded-lg border border-stone-200">
                    <span className="text-stone-500 block text-[10px]">Attendees</span>
                    <span className="text-slate-900 font-medium">{parsedNlResult.peopleCount || 'Not specified'} seats</span>
                  </div>
                  <div className="bg-stone-50 p-2 rounded-lg border border-stone-200">
                    <span className="text-stone-500 block text-[10px]">Target Date / Duration</span>
                    <span className="text-slate-900 font-medium">{parsedNlResult.date} ({parsedNlResult.durationHours}h)</span>
                  </div>
                </div>

                {/* Missing Fields Warning Banner */}
                {parsedNlResult.missingFields && parsedNlResult.missingFields.length > 0 && (
                  <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2 text-[11px] text-amber-900">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold block">Missing Parameters Detected:</span>
                      <span>
                        Missing: <strong>{parsedNlResult.missingFields.join(', ')}</strong>. Please review and fill the marked field below before executing matching.
                      </span>
                    </div>
                  </div>
                )}

                {/* Friendly explanation */}
                {parsedNlResult.friendlyExplanation && (
                  <p className="text-[11px] text-stone-600 italic pt-1 border-t border-stone-200">
                    "{parsedNlResult.friendlyExplanation}"
                  </p>
                )}
              </div>
            )}

            {/* Fallback error banner */}
            {nlError && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div className="leading-relaxed">{nlError}</div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pb-3 border-b border-stone-200">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-semibold text-slate-900 tracking-wide">
                Requirement Parameters
              </h3>
            </div>
            <span className="text-[10px] text-amber-800 font-mono bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              Live Scoring Input
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setActiveScenarioId(null);
              executeMatching();
            }}
            className="space-y-3.5 text-xs"
          >
            {/* Purpose */}
            <div>
              <label className="text-stone-700 font-medium block mb-1">
                Purpose of Requirement
              </label>
              <input
                type="text"
                value={purpose}
                onChange={(e) => {
                  setPurpose(e.target.value);
                  setActiveScenarioId(null);
                }}
                placeholder="e.g. Need a computer lab for 40 students for digital literacy training"
                className="w-full px-3 py-2 rounded-lg bg-white border border-stone-300 text-slate-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-xs"
                required
              />
            </div>

            {/* People & District */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-stone-700 font-medium block mb-1">
                  Number of People
                </label>
                <div className="relative">
                  <Users className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    min="1"
                    max="2000"
                    value={peopleCount}
                    onChange={(e) => {
                      setPeopleCount(Number(e.target.value));
                      setActiveScenarioId(null);
                    }}
                    className="w-full pl-8 pr-3 py-2 rounded-lg bg-white border border-stone-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-xs"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-stone-700 font-medium block mb-1">
                  Target District
                </label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <select
                    value={location}
                    onChange={(e) => {
                      setLocation(e.target.value);
                      setActiveScenarioId(null);
                    }}
                    className="w-full pl-8 pr-3 py-2 rounded-lg bg-white border border-stone-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-xs"
                  >
                    <option value="Jaipur">Jaipur (Rajasthan)</option>
                    <option value="Delhi">Delhi NCT</option>
                    <option value="Bhopal">Bhopal (MP)</option>
                    <option value="Indore">Indore (MP)</option>
                    <option value="Lucknow">Lucknow (UP)</option>
                    <option value="Pune">Pune (Maharashtra)</option>
                    <option value="Ahmedabad">Ahmedabad (Gujarat)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Date & Duration */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-stone-700 font-medium block mb-1">
                  Required Date / Window
                </label>
                <div className="relative">
                  <Calendar className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 rounded-lg bg-white border border-stone-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-xs"
                    placeholder="e.g. Tomorrow 2 PM"
                  />
                </div>
              </div>

              <div>
                <label className="text-stone-700 font-medium block mb-1">
                  Duration (Hours)
                </label>
                <div className="relative">
                  <Clock className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    min="1"
                    max="24"
                    value={durationHours}
                    onChange={(e) => setDurationHours(Number(e.target.value))}
                    className="w-full pl-8 pr-3 py-2 rounded-lg bg-white border border-stone-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Priority Level */}
            <div>
              <label className="text-stone-700 font-medium block mb-1">
                Department Priority Level
              </label>
              <select
                value={priorityLevel}
                onChange={(e) => {
                  setPriorityLevel(e.target.value as any);
                  setActiveScenarioId(null);
                }}
                className="w-full px-3 py-2 rounded-lg bg-white border border-stone-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-xs"
              >
                <option value="Standard Community">Tier 3: Standard Community / Local Association</option>
                <option value="Skill & Education">Tier 2: National Skill Mission / Education Outreach</option>
                <option value="Govt Inter-Departmental">Tier 2+: Inter-Departmental Official Requirement</option>
                <option value="Urgent / Disaster Preparedness">Tier 1: High Priority / Disaster Preparedness</option>
              </select>
            </div>

            {/* Mandatory Facilities Checkboxes */}
            <div>
              <label className="text-stone-700 font-medium block mb-1.5">
                Required Facilities & Accessibility
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center gap-2 p-2 rounded-lg bg-stone-50 border border-stone-200 cursor-pointer hover:bg-stone-100">
                  <input
                    type="checkbox"
                    checked={requiredComputers}
                    onChange={(e) => {
                      setRequiredComputers(e.target.checked);
                      setActiveScenarioId(null);
                    }}
                    className="rounded text-amber-600 focus:ring-amber-500"
                  />
                  <span className="text-stone-700">Computers / Lab</span>
                </label>

                <label className="flex items-center gap-2 p-2 rounded-lg bg-stone-50 border border-stone-200 cursor-pointer hover:bg-stone-100">
                  <input
                    type="checkbox"
                    checked={requiredProjector}
                    onChange={(e) => {
                      setRequiredProjector(e.target.checked);
                      setActiveScenarioId(null);
                    }}
                    className="rounded text-amber-600 focus:ring-amber-500"
                  />
                  <span className="text-stone-700">Projector & AV</span>
                </label>

                <label className="flex items-center gap-2 p-2 rounded-lg bg-stone-50 border border-stone-200 cursor-pointer hover:bg-stone-100">
                  <input
                    type="checkbox"
                    checked={requiredAC}
                    onChange={(e) => {
                      setRequiredAC(e.target.checked);
                      setActiveScenarioId(null);
                    }}
                    className="rounded text-amber-600 focus:ring-amber-500"
                  />
                  <span className="text-stone-700">Air Conditioned</span>
                </label>

                <label className="flex items-center gap-2 p-2 rounded-lg bg-stone-50 border border-stone-200 cursor-pointer hover:bg-stone-100">
                  <input
                    type="checkbox"
                    checked={requiredAccessibility}
                    onChange={(e) => {
                      setRequiredAccessibility(e.target.checked);
                      setActiveScenarioId(null);
                    }}
                    className="rounded text-amber-600 focus:ring-amber-500"
                  />
                  <span className="text-stone-700">Wheelchair Ramps</span>
                </label>

                <label className="flex items-center gap-2 p-2 rounded-lg bg-stone-50 border border-stone-200 cursor-pointer hover:bg-stone-100 col-span-2">
                  <input
                    type="checkbox"
                    checked={requiredPowerBackup}
                    onChange={(e) => {
                      setRequiredPowerBackup(e.target.checked);
                      setActiveScenarioId(null);
                    }}
                    className="rounded text-amber-600 focus:ring-amber-500"
                  />
                  <span className="text-stone-700">Generator Power Backup (DG Set)</span>
                </label>
              </div>
            </div>

            {/* Submit Action */}
            <button
              type="submit"
              id="btn-trigger-ai-allocation-engine"
              disabled={isProcessing}
              className="w-full py-2.5 rounded-lg bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
            >
              <Sparkles className="w-4 h-4 text-white" />
              <span>
                {isProcessing ? 'Analyzing Infrastructure...' : 'Run Dynamic AI Matching Engine'}
              </span>
            </button>
          </form>
        </div>

        {/* Right Column: AI Processing State or Results */}
        <div className="lg:col-span-7 space-y-4">
          {/* If Processing */}
          {isProcessing && (
            <div className="p-8 rounded-xl bg-white border border-stone-200 shadow-sm flex flex-col items-center justify-center text-center space-y-4 min-h-[440px]">
              <div className="relative w-14 h-14 flex items-center justify-center">
                <div className="w-14 h-14 rounded-full border-2 border-stone-200 border-t-amber-600 animate-spin flex items-center justify-center">
                  <Cpu className="w-5 h-5 text-amber-600" />
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-900 tracking-wide">
                  Evaluating public infrastructure matching score…
                </h3>
                <p className="text-xs text-stone-600 mt-1 max-w-md">
                  Scoring Capacity (20pts), Facilities (20pts), Location (15pts), Availability (15pts), Idle Opportunity (10pts), Conflict Risk (10pts), Accessibility (5pts), & Priority (5pts).
                </p>
              </div>

              {/* Evaluation Progress Steps */}
              <div className="w-full max-w-md space-y-2 text-left pt-2">
                {processingSteps.map((step, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center gap-2 text-xs p-2 rounded-lg transition-colors ${
                      idx < processingStep
                        ? 'text-emerald-800 bg-emerald-50 border border-emerald-200'
                        : idx === processingStep
                        ? 'text-amber-900 bg-amber-50 border border-amber-300 font-medium'
                        : 'text-stone-400 bg-stone-50 border border-stone-100'
                    }`}
                  >
                    {idx < processingStep ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    ) : (
                      <div className="w-3.5 h-3.5 rounded-full border border-current shrink-0 flex items-center justify-center text-[9px]">
                        {idx + 1}
                      </div>
                    )}
                    <span className="truncate">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* If Results Ready */}
          {!isProcessing && topMatch && (
            <div className="space-y-4">
              {/* TOP AI RECOMMENDATION CARD */}
              <div className="p-5 rounded-xl bg-white border border-stone-200 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded bg-amber-50 text-amber-900 border border-amber-200 uppercase tracking-wide">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      TOP AI RECOMMENDATION
                    </span>
                    <span className="text-[10px] text-stone-600 font-mono bg-stone-100 px-2 py-0.5 rounded border border-stone-200">
                      Rank #1 Candidate
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-stone-500">Match Score:</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-emerald-700">
                        {topMatch.matchScore}
                      </span>
                      <span className="text-xs text-stone-400 font-mono">/100</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-0.5 rounded bg-stone-100 text-stone-800 border border-stone-200 font-medium">
                      {topMatch.asset.type}
                    </span>
                    <span className="text-xs text-stone-500">• {topMatch.asset.department}</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 mt-1">
                    {topMatch.asset.name}
                  </h3>
                  <p className="text-xs text-stone-600 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    {topMatch.asset.location} • <strong className="text-slate-800 font-medium">{topMatch.distanceKm} km</strong> from requested district center
                  </p>
                </div>

                {/* Why This Resource? Reasons List */}
                <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900 uppercase text-[10px] tracking-wider flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-amber-600" />
                      Why this resource was selected?
                    </span>
                    <button
                      onClick={() => setSelectedMatchForBreakdown(topMatch)}
                      className="text-[11px] text-amber-700 hover:text-amber-800 underline font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <Info className="w-3 h-3" />
                      <span>Why This Recommendation? (Full Breakdown)</span>
                    </button>
                  </div>
                  <ul className="space-y-1.5 text-stone-700">
                    {topMatch.reasons.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 text-[11px] leading-relaxed">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Score Breakdown Radar Matrix */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-[10px]">
                  <div className="p-2 rounded-lg bg-stone-50 border border-stone-200">
                    <span className="text-stone-500 block truncate">Distance</span>
                    <span className="font-bold text-slate-900 text-xs">{topMatch.breakdown.distanceScore}%</span>
                  </div>
                  <div className="p-2 rounded-lg bg-stone-50 border border-stone-200">
                    <span className="text-stone-500 block truncate">Capacity</span>
                    <span className="font-bold text-slate-900 text-xs">{topMatch.breakdown.capacityScore}%</span>
                  </div>
                  <div className="p-2 rounded-lg bg-stone-50 border border-stone-200">
                    <span className="text-stone-500 block truncate">Facilities</span>
                    <span className="font-bold text-slate-900 text-xs">{topMatch.breakdown.facilityScore}%</span>
                  </div>
                  <div className="p-2 rounded-lg bg-stone-50 border border-stone-200">
                    <span className="text-stone-500 block truncate">Availability</span>
                    <span className="font-bold text-slate-900 text-xs">{topMatch.breakdown.availabilityScore}%</span>
                  </div>
                  <div className="p-2 rounded-lg bg-stone-50 border border-stone-200">
                    <span className="text-stone-500 block truncate">Low Conflict</span>
                    <span className="font-bold text-slate-900 text-xs">{topMatch.breakdown.lowConflictScore}%</span>
                  </div>
                  <div className="p-2 rounded-lg bg-stone-50 border border-stone-200">
                    <span className="text-stone-500 block truncate">Public Impact</span>
                    <span className="font-bold text-slate-900 text-xs">{topMatch.breakdown.publicImpactScore}%</span>
                  </div>
                </div>

                {/* Action Buttons for Top Recommendation */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => onSelectAssetForDigitalTwin(topMatch.asset)}
                      className="text-xs text-stone-600 hover:text-slate-900 underline cursor-pointer"
                    >
                      Inspect Digital Twin Profile
                    </button>
                    <button
                      onClick={() => setSelectedMatchForBreakdown(topMatch)}
                      className="text-xs text-amber-700 hover:text-amber-800 underline font-medium cursor-pointer"
                    >
                      View 8-Point Score Matrix
                    </button>
                    <button
                      id="btn-explain-top-recommendation"
                      onClick={() => handleExplainWithGemini(topMatch)}
                      className="text-xs text-stone-800 hover:text-slate-950 font-medium flex items-center gap-1.5 cursor-pointer bg-stone-100 hover:bg-stone-200 border border-stone-300 px-2.5 py-1 rounded-lg transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      <span>Explain with Gemini AI</span>
                    </button>
                  </div>

                  <button
                    id="btn-confirm-top-allocation"
                    onClick={() => handleConfirmAllocation(topMatch)}
                    disabled={confirmedAssetId === topMatch.asset.id}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer shadow-xs ${
                      confirmedAssetId === topMatch.asset.id
                        ? 'bg-emerald-700 text-white cursor-default'
                        : 'bg-amber-600 hover:bg-amber-700 text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {confirmedAssetId === topMatch.asset.id
                        ? 'Allocation Confirmed & Dispatched'
                        : 'Confirm Dynamic Allocation'}
                    </span>
                  </button>
                </div>

                {/* Gemini Natural Language Explanation Panel */}
                {explanationState.isOpen && explanationState.targetAssetId === topMatch.asset.id && (
                  <div className="mt-3 p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2.5">
                    <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-600" />
                        <span className="text-xs font-semibold text-slate-900 uppercase tracking-wide">
                          Gemini Algorithmic Decision Explanation
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-white text-stone-700 border border-stone-200 font-medium">
                          Deterministic Grounding
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Language switcher */}
                        <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-stone-200 text-[10px]">
                          <Globe className="w-3 h-3 text-stone-500 ml-1" />
                          {(['HING', 'EN', 'HI'] as const).map((lang) => (
                            <button
                              key={lang}
                              onClick={() => handleExplainWithGemini(topMatch, lang)}
                              disabled={explanationState.isLoading}
                              className={`px-1.5 py-0.5 rounded font-semibold cursor-pointer transition-colors ${
                                explanationState.language === lang
                                  ? 'bg-stone-200 text-slate-900'
                                  : 'text-stone-600 hover:text-slate-900'
                              }`}
                            >
                              {lang}
                            </button>
                          ))}
                        </div>

                        <button
                          onClick={() => setExplanationState((prev) => ({ ...prev, isOpen: false }))}
                          className="p-1 rounded-lg hover:bg-stone-200 text-stone-500 hover:text-slate-900 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {explanationState.isLoading ? (
                      <div className="py-4 flex items-center justify-center gap-2 text-xs text-stone-600">
                        <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
                        <span>Synthesizing mathematical explanation with Gemini 3.8 Flash...</span>
                      </div>
                    ) : explanationState.error ? (
                      <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        <div>{explanationState.error}</div>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-800 leading-relaxed whitespace-pre-line bg-white p-3.5 rounded-lg border border-stone-200 shadow-xs">
                        {explanationState.text}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* ALTERNATIVE RESOURCES */}
              {altMatches.length > 0 && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                      <span>Alternative Candidate Resources</span>
                      <span className="text-[10px] font-normal text-stone-500">
                        (Ranked by dynamic suitability score)
                      </span>
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {altMatches.map((alt, i) => (
                      <div
                        key={alt.asset.id}
                        className="p-3.5 rounded-xl bg-white border border-stone-200 hover:border-stone-300 shadow-xs flex flex-col justify-between space-y-2 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-semibold text-amber-700">
                                Alternative #{i + 1}
                              </span>
                              <span className="text-[9px] px-1.5 py-0.2 rounded bg-stone-100 text-stone-700">
                                {alt.asset.district}
                              </span>
                            </div>
                            <h5 className="font-semibold text-slate-900 text-xs line-clamp-1 mt-0.5">
                              {alt.asset.name}
                            </h5>
                            <span className="text-[11px] text-stone-500">
                              {alt.distanceKm} km away • {alt.asset.capacity} seats • {alt.asset.type}
                            </span>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-sm font-bold text-amber-700 block">
                              {alt.matchScore}/100
                            </span>
                            <span className="text-[9px] text-stone-400 font-mono">Score</span>
                          </div>
                        </div>

                        <div className="text-[10px] text-stone-600 line-clamp-2 bg-stone-50 p-1.5 rounded border border-stone-200">
                          {alt.reasons[0]}
                        </div>

                        <div className="pt-2 border-t border-stone-200 flex items-center justify-between gap-2">
                          <button
                            onClick={() => setSelectedMatchForBreakdown(alt)}
                            className="text-[11px] text-amber-700 hover:text-amber-800 underline font-medium cursor-pointer"
                          >
                            Why this score?
                          </button>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => onSelectAssetForDigitalTwin(alt.asset)}
                              className="text-[11px] text-stone-600 hover:text-slate-900 px-2 py-1 rounded hover:bg-stone-100 cursor-pointer"
                            >
                              Details
                            </button>
                            <button
                              onClick={() => handleConfirmAllocation(alt)}
                              disabled={confirmedAssetId === alt.asset.id}
                              className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer transition-colors ${
                                confirmedAssetId === alt.asset.id
                                  ? 'bg-emerald-700 text-white cursor-default'
                                  : 'bg-stone-100 hover:bg-stone-200 text-slate-800 border border-stone-300'
                              }`}
                            >
                              {confirmedAssetId === alt.asset.id ? 'Allocated' : 'Select'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Collapsible Filtered Out Section */}
              {rejectedMatches.length > 0 && (
                <div className="pt-2">
                  <button
                    onClick={() => setShowRejectedList((prev) => !prev)}
                    className="w-full p-2.5 rounded-lg bg-stone-50 border border-stone-200 hover:bg-stone-100 text-xs text-stone-700 flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5 font-medium">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      <span>
                        Filtered Out Facilities ({rejectedMatches.length} Unsuitable Nodes Eliminated)
                      </span>
                    </span>
                    {showRejectedList ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>

                  {showRejectedList && (
                    <div className="mt-2 p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-2">
                      <div className="text-[10px] text-stone-600 mb-1">
                        SAMPADA Eligibility Gatekeeper rejected the following resources due to strict constraint deficits:
                      </div>
                      <div className="space-y-1.5">
                        {rejectedMatches.map((rej) => (
                          <div
                            key={rej.asset.id}
                            className="p-2 rounded-lg bg-white border border-stone-200 flex items-center justify-between text-xs shadow-xs"
                          >
                            <div>
                              <span className="font-semibold text-slate-900">{rej.asset.name}</span>
                              <span className="text-[10px] text-red-600 block">
                                Reason: {rej.rejectionReason || 'Constraint violation'}
                              </span>
                            </div>
                            <span className="text-[10px] font-mono text-stone-500 shrink-0">
                              Cap: {rej.asset.capacity} • {rej.asset.district}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Initial State (Placeholder prior to running) */}
          {!isProcessing && !topMatch && (
            <div className="p-8 rounded-xl bg-white border border-stone-200 shadow-sm flex flex-col items-center justify-center text-center space-y-3 min-h-[440px]">
              <div className="w-12 h-12 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-center text-amber-600">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">
                SAMPADA AI Matching Engine Ready
              </h3>
              <p className="text-xs text-stone-600 max-w-sm leading-relaxed">
                Click any of the <strong>Evaluation Scenarios</strong> above or customize parameters to test how SAMPADA dynamically ranks public facilities using multi-criteria suitability scoring.
              </p>
              <button
                onClick={() => executeMatching()}
                className="mt-2 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs flex items-center gap-2 cursor-pointer transition-colors shadow-xs"
              >
                <span>Run Demonstration Evaluation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* EXPLAINABLE AI SCORE BREAKDOWN MODAL */}
      {selectedMatchForBreakdown && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-white border border-stone-300 shadow-2xl p-6 space-y-5">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-stone-200 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-semibold tracking-wider px-2 py-0.5 rounded bg-stone-100 text-stone-700 border border-stone-200 uppercase">
                    Explainable AI Score Matrix
                  </span>
                  <span className="text-xs text-stone-500">{selectedMatchForBreakdown.asset.district}</span>
                </div>
                <h2 className="text-base font-semibold text-slate-900 mt-1">
                  {selectedMatchForBreakdown.asset.name}
                </h2>
                <p className="text-xs text-stone-600 mt-0.5">
                  {selectedMatchForBreakdown.asset.type} • {selectedMatchForBreakdown.distanceKm} km from requested center • Capacity: {selectedMatchForBreakdown.asset.capacity} seats
                </p>
              </div>

              <div className="text-right flex items-center gap-4">
                <div className="p-2.5 rounded-lg bg-stone-50 border border-stone-200 text-center">
                  <span className="text-[10px] text-stone-500 font-mono block">FINAL MATCH SCORE</span>
                  <div className="text-2xl font-bold text-emerald-700">
                    {selectedMatchForBreakdown.matchScore}
                    <span className="text-xs text-stone-400">/100</span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedMatchForBreakdown(null)}
                  className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-500 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Score Categories Grid */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                Multi-Objective Scoring Breakdown
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* 1. Capacity */}
                <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-900">A. Capacity Match</span>
                    <span className="text-xs font-semibold text-emerald-700 font-mono">
                      {selectedMatchForBreakdown.detailedBreakdown.capacity.score} / {selectedMatchForBreakdown.detailedBreakdown.capacity.maxScore} pts
                    </span>
                  </div>
                  <div className="w-full bg-stone-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-emerald-600 h-1.5 rounded-full"
                      style={{ width: `${selectedMatchForBreakdown.detailedBreakdown.capacity.percentage}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-stone-600 leading-relaxed">
                    {selectedMatchForBreakdown.detailedBreakdown.capacity.explanation}
                  </p>
                </div>

                {/* 2. Facilities */}
                <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-900">B. Facility Match</span>
                    <span className="text-xs font-semibold text-emerald-700 font-mono">
                      {selectedMatchForBreakdown.detailedBreakdown.facility.score} / {selectedMatchForBreakdown.detailedBreakdown.facility.maxScore} pts
                    </span>
                  </div>
                  <div className="w-full bg-stone-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-emerald-600 h-1.5 rounded-full"
                      style={{ width: `${selectedMatchForBreakdown.detailedBreakdown.facility.percentage}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-stone-600 leading-relaxed">
                    {selectedMatchForBreakdown.detailedBreakdown.facility.explanation}
                  </p>
                </div>

                {/* 3. Location */}
                <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-900">C. Location & Distance</span>
                    <span className="text-xs font-semibold text-emerald-700 font-mono">
                      {selectedMatchForBreakdown.detailedBreakdown.location.score} / {selectedMatchForBreakdown.detailedBreakdown.location.maxScore} pts
                    </span>
                  </div>
                  <div className="w-full bg-stone-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-emerald-600 h-1.5 rounded-full"
                      style={{ width: `${selectedMatchForBreakdown.detailedBreakdown.location.percentage}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-stone-600 leading-relaxed">
                    {selectedMatchForBreakdown.detailedBreakdown.location.explanation}
                  </p>
                </div>

                {/* 4. Availability */}
                <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-900">D. Schedule & Availability</span>
                    <span className="text-xs font-semibold text-emerald-700 font-mono">
                      {selectedMatchForBreakdown.detailedBreakdown.availability.score} / {selectedMatchForBreakdown.detailedBreakdown.availability.maxScore} pts
                    </span>
                  </div>
                  <div className="w-full bg-stone-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-emerald-600 h-1.5 rounded-full"
                      style={{ width: `${selectedMatchForBreakdown.detailedBreakdown.availability.percentage}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-stone-600 leading-relaxed">
                    {selectedMatchForBreakdown.detailedBreakdown.availability.explanation}
                  </p>
                </div>

                {/* 5. Idle Opportunity */}
                <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-900">E. Idle Activation Opportunity</span>
                    <span className="text-xs font-semibold text-emerald-700 font-mono">
                      {selectedMatchForBreakdown.detailedBreakdown.idleOpportunity.score} / {selectedMatchForBreakdown.detailedBreakdown.idleOpportunity.maxScore} pts
                    </span>
                  </div>
                  <div className="w-full bg-stone-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-emerald-600 h-1.5 rounded-full"
                      style={{ width: `${selectedMatchForBreakdown.detailedBreakdown.idleOpportunity.percentage}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-stone-600 leading-relaxed">
                    {selectedMatchForBreakdown.detailedBreakdown.idleOpportunity.explanation}
                  </p>
                </div>

                {/* 6. Conflict Risk */}
                <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-900">F. Conflict Risk (Inverse)</span>
                    <span className="text-xs font-semibold text-emerald-700 font-mono">
                      {selectedMatchForBreakdown.detailedBreakdown.conflictRisk.score} / {selectedMatchForBreakdown.detailedBreakdown.conflictRisk.maxScore} pts
                    </span>
                  </div>
                  <div className="w-full bg-stone-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-emerald-600 h-1.5 rounded-full"
                      style={{ width: `${selectedMatchForBreakdown.detailedBreakdown.conflictRisk.percentage}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-stone-600 leading-relaxed">
                    {selectedMatchForBreakdown.detailedBreakdown.conflictRisk.explanation}
                  </p>
                </div>

                {/* 7. Accessibility */}
                <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-900">G. Accessibility Compliance</span>
                    <span className="text-xs font-semibold text-emerald-700 font-mono">
                      {selectedMatchForBreakdown.detailedBreakdown.accessibility.score} / {selectedMatchForBreakdown.detailedBreakdown.accessibility.maxScore} pts
                    </span>
                  </div>
                  <div className="w-full bg-stone-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-emerald-600 h-1.5 rounded-full"
                      style={{ width: `${selectedMatchForBreakdown.detailedBreakdown.accessibility.percentage}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-stone-600 leading-relaxed">
                    {selectedMatchForBreakdown.detailedBreakdown.accessibility.explanation}
                  </p>
                </div>

                {/* 8. Priority Impact */}
                <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-900">H. Priority & Public Mission Synergy</span>
                    <span className="text-xs font-semibold text-emerald-700 font-mono">
                      {selectedMatchForBreakdown.detailedBreakdown.priorityImpact.score} / {selectedMatchForBreakdown.detailedBreakdown.priorityImpact.maxScore} pts
                    </span>
                  </div>
                  <div className="w-full bg-stone-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-emerald-600 h-1.5 rounded-full"
                      style={{ width: `${selectedMatchForBreakdown.detailedBreakdown.priorityImpact.percentage}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-stone-600 leading-relaxed">
                    {selectedMatchForBreakdown.detailedBreakdown.priorityImpact.explanation}
                  </p>
                </div>
              </div>
            </div>

            {/* Gemini Plain-Language Narrative Inside Breakdown Modal */}
            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span className="text-xs font-semibold text-slate-900 uppercase tracking-wide">
                    Gemini Plain-Language Narrative
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-white text-stone-700 border border-stone-200">
                    Gemini 3.8 Flash
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-stone-200 text-[10px]">
                    <Globe className="w-3 h-3 text-stone-500 ml-1" />
                    {(['HING', 'EN', 'HI'] as const).map((lang) => (
                      <button
                        key={lang}
                        onClick={() => handleExplainWithGemini(selectedMatchForBreakdown, lang)}
                        disabled={explanationState.isLoading}
                        className={`px-1.5 py-0.5 rounded font-semibold cursor-pointer transition-colors ${
                          explanationState.language === lang &&
                          explanationState.targetAssetId === selectedMatchForBreakdown.asset.id
                            ? 'bg-stone-200 text-slate-900'
                            : 'text-stone-600 hover:text-slate-900'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleExplainWithGemini(selectedMatchForBreakdown)}
                    disabled={explanationState.isLoading}
                    className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 border border-stone-300 text-slate-800 text-xs font-medium transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    {explanationState.isLoading &&
                    explanationState.targetAssetId === selectedMatchForBreakdown.asset.id ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Sparkles className="w-3 h-3 text-amber-600" />
                    )}
                    <span>Generate Explanation</span>
                  </button>
                </div>
              </div>

              {explanationState.isOpen &&
                explanationState.targetAssetId === selectedMatchForBreakdown.asset.id && (
                  <div className="pt-1">
                    {explanationState.isLoading ? (
                      <div className="py-3 flex items-center justify-center gap-2 text-xs text-stone-600">
                        <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
                        <span>Synthesizing mathematical explanation with Gemini 3.8 Flash...</span>
                      </div>
                    ) : explanationState.error ? (
                      <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                        {explanationState.error}
                      </div>
                    ) : (
                      <div className="text-xs text-slate-800 leading-relaxed whitespace-pre-line bg-white p-3 rounded-lg border border-stone-200 shadow-xs">
                        {explanationState.text}
                      </div>
                    )}
                  </div>
                )}
            </div>

            {/* Governance Disclaimer */}
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
              <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <strong className="block text-amber-950">Decision-Support Guarantee:</strong>
                All ranking scores are calculated deterministically across 8 distinct public welfare parameters. This recommendation serves as decision-support intelligence. Final administrative approval remains with the authorized nodal officer.
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedMatchForBreakdown(null)}
                className="px-4 py-2 rounded-lg bg-stone-100 hover:bg-stone-200 border border-stone-300 text-xs font-semibold text-stone-800 cursor-pointer transition-colors"
              >
                Close Breakdown
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  TrendingUp,
  Sliders,
  Building,
  Users,
  Clock,
  Coins,
  CheckCircle2,
  AlertCircle,
  BarChart3,
  FileDown,
  RotateCcw,
  Zap,
  ArrowRight,
  ShieldCheck,
  School,
  Laptop,
  GraduationCap,
  HeartPulse,
  Award,
  Layers,
  HelpCircle,
  FileText,
  Play,
  Database,
  Radio,
  MapPin,
  Lock,
  X,
  Compass,
  Send,
  MessageSquare,
  Scale,
  PieChart,
  AlertTriangle,
  ChevronRight,
  Info,
  ListOrdered,
  Bot,
  BrainCircuit,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  PublicAsset,
  AllocationRecord,
  ReallocationHistoryItem,
  ActivityNotification,
  PolicyGuardrail,
} from '../../types';
import { calculateSystemAssetIntelligence } from '../../services/assetIntelligenceEngine';
import { calculateDistrictDemandIntelligence } from '../../services/demandIntelligenceEngine';
import {
  synthesizePolicySimulationClient,
  PolicySynthesisResult,
  PolicyRecommendedAction,
} from '../../services/geminiService';

export interface WhatIfSimulationViewProps {
  assets?: PublicAsset[];
  allocations?: AllocationRecord[];
  reallocationHistory?: ReallocationHistoryItem[];
  activityFeed?: ActivityNotification[];
  isEmergencyActive?: boolean;
  activePolicyGuardrail?: PolicyGuardrail | null;
  onApplyPolicyGuardrail?: (guardrail: PolicyGuardrail) => void;
  onDisablePolicyGuardrail?: () => void;
  onNavigate?: (page: string) => void;
}

interface ScenarioPreset {
  id: string;
  title: string;
  tagline: string;
  icon: React.ElementType;
  description: string;
  sliders: {
    schoolActivationRate: number; // in %
    sharingCompliance: number; // in %
    skillPriorityWeight: number; // in %
    weekendFactor: number; // in %
    caretakerIncentive: number; // ₹ per facility/month
  };
  keyInsight: string;
  focusArea: string;
}

const PRESET_SCENARIOS: ScenarioPreset[] = [
  {
    id: 'preset-schools',
    title: '“What if 20% more idle schools are activated after working hours?”',
    tagline: 'Evening Educational & Civic Mobilization',
    icon: School,
    description:
      'Activates government secondary schools between 5:30 PM - 8:30 PM on weekdays for adult literacy, community study circles, and youth mentoring without disrupting regular classes.',
    sliders: {
      schoolActivationRate: 20,
      sharingCompliance: 40,
      skillPriorityWeight: 35,
      weekendFactor: 25,
      caretakerIncentive: 4000,
    },
    keyInsight:
      'Classroom heating/lighting costs are offset by zero capital expenditure for new civic education centers. Unlocks vital evening student-hours.',
    focusArea: 'School Education & Community Literacy',
  },
  {
    id: 'preset-computer-labs',
    title: '“What if underutilized computer labs are shared across departments?”',
    tagline: 'Inter-Departmental ICT & Digital India Grid',
    icon: Laptop,
    description:
      'Bridges secondary schools and model polytechnics with PMKVY, Skill India, and Panchayat digital literacy programs to utilize high-speed optical labs during afternoon and weekend windows.',
    sliders: {
      schoolActivationRate: 15,
      sharingCompliance: 85,
      skillPriorityWeight: 65,
      weekendFactor: 40,
      caretakerIncentive: 5500,
    },
    keyInsight:
      'Bypasses the multi-crore expense of building dedicated IT training centers. Employs certified lab assistants on honorarium.',
    focusArea: 'Digital Literacy & Skill Development',
  },
  {
    id: 'preset-community-halls',
    title: '“What if community halls are prioritized for skill development?”',
    tagline: 'Grassroots Vocational & Livelihoods Hubs',
    icon: GraduationCap,
    description:
      'Shifts Gram Panchayat bhavans and municipal civic halls from sporadic weekend ceremonies to continuous daytime and evening vocational workshops, sewing training, and SHG micro-enterprise incubators.',
    sliders: {
      schoolActivationRate: 10,
      sharingCompliance: 50,
      skillPriorityWeight: 90,
      weekendFactor: 60,
      caretakerIncentive: 4500,
    },
    keyInsight:
      'Transforms single-use marriage halls into 300-day economic catalysts for women self-help groups (SHGs) and local youth.',
    focusArea: 'Women Livelihoods & Micro-Enterprises',
  },
  {
    id: 'preset-disaster-calm',
    title: '“What if disaster-standby shelters host primary health camps during calm seasons?”',
    tagline: 'Dual-Use Resilience Infrastructure',
    icon: HeartPulse,
    description:
      'Utilizes cyclone and flood shelters for preventive rural healthcare, immunizations, and tele-medicine while maintaining a strict recall buffer for climate emergencies.',
    sliders: {
      schoolActivationRate: 5,
      sharingCompliance: 65,
      skillPriorityWeight: 30,
      weekendFactor: 45,
      caretakerIncentive: 3500,
    },
    keyInsight:
      'Maintains active power backup, solar batteries, and clean water filtration through regular usage rather than letting standby systems degrade.',
    focusArea: 'Public Health & Disaster Preparedness',
  },
];

type DataHonestyTier = 'LIVE' | 'DERIVED' | 'SIMULATION' | 'MACRO';

const DataClassificationBadge: React.FC<{ tier: DataHonestyTier; label?: string }> = ({
  tier,
  label,
}) => {
  switch (tier) {
    case 'LIVE':
      return (
        <span
          title="Direct from registered assets and active booking ledger in SAMPADA state"
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
          {label || 'LIVE DATA'}
        </span>
      );
    case 'DERIVED':
      return (
        <span
          title="Deterministic algorithm calculation from SAMPADA Asset & Demand Intelligence engines"
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider bg-indigo-50 text-indigo-800 border border-indigo-200"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
          {label || 'DERIVED METRIC'}
        </span>
      );
    case 'SIMULATION':
      return (
        <span
          title="Projected scenario outcome based on active policy slider levers"
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold uppercase tracking-wider bg-amber-50 text-amber-900 border border-amber-200"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
          {label || 'SIMULATION ESTIMATE'}
        </span>
      );
    case 'MACRO':
      return (
        <span
          title="National econometric assumption (Monte Carlo civic fluidity model across 12,486 facilities)"
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider bg-stone-100 text-stone-700 border border-stone-300"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-stone-500" />
          {label || 'MACRO MODEL ASSUMPTION'}
        </span>
      );
  }
};

export const WhatIfSimulationView: React.FC<WhatIfSimulationViewProps> = ({
  assets = [],
  allocations = [],
  reallocationHistory = [],
  activityFeed = [],
  isEmergencyActive = false,
  activePolicyGuardrail = null,
  onApplyPolicyGuardrail,
  onDisablePolicyGuardrail,
  onNavigate,
}) => {
  // Mode Selection: 'live_registered_grid' (grounded in live assets) vs 'national_macro' (All-India projection)
  const [simulationMode, setSimulationMode] = useState<'live_registered_grid' | 'national_macro'>(
    assets && assets.length > 0 ? 'live_registered_grid' : 'national_macro'
  );

  // Active preset or custom mode
  const [activePresetId, setActivePresetId] = useState<string>('preset-schools');
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [showApplyModal, setShowApplyModal] = useState<boolean>(false);
  const [policyGuardrailName, setPolicyGuardrailName] = useState<string>('');
  const [policyCommittedNotice, setPolicyCommittedNotice] = useState<string | null>(null);

  // Sliders state (initialized to the first preset)
  const [schoolActivationRate, setSchoolActivationRate] = useState<number>(20);
  const [sharingCompliance, setSharingCompliance] = useState<number>(40);
  const [skillPriorityWeight, setSkillPriorityWeight] = useState<number>(35);
  const [weekendFactor, setWeekendFactor] = useState<number>(25);
  const [caretakerIncentive, setCaretakerIncentive] = useState<number>(4000);

  // Geographic Scope filter (for National Macro Model)
  const [geographicScope, setGeographicScope] = useState<string>('all-india');
  // Beneficiary target filter
  const [beneficiaryTarget, setBeneficiaryTarget] = useState<string>('balanced');

  // Load preset parameters
  const handleSelectPreset = (preset: ScenarioPreset) => {
    setActivePresetId(preset.id);
    setIsSimulating(true);
    setTimeout(() => {
      setSchoolActivationRate(preset.sliders.schoolActivationRate);
      setSharingCompliance(preset.sliders.sharingCompliance);
      setSkillPriorityWeight(preset.sliders.skillPriorityWeight);
      setWeekendFactor(preset.sliders.weekendFactor);
      setCaretakerIncentive(preset.sliders.caretakerIncentive);
      setIsSimulating(false);
    }, 350);
  };

  // Reset to Baseline
  const handleResetToBaseline = () => {
    setActivePresetId('custom');
    setSchoolActivationRate(0);
    setSharingCompliance(15);
    setSkillPriorityWeight(20);
    setWeekendFactor(10);
    setCaretakerIncentive(2000);
  };

  // 1. Authoritative Engine Ingestion for Live Grounding
  const liveContextSummary = useMemo(() => {
    if (!assets || assets.length === 0) {
      return null;
    }

    const sysAssetIntel = calculateSystemAssetIntelligence({
      assets,
      allocations,
      reallocationHistory,
      activityFeed,
      isEmergencyActive: !!isEmergencyActive,
    });

    const sysDistrictDemand = calculateDistrictDemandIntelligence({
      assets,
      allocations,
      reallocationHistory,
      activityFeed,
      isEmergencyActive: !!isEmergencyActive,
    });

    const activeAllocationsCount = allocations.filter(
      (a) => a.status === 'Active' || a.status === 'Emergency Active'
    ).length;

    const totalFleetUtilization =
      assets.reduce((sum, a) => sum + (a.utilizationScore || 0), 0) / (assets.length || 1);

    const emergencyProtectedCount = assets.filter(
      (a) => a.status === 'Emergency Reserved' || a.emergencySuitability.isShelterReady
    ).length;

    return {
      sysAssetIntel,
      sysDistrictDemand,
      activeAllocationsCount,
      totalFleetUtilization: Math.round(totalFleetUtilization * 10) / 10,
      emergencyProtectedCount,
      totalAssetsCount: assets.length,
    };
  }, [assets, allocations, reallocationHistory, activityFeed, isEmergencyActive]);

  // 2. Closed-Loop Simulation Mathematical Core
  const simulationResults = useMemo(() => {
    const sRate = schoolActivationRate / 100;
    const cRate = sharingCompliance / 100;
    const kRate = skillPriorityWeight / 100;
    const wRate = weekendFactor / 100;

    // Beneficiary factor adjustment
    let targetMultiplier = 1.0;
    if (beneficiaryTarget === 'youth-skills') targetMultiplier = 1.15;
    if (beneficiaryTarget === 'women-shg') targetMultiplier = 1.08;
    if (beneficiaryTarget === 'health') targetMultiplier = 0.95;

    // ==========================================
    // CASE A: LIVE REGISTERED GRID MODE
    // ==========================================
    if (simulationMode === 'live_registered_grid' && liveContextSummary) {
      const { sysAssetIntel, sysDistrictDemand, totalFleetUtilization, totalAssetsCount } =
        liveContextSummary;

      // Filter categorized subsets from real assets
      const liveSchools = assets.filter((a) => a.type === 'Government School');
      const liveSharing = assets.filter(
        (a) =>
          ['Computer Lab', 'Training Centre', 'Government Office'].includes(a.type) &&
          (!isEmergencyActive || !a.emergencySuitability.isShelterReady)
      );
      const liveCivicHalls = assets.filter(
        (a) =>
          ['Community Hall', 'Panchayat Bhavan'].includes(a.type) &&
          (!isEmergencyActive || !a.emergencySuitability.isShelterReady)
      );
      const liveWeekendNodes = assets.filter(
        (a) =>
          a.facilities.electricity && (!isEmergencyActive || !a.emergencySuitability.isShelterReady)
      );

      // Quantify newly mobilized nodes based on policy levers
      const activeSchoolsCount = Math.round(liveSchools.length * sRate);
      const activeSharingCount = Math.round(liveSharing.length * cRate);
      const activeHallsCount = Math.round(liveCivicHalls.length * kRate);
      const activeWeekendCount = Math.round(liveWeekendNodes.length * wRate);

      const activeMobilizedAssets = Math.min(
        totalAssetsCount,
        Math.max(
          activeSchoolsCount,
          activeSharingCount,
          activeHallsCount,
          Math.round(
            activeSchoolsCount +
              activeSharingCount * 0.7 +
              activeHallsCount * 0.6 +
              activeWeekendCount * 0.4
          )
        )
      );

      // Deterministic fleet utilization gain %
      const schoolLift = (activeSchoolsCount / (totalAssetsCount || 1)) * 26;
      const sharingLift = (activeSharingCount / (totalAssetsCount || 1)) * 22;
      const hallLift = (activeHallsCount / (totalAssetsCount || 1)) * 20;
      const weekendLift = (activeWeekendCount / (totalAssetsCount || 1)) * 14;

      const efficiencyGain = Math.round((schoolLift + sharingLift + hallLift + weekendLift) * 10) / 10;
      const simulatedEfficiency = Math.min(
        95.0,
        Math.round((totalFleetUtilization + efficiencyGain) * 10) / 10
      );

      // Additional hours unlocked per year across live fleet
      const additionalHours = Math.round(
        activeSchoolsCount * 375 +
          activeSharingCount * 280 +
          activeHallsCount * 320 +
          activeWeekendCount * 192
      );

      // Additional beneficiaries per month
      const additionalBeneficiaries = Math.round(
        (activeSchoolsCount * 85 +
          activeSharingCount * 65 +
          activeHallsCount * 110 +
          activeWeekendCount * 55) *
          targetMultiplier
      );

      // Programs enabled
      const potentialPrograms = Math.round((additionalHours / 36) * (1 + kRate * 0.25));

      // Financials in live registered fleet
      const totalIdleExposureLakhs =
        Math.round((sysAssetIntel.totalEstimatedIdleCostExposure / 100000) * 10) / 10;
      const maxPossibleGain = Math.max(1, 100 - totalFleetUtilization);
      const idleCostSavedLakhs = Math.min(
        totalIdleExposureLakhs,
        Math.round((totalIdleExposureLakhs * (efficiencyGain / maxPossibleGain)) * 10) / 10
      );
      const remainingIdleCostLakhs = Math.max(
        0,
        Math.round((totalIdleExposureLakhs - idleCostSavedLakhs) * 10) / 10
      );

      // Capital expenditure avoided (Crores) by avoiding duplicate construction
      const capexSavingsCrores = Math.round(activeMobilizedAssets * 0.65 * 10) / 10;

      // Operating expenditure (Caretaker honorarium DBT)
      const opexMonthlyLakhs =
        Math.round(((activeMobilizedAssets * caretakerIncentive) / 100000) * 10) / 10;

      // Real District-level impact breakdown
      const districtsMap: Record<string, PublicAsset[]> = {};
      assets.forEach((a) => {
        if (!districtsMap[a.district]) districtsMap[a.district] = [];
        districtsMap[a.district].push(a);
      });

      const districtImpacts = Object.keys(districtsMap).map((distName) => {
        const dAssets = districtsMap[distName];
        const dAllocations = allocations.filter((al) =>
          dAssets.some((as) => as.id === al.assetId && (al.status === 'Active' || al.status === 'Emergency Active'))
        );
        const baselineUtil =
          Math.round(
            (dAssets.reduce((sum, a) => sum + (a.utilizationScore || 0), 0) / (dAssets.length || 1)) *
              10
          ) / 10;

        // Gap score from Demand Intelligence Engine
        const dModel = sysDistrictDemand.districts.find((dm) => dm.districtName === distName);
        const gapScore = dModel ? dModel.infrastructureGapScore : 45;
        const bottleneck = dModel?.topCategoryGaps?.[0]?.category || 'General Civic Access';

        // Local district gain
        const dGain = Math.round(efficiencyGain * (1 + (gapScore / 100) * 0.4) * 10) / 10;
        const simUtil = Math.min(95, Math.round((baselineUtil + dGain) * 10) / 10);
        const dIdleCostAnnual = dAssets.reduce((sum, a) => sum + a.annualMaintenanceCost, 0);
        const dSavingsLakhs =
          Math.round(((dIdleCostAnnual * (dGain / 100) * 0.55) / 100000) * 10) / 10;

        return {
          districtName: distName,
          assetCount: dAssets.length,
          activeBookings: dAllocations.length,
          baselineUtil,
          gapScore,
          bottleneck,
          simUtil,
          dGain,
          dSavingsLakhs,
        };
      });

      // Deterministic lever contribution calculations for Executive Intelligence
      const totalGainSum = schoolLift + sharingLift + hallLift + weekendLift || 0.001;
      const leverContributions = [
        {
          leverId: 'school',
          leverName: 'School Post-Hours Activation',
          liftPercentage: Math.round(schoolLift * 10) / 10,
          shareOfGain: Math.round((schoolLift / totalGainSum) * 100),
          mobilizedAssets: activeSchoolsCount,
          description: `${schoolActivationRate}% evening activation across ${liveSchools.length} registered schools`,
        },
        {
          leverId: 'sharing',
          leverName: 'Cross-Department Sharing Compliance',
          liftPercentage: Math.round(sharingLift * 10) / 10,
          shareOfGain: Math.round((sharingLift / totalGainSum) * 100),
          mobilizedAssets: activeSharingCount,
          description: `${sharingCompliance}% inter-agency sharing of ${liveSharing.length} training labs & offices`,
        },
        {
          leverId: 'skill',
          leverName: 'Community Hall Skill Priority',
          liftPercentage: Math.round(hallLift * 10) / 10,
          shareOfGain: Math.round((hallLift / totalGainSum) * 100),
          mobilizedAssets: activeHallsCount,
          description: `${skillPriorityWeight}% skilling priority across ${liveCivicHalls.length} community halls`,
        },
        {
          leverId: 'weekend',
          leverName: 'Weekend Multi-Shift Factor',
          liftPercentage: Math.round(weekendLift * 10) / 10,
          shareOfGain: Math.round((weekendLift / totalGainSum) * 100),
          mobilizedAssets: activeWeekendCount,
          description: `${weekendFactor}% weekend multi-shift across ${liveWeekendNodes.length} powered nodes`,
        },
        {
          leverId: 'honorarium',
          leverName: 'Caretaker Honorarium DBT',
          liftPercentage: 0,
          shareOfGain: 0,
          mobilizedAssets: activeMobilizedAssets,
          description: `₹${caretakerIncentive.toLocaleString('en-IN')}/mo caretaker honorarium (₹${opexMonthlyLakhs}L/mo budget) ensuring custodial readiness`,
        },
      ];

      return {
        mode: 'live_registered_grid' as const,
        assetCount: totalAssetsCount,
        scopeName: `Live Registered Grid (${totalAssetsCount} Verified SAMPADA Nodes)`,
        baselineEfficiency: totalFleetUtilization,
        efficiencyGain,
        simulatedEfficiency,
        additionalBeneficiaries,
        additionalHours,
        potentialPrograms,
        activeMobilizedAssets,
        capexSavingsCrores,
        opexMonthlyLakhs,
        idleCostSavedLakhs,
        remainingIdleCostLakhs,
        totalIdleExposureLakhs,
        districtImpacts,
        leverContributions,
        emergencyProtectedCount: liveContextSummary.emergencyProtectedCount,
        activeAllocationsCount: liveContextSummary.activeAllocationsCount,
      };
    }

    // ==========================================
    // CASE B: NATIONAL MACRO MODEL
    // ==========================================
    let assetCount = 12486; // default all-india
    let scopeName = 'National Grid (All India)';
    if (geographicScope === 'northern') {
      assetCount = 4890;
      scopeName = 'Northern Zone (Jaipur, Delhi, Lucknow)';
    } else if (geographicScope === 'western-central') {
      assetCount = 5120;
      scopeName = 'Central & Western Zone (Indore, Bhopal, Pune, Ahmedabad)';
    } else if (geographicScope === 'aspirational') {
      assetCount = 2476;
      scopeName = 'NITI Aayog Aspirational Districts (Priority Focus)';
    }

    const compositeIndex = sRate * 0.35 + cRate * 0.25 + kRate * 0.25 + wRate * 0.15;

    const additionalBeneficiaries = Math.round(
      assetCount * (sRate * 28 + cRate * 22 + kRate * 24 + wRate * 16) * 1.75 * targetMultiplier
    );

    const additionalHours = Math.round(
      assetCount * (sRate * 38 + cRate * 32 + kRate * 28 + wRate * 24) * 4.8
    );

    const potentialPrograms = Math.round((additionalHours / 36) * (1 + kRate * 0.3));
    const baselineEfficiency = 41.6;
    const efficiencyGain = Math.round(compositeIndex * 46.4 * 10) / 10;
    const simulatedEfficiency = Math.min(94.5, Math.round((baselineEfficiency + efficiencyGain) * 10) / 10);

    const capexSavingsCrores =
      Math.round((additionalHours * 0.000135 + assetCount * compositeIndex * 0.0038) * 10) / 10;

    const activeMobilizedAssets = Math.round(assetCount * compositeIndex);
    const opexMonthlyLakhs = Math.round((activeMobilizedAssets * caretakerIncentive) / 100000);

    const macroGainSum = efficiencyGain || 0.001;
    const macroSLift = Math.round((sRate * 0.35 * 46.4) * 10) / 10;
    const macroCLift = Math.round((cRate * 0.25 * 46.4) * 10) / 10;
    const macroKLift = Math.round((kRate * 0.25 * 46.4) * 10) / 10;
    const macroWLift = Math.round((wRate * 0.15 * 46.4) * 10) / 10;
    const leverContributions = [
      {
        leverId: 'school',
        leverName: 'School Post-Hours Activation',
        liftPercentage: macroSLift,
        shareOfGain: Math.round((macroSLift / macroGainSum) * 100),
        mobilizedAssets: Math.round(assetCount * sRate * 0.35),
        description: `${schoolActivationRate}% evening activation across macro educational assets`,
      },
      {
        leverId: 'sharing',
        leverName: 'Cross-Department Sharing Compliance',
        liftPercentage: macroCLift,
        shareOfGain: Math.round((macroCLift / macroGainSum) * 100),
        mobilizedAssets: Math.round(assetCount * cRate * 0.25),
        description: `${sharingCompliance}% inter-department sharing compliance`,
      },
      {
        leverId: 'skill',
        leverName: 'Community Hall Skill Priority',
        liftPercentage: macroKLift,
        shareOfGain: Math.round((macroKLift / macroGainSum) * 100),
        mobilizedAssets: Math.round(assetCount * kRate * 0.25),
        description: `${skillPriorityWeight}% skill development prioritization`,
      },
      {
        leverId: 'weekend',
        leverName: 'Weekend Multi-Shift Factor',
        liftPercentage: macroWLift,
        shareOfGain: Math.round((macroWLift / macroGainSum) * 100),
        mobilizedAssets: Math.round(assetCount * wRate * 0.15),
        description: `${weekendFactor}% weekend multi-shift mobilization`,
      },
      {
        leverId: 'honorarium',
        leverName: 'Caretaker Honorarium DBT',
        liftPercentage: 0,
        shareOfGain: 0,
        mobilizedAssets: activeMobilizedAssets,
        description: `₹${caretakerIncentive.toLocaleString('en-IN')}/mo honorarium across macro nodes`,
      },
    ];

    return {
      mode: 'national_macro' as const,
      assetCount,
      scopeName,
      baselineEfficiency,
      efficiencyGain,
      simulatedEfficiency,
      additionalBeneficiaries,
      additionalHours,
      potentialPrograms,
      activeMobilizedAssets,
      capexSavingsCrores,
      opexMonthlyLakhs,
      idleCostSavedLakhs: Math.round(capexSavingsCrores * 14),
      remainingIdleCostLakhs: Math.round(capexSavingsCrores * 22),
      totalIdleExposureLakhs: Math.round(capexSavingsCrores * 36),
      districtImpacts: [],
      leverContributions,
      emergencyProtectedCount: 0,
      activeAllocationsCount: 0,
    };
  }, [
    simulationMode,
    assets,
    allocations,
    liveContextSummary,
    schoolActivationRate,
    sharingCompliance,
    skillPriorityWeight,
    weekendFactor,
    caretakerIncentive,
    geographicScope,
    beneficiaryTarget,
    isEmergencyActive,
  ]);

  // 3. AI Policy Analyst & Executive Intelligence State
  const [aiSynthesis, setAiSynthesis] = useState<PolicySynthesisResult | null>(null);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiLanguage, setAiLanguage] = useState<'EN' | 'HI' | 'HING'>('EN');
  const [userQuestion, setUserQuestion] = useState('');
  const [lastInquiry, setLastInquiry] = useState<string | null>(null);
  const [activeAnalystTab, setActiveAnalystTab] = useState<'brief' | 'comparison' | 'levers' | 'districts'>('brief');

  // Grounded simulation context sent to Gemini
  const simulationContext = useMemo(() => {
    return {
      simulationMode: simulationResults.mode,
      timestamp: new Date().toISOString(),
      dataClassificationMatrix: {
        registeredAssets:
          simulationResults.mode === 'live_registered_grid' ? 'LIVE_DATA' : 'MACRO_MODEL_ASSUMPTION',
        activeBookings:
          simulationResults.mode === 'live_registered_grid' ? 'LIVE_DATA' : 'MACRO_MODEL_ASSUMPTION',
        baselineUtilization:
          simulationResults.mode === 'live_registered_grid' ? 'DERIVED_METRIC' : 'MACRO_MODEL_ASSUMPTION',
        idleCapacity:
          simulationResults.mode === 'live_registered_grid' ? 'DERIVED_METRIC' : 'MACRO_MODEL_ASSUMPTION',
        idleCostExposure:
          simulationResults.mode === 'live_registered_grid' ? 'DERIVED_METRIC' : 'MACRO_MODEL_ASSUMPTION',
        simulatedOutcomes: 'SIMULATION_ESTIMATE',
      },
      baseline: {
        registeredAssets: simulationResults.assetCount,
        activeBookings: simulationResults.activeAllocationsCount,
        baselineUtilization: simulationResults.baselineEfficiency,
        idleCapacity: Math.round((100 - simulationResults.baselineEfficiency) * 10) / 10,
        idleCostExposureLakhs: simulationResults.totalIdleExposureLakhs,
      },
      policyConfiguration: {
        schoolPostHoursActivationPercent: schoolActivationRate,
        crossDepartmentSharingCompliancePercent: sharingCompliance,
        communityHallSkillPriorityWeightPercent: skillPriorityWeight,
        weekendMultiShiftFactorPercent: weekendFactor,
        caretakerHonorariumMonthlyRupees: caretakerIncentive,
      },
      simulationOutcome: {
        simulatedUtilization: simulationResults.simulatedEfficiency,
        efficiencyGainPercent: simulationResults.efficiencyGain,
        activeMobilizedAssets: simulationResults.activeMobilizedAssets,
        unlockedHoursAnnual: simulationResults.additionalHours,
        beneficiariesMonthly: simulationResults.additionalBeneficiaries,
        capexAvoidedCrores: simulationResults.capexSavingsCrores,
        idleCostSavedLakhs: simulationResults.idleCostSavedLakhs,
        opexRequirementMonthlyLakhs: simulationResults.opexMonthlyLakhs,
        potentialProgramsAnnual: simulationResults.potentialPrograms,
      },
      leverContributions: simulationResults.leverContributions,
      districtImpacts: simulationResults.districtImpacts.map((d) => ({
        district: d.districtName,
        assetCount: d.assetCount,
        activeBookings: d.activeBookings,
        baselineUtilPercent: d.baselineUtil,
        simUtilPercent: d.simUtil,
        gainPercent: d.dGain,
        savingsLakhs: d.dSavingsLakhs,
        gapScore: d.gapScore,
        bottleneck: d.bottleneck,
      })),
      emergencyState: {
        isEmergencyActive: !!isEmergencyActive,
        protectedShelterAssetsCount: simulationResults.emergencyProtectedCount,
        statutorySafeguardsEnforced: true,
      },
      activePolicyGuardrail: activePolicyGuardrail || null,
      policyPriorityHierarchy: [
        '1. Statutory Disaster Reserve (Protected Shelter Buffers)',
        '2. Physical Asset Eligibility (Capacity, IT, Accessibility)',
        '3. Mission Criticality (Disaster > Skilling > Inter-Agency > Community)',
        '4. Active Policy Guardrail (Incentive & Scheduling Bonuses)',
        '5. Regional Utilization Optimization',
      ],
    };
  }, [
    simulationResults,
    schoolActivationRate,
    sharingCompliance,
    skillPriorityWeight,
    weekendFactor,
    caretakerIncentive,
    isEmergencyActive,
    activePolicyGuardrail,
  ]);

  const handleRunPolicySynthesis = async (questionOverride?: string) => {
    const questionToAsk = questionOverride !== undefined ? questionOverride : userQuestion;
    setIsSynthesizing(true);
    setAiError(null);
    setLastInquiry(questionToAsk.trim() || 'Comprehensive Executive Synthesis');

    const result = await synthesizePolicySimulationClient({
      simulationContext,
      userQuestion: questionToAsk.trim() || undefined,
      language: aiLanguage,
    });

    setIsSynthesizing(false);
    if (result.success && result.data) {
      setAiSynthesis(result.data);
      if (questionOverride) {
        setUserQuestion('');
      }
    } else {
      setAiError(
        result.error ||
          'AI Policy Synthesis temporarily unavailable. Deterministic simulation results remain available.'
      );
    }
  };

  // Export policy whitepaper
  const handleExportPolicyReport = () => {
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 },
    });

    const report = {
      title: 'SAMPADA Closed-Loop Policy Simulation & Strategic Impact Report',
      simulationMode: simulationResults.mode,
      timestamp: new Date().toISOString(),
      dataClassificationMatrix: {
        liveData: 'Direct data from registered assets and verified allocations ledger',
        derivedMetrics: 'Deterministic output from Asset & Demand Intelligence engines',
        simulationEstimates: 'Projected policy lever impact',
        macroAssumptions:
          simulationResults.mode === 'national_macro'
            ? 'Monte Carlo civic fluidity model across 12,486 national facilities'
            : 'N/A (Closed-loop Live Registered Grid)',
      },
      monitoredFleetBaseline: {
        mode: simulationResults.mode,
        assetBaseCount: simulationResults.assetCount,
        baselineUtilizationPercent: `${simulationResults.baselineEfficiency}%`,
        activeOperationalBookings: simulationResults.activeAllocationsCount,
        statutoryEmergencySheltersProtected: simulationResults.emergencyProtectedCount,
      },
      policySlidersConfigured: {
        schoolPostHoursActivationRate: `${schoolActivationRate}%`,
        crossDepartmentSharingCompliance: `${sharingCompliance}%`,
        communityHallSkillPriorityWeight: `${skillPriorityWeight}%`,
        weekendMultiShiftFactor: `${weekendFactor}%`,
        caretakerHonorariumAllocated: `₹${caretakerIncentive.toLocaleString('en-IN')}/month/facility`,
      },
      simulatedOutcomes: {
        simulatedFleetUtilization: `${simulationResults.simulatedEfficiency}% (+${simulationResults.efficiencyGain}% gain)`,
        unlockedCapacityHoursAnnual: simulationResults.additionalHours.toLocaleString('en-IN'),
        monthlyBeneficiariesServed: simulationResults.additionalBeneficiaries.toLocaleString('en-IN'),
        potentialProgramsEnabledAnnual: simulationResults.potentialPrograms.toLocaleString('en-IN'),
        projectedCapExAvoided: `₹${simulationResults.capexSavingsCrores} Crore`,
        projectedIdleCostSaved: `₹${simulationResults.idleCostSavedLakhs} Lakhs`,
        projectedOpexRequirement: `₹${simulationResults.opexMonthlyLakhs} Lakhs / month`,
      },
      activePolicyGuardrail: activePolicyGuardrail,
      districtBreakdown: simulationResults.districtImpacts,
      aiPolicySynthesis: aiSynthesis
        ? {
            executiveSummary: aiSynthesis.executiveSummary,
            policyObjective: aiSynthesis.policyObjective,
            recommendedAction: aiSynthesis.recommendedAction,
            confidenceScore: aiSynthesis.confidence,
            keyFindings: aiSynthesis.keyFindings,
            benefits: aiSynthesis.benefits,
            tradeoffs: aiSynthesis.tradeoffs,
            risks: aiSynthesis.risks,
            districtHighlights: aiSynthesis.districtHighlights,
            implementationSteps: aiSynthesis.implementationSteps,
            governanceNotes: aiSynthesis.governanceNotes,
          }
        : null,
    };

    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(report, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute(
      'download',
      `SAMPADA_Policy_Simulation_${simulationResults.mode}_${Date.now()}.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Open Apply Policy Guardrail Modal
  const handleOpenApplyModal = () => {
    const preset = PRESET_SCENARIOS.find((p) => p.id === activePresetId);
    setPolicyGuardrailName(
      preset ? preset.tagline : 'Evening School & Cross-Departmental Sharing Directive'
    );
    setShowApplyModal(true);
  };

  // Confirm Apply Policy Guardrail
  const handleConfirmApplyGuardrail = () => {
    const preset = PRESET_SCENARIOS.find((p) => p.id === activePresetId);
    const newGuardrail: PolicyGuardrail = {
      id: `GUARDRAIL-${Date.now()}`,
      name: policyGuardrailName.trim() || 'Active Strategic Guardrail',
      tagline: preset ? preset.title : 'Strategic Multi-Shift Allocation Protocol',
      scope: simulationResults.mode,
      activatedAt: new Date().toISOString(),
      activatedBy: 'SAMPADA Strategic Simulation Engine',
      status: 'Active',
      levers: {
        schoolActivationRate,
        sharingCompliance,
        skillPriorityWeight,
        weekendFactor,
        caretakerIncentive,
      },
      impactSummary: {
        targetAssetsCount: simulationResults.activeMobilizedAssets,
        projectedUtilizationGainPercent: simulationResults.efficiencyGain,
        projectedIdleCostSavedLakhs: simulationResults.idleCostSavedLakhs,
        unlockedCapacityHours: simulationResults.additionalHours,
        keyDirective:
          preset?.keyInsight ||
          `Activated ${simulationResults.activeMobilizedAssets} community nodes with ${schoolActivationRate}% school evening mobilization and ${sharingCompliance}% lab sharing.`,
      },
    };

    if (onApplyPolicyGuardrail) {
      onApplyPolicyGuardrail(newGuardrail);
    }

    setShowApplyModal(false);
    setPolicyCommittedNotice(
      `Policy Guardrail "${newGuardrail.name}" enforced. The Resource Matching Engine now factors these weights for future allocations.`
    );

    confetti({
      particleCount: 75,
      spread: 70,
      origin: { y: 0.6 },
    });

    setTimeout(() => {
      setPolicyCommittedNotice(null);
    }, 6000);
  };

  return (
    <div id="whatif-simulation-view" className="space-y-5">
      {/* Top Banner with Institutional Classification */}
      <div className="p-5 sm:p-6 rounded-lg bg-white border border-stone-200 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold tracking-wider bg-amber-50 text-amber-900 border border-amber-200 uppercase">
                POLICY WORKBENCH
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold tracking-wider bg-stone-100 text-slate-700 border border-stone-200 uppercase">
                SIMULATION & SCENARIO ANALYSIS
              </span>
              <DataClassificationBadge
                tier={simulationMode === 'live_registered_grid' ? 'LIVE' : 'MACRO'}
                label={
                  simulationMode === 'live_registered_grid'
                    ? 'GROUNDED IN LIVE FLEET'
                    : 'MACRO PROJECTION'
                }
              />
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span>National Strategic Policy & What-If Simulator</span>
              <Sparkles className="w-4 h-4 text-amber-600" />
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed">
              Model structural infrastructure policies before allocating public funds.
              Simulate the capacity, social, and budgetary impact of unlocking idle schools, sharing ICT labs,
              and expanding weekend multi-shift access—grounded directly in live registered facilities.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              id="btn-reset-simulation"
              type="button"
              onClick={handleResetToBaseline}
              className="px-3 py-1.5 rounded-md bg-stone-100 hover:bg-stone-200 text-slate-700 border border-stone-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Baseline</span>
            </button>

            <button
              id="btn-export-simulation-report"
              type="button"
              onClick={handleExportPolicyReport}
              className="px-3.5 py-1.5 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <FileDown className="w-4 h-4" />
              <span>Export Policy Whitepaper</span>
            </button>
          </div>
        </div>

        {/* Dual Mode Switcher Banner */}
        <div className="mt-4 pt-3.5 border-t border-stone-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Simulation Grounding Mode:
            </span>
          </div>

          <div className="grid grid-cols-2 p-1 rounded-md bg-stone-100 border border-stone-200 max-w-md w-full">
            <button
              id="mode-toggle-live-grid"
              type="button"
              onClick={() => setSimulationMode('live_registered_grid')}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                simulationMode === 'live_registered_grid'
                  ? 'bg-white text-emerald-800 font-semibold shadow-xs border border-stone-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Live Registered Grid ({assets.length} Assets)</span>
            </button>

            <button
              id="mode-toggle-national-macro"
              type="button"
              onClick={() => setSimulationMode('national_macro')}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                simulationMode === 'national_macro'
                  ? 'bg-white text-amber-800 font-semibold shadow-xs border border-stone-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>National Macro Model (12,486 Nodes)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Active Policy Guardrail Status Strip (if active in state) */}
      {activePolicyGuardrail && activePolicyGuardrail.status === 'Active' && (
        <div className="p-4 rounded-lg bg-emerald-50/70 border border-emerald-300 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-800 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-900">
                  Active Policy Guardrail Enforced
                </span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 uppercase">
                  OPERATIONAL IN MATCHING ENGINE
                </span>
              </div>
              <h4 className="text-xs font-semibold text-slate-900 mt-0.5">
                {activePolicyGuardrail.name} — <span className="text-slate-700 font-normal">{activePolicyGuardrail.tagline}</span>
              </h4>
              <p className="text-[11px] text-slate-600 mt-0.5">
                {activePolicyGuardrail.impactSummary.keyDirective}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onDisablePolicyGuardrail && (
              <button
                id="btn-disable-guardrail"
                type="button"
                onClick={onDisablePolicyGuardrail}
                className="px-3 py-1.5 rounded-md bg-white hover:bg-stone-50 text-red-700 border border-red-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Deactivate Guardrail</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Policy Committed Success Notification */}
      {policyCommittedNotice && (
        <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span className="leading-relaxed font-medium">{policyCommittedNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setPolicyCommittedNotice(null)}
            className="text-slate-500 hover:text-slate-900 text-xs cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Grounding & Data Honesty Diagnostic Strip */}
      <div className="p-3.5 rounded-lg bg-white border border-stone-200 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <Database className="w-4 h-4 text-amber-700" />
            Data Classification Integrity:
          </span>
          <DataClassificationBadge tier="LIVE" label="LIVE" />
          <DataClassificationBadge tier="DERIVED" label="DERIVED" />
          <DataClassificationBadge tier="SIMULATION" label="SIMULATION" />
          {simulationMode === 'national_macro' && (
            <DataClassificationBadge tier="MACRO" label="MACRO" />
          )}
        </div>

        <div className="flex items-center gap-3 text-[11px] text-slate-500 font-mono">
          {simulationMode === 'live_registered_grid' ? (
            <span>
              Baseline: {assets.length} assets • {simulationResults.activeAllocationsCount} active bookings • {simulationResults.emergencyProtectedCount} emergency-protected
            </span>
          ) : (
            <span>Macro Sample: 12,486 All-India assets • Baseline Efficiency: 41.6%</span>
          )}
        </div>
      </div>

      {/* Preset Scenario Cards Strip */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-amber-700" />
            <h2 className="text-xs font-semibold text-slate-800 uppercase tracking-wider">
              Strategic What-If Scenario Presets
            </h2>
          </div>
          <span className="text-[11px] text-slate-500">
            Select a preset to load tested policy levers into the simulation engine
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {PRESET_SCENARIOS.map((preset) => {
            const Icon = preset.icon;
            const isSelected = activePresetId === preset.id;

            return (
              <div
                key={preset.id}
                id={`preset-card-${preset.id}`}
                onClick={() => handleSelectPreset(preset)}
                className={`p-4 rounded-lg border transition-colors cursor-pointer relative flex flex-col justify-between group shadow-xs ${
                  isSelected
                    ? 'bg-amber-50/50 border-amber-500 shadow-xs'
                    : 'bg-white border-stone-200 hover:border-stone-300'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-3 right-3 flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-100 border border-amber-300 text-[9px] font-mono font-semibold text-amber-900">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
                    ACTIVE
                  </div>
                )}

                <div>
                  <div className="flex items-center gap-2.5 mb-2.5">
                    <div
                      className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
                        isSelected
                          ? 'bg-amber-600 text-white font-bold'
                          : 'bg-stone-100 text-amber-700 group-hover:bg-stone-200'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono font-medium text-amber-700 uppercase tracking-wider block">
                        {preset.focusArea}
                      </span>
                      <h3 className="text-xs font-semibold text-slate-900 leading-snug">
                        {preset.tagline}
                      </h3>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-600 leading-relaxed mb-3">
                    {preset.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-stone-200 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                  <span>Schools: +{preset.sliders.schoolActivationRate}%</span>
                  <span>Sharing: {preset.sliders.sharingCompliance}%</span>
                  <span>Skills: {preset.sliders.skillPriorityWeight}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Core Simulation Grid: Levers (Left) & Comparative Visualizer (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 6 Columns: Interactive Levers */}
        <div className="lg:col-span-6 p-4 sm:p-5 rounded-lg bg-white border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-stone-200">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-amber-700" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-800">
                Policy Levers & Threshold Sliders
              </h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500">
              Scope: {simulationResults.scopeName}
            </span>
          </div>

          {/* Demographic & Scope Dropdowns (for National Macro Model) */}
          {simulationMode === 'national_macro' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Target Geographic Scope
                </label>
                <select
                  id="select-geo-scope"
                  value={geographicScope}
                  onChange={(e) => {
                    setActivePresetId('custom');
                    setGeographicScope(e.target.value);
                  }}
                  className="w-full px-3 py-1.5 rounded-md bg-stone-50 border border-stone-300 text-slate-800 text-xs focus:outline-none focus:border-amber-600 focus:bg-white"
                >
                  <option value="all-india">All-India National Grid (12,486 Assets)</option>
                  <option value="northern">Northern Zone: Jaipur, Delhi, Lucknow (4,890)</option>
                  <option value="western-central">Central & West: Indore, Pune, Bhopal (5,120)</option>
                  <option value="aspirational">Aspirational Districts (NITI Aayog: 2,476)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Target Beneficiary Demographic
                </label>
                <select
                  id="select-target-demographic"
                  value={beneficiaryTarget}
                  onChange={(e) => {
                    setActivePresetId('custom');
                    setBeneficiaryTarget(e.target.value);
                  }}
                  className="w-full px-3 py-1.5 rounded-md bg-stone-50 border border-stone-300 text-slate-800 text-xs focus:outline-none focus:border-amber-600 focus:bg-white"
                >
                  <option value="balanced">Balanced Civic & Youth Development</option>
                  <option value="youth-skills">Youth & Digital Skilling Priority</option>
                  <option value="women-shg">Women Self-Help Groups (SHGs)</option>
                  <option value="health">Preventive Healthcare & Telemedicine</option>
                </select>
              </div>
            </div>
          ) : (
            /* Live Grid Context Notice */
            <div className="p-3 rounded-md bg-stone-50 border border-stone-200 flex items-center justify-between text-xs text-slate-700">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  <strong className="text-slate-900">Fleet Grounding Active:</strong> Simulating across {assets.length} registered nodes in{' '}
                  {Array.from(new Set(assets.map((a) => a.district))).length} districts.
                </span>
              </div>
              <DataClassificationBadge tier="LIVE" label="LIVE" />
            </div>
          )}

          {/* Interactive Sliders */}
          <div className="space-y-3.5 text-xs">
            {/* Slider 1: Schools Post-Hours */}
            <div className="p-3 rounded-md bg-stone-50 border border-stone-200 space-y-1.5">
              <div className="flex justify-between items-center text-slate-800 font-medium">
                <span className="flex items-center gap-1.5 text-slate-700">
                  <School className="w-3.5 h-3.5 text-amber-700" />
                  School Post-Hours Activation Rate
                </span>
                <span className="text-amber-700 font-mono font-semibold text-xs">
                  {schoolActivationRate}%
                </span>
              </div>
              <input
                type="range"
                id="slider-school-activation"
                min="0"
                max="50"
                step="1"
                value={schoolActivationRate}
                onChange={(e) => {
                  setActivePresetId('custom');
                  setSchoolActivationRate(Number(e.target.value));
                }}
                className="w-full accent-amber-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>0% (Current Standard)</span>
                <span>20% (Recommended)</span>
                <span>50% (Max Capacity)</span>
              </div>
              <p className="text-[10px] text-slate-500 pt-0.5">
                Unlocks secondary classrooms from 5:30 PM to 8:30 PM for adult literacy and youth mentoring without daytime academic impact.
              </p>
            </div>

            {/* Slider 2: Cross-Department Sharing */}
            <div className="p-3 rounded-md bg-stone-50 border border-stone-200 space-y-1.5">
              <div className="flex justify-between items-center text-slate-800 font-medium">
                <span className="flex items-center gap-1.5 text-slate-700">
                  <Laptop className="w-3.5 h-3.5 text-amber-700" />
                  Cross-Department Sharing Compliance
                </span>
                <span className="text-amber-700 font-mono font-semibold text-xs">
                  {sharingCompliance}%
                </span>
              </div>
              <input
                type="range"
                id="slider-sharing-compliance"
                min="0"
                max="100"
                step="5"
                value={sharingCompliance}
                onChange={(e) => {
                  setActivePresetId('custom');
                  setSharingCompliance(Number(e.target.value));
                }}
                className="w-full accent-amber-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>0% Siloed</span>
                <span>50% Mutual Access</span>
                <span>100% Interoperable</span>
              </div>
              <p className="text-[10px] text-slate-500 pt-0.5">
                Permits line departments (Skill Development, Panchayati Raj, IT) to share specialized computer labs and optical training centers.
              </p>
            </div>

            {/* Slider 3: Community Hall Skill Priority */}
            <div className="p-3 rounded-md bg-stone-50 border border-stone-200 space-y-1.5">
              <div className="flex justify-between items-center text-slate-800 font-medium">
                <span className="flex items-center gap-1.5 text-slate-700">
                  <GraduationCap className="w-3.5 h-3.5 text-amber-700" />
                  Community Hall Skill Priority Weight
                </span>
                <span className="text-amber-700 font-mono font-semibold text-xs">
                  {skillPriorityWeight}%
                </span>
              </div>
              <input
                type="range"
                id="slider-skill-priority"
                min="0"
                max="100"
                step="5"
                value={skillPriorityWeight}
                onChange={(e) => {
                  setActivePresetId('custom');
                  setSkillPriorityWeight(Number(e.target.value));
                }}
                className="w-full accent-amber-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>0% Ad-Hoc</span>
                <span>50% Balanced</span>
                <span>100% Dedicated Skilling</span>
              </div>
              <p className="text-[10px] text-slate-500 pt-0.5">
                Prioritizes vocational cohorts & women SHG handicraft incubators in Gram Panchayat halls when unoccupied.
              </p>
            </div>

            {/* Slider 4: Weekend Multi-Shift */}
            <div className="p-3 rounded-md bg-stone-50 border border-stone-200 space-y-1.5">
              <div className="flex justify-between items-center text-slate-800 font-medium">
                <span className="flex items-center gap-1.5 text-slate-700">
                  <Clock className="w-3.5 h-3.5 text-amber-700" />
                  Weekend Multi-Shift Factor
                </span>
                <span className="text-amber-700 font-mono font-semibold text-xs">
                  {weekendFactor}%
                </span>
              </div>
              <input
                type="range"
                id="slider-weekend-factor"
                min="0"
                max="80"
                step="5"
                value={weekendFactor}
                onChange={(e) => {
                  setActivePresetId('custom');
                  setWeekendFactor(Number(e.target.value));
                }}
                className="w-full accent-amber-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>0% Closed</span>
                <span>40% Moderate</span>
                <span>80% Dual Shifts</span>
              </div>
            </div>

            {/* Slider 5: Caretaker Honorarium Incentive */}
            <div className="p-3 rounded-md bg-stone-50 border border-stone-200 space-y-1.5">
              <div className="flex justify-between items-center text-slate-800 font-medium">
                <span className="flex items-center gap-1.5 text-slate-700">
                  <Coins className="w-3.5 h-3.5 text-amber-700" />
                  Facility Caretaker Honorarium Incentive
                </span>
                <span className="text-amber-700 font-mono font-semibold text-xs">
                  ₹{caretakerIncentive.toLocaleString('en-IN')}/mo
                </span>
              </div>
              <input
                type="range"
                id="slider-caretaker-incentive"
                min="2000"
                max="8000"
                step="500"
                value={caretakerIncentive}
                onChange={(e) => {
                  setActivePresetId('custom');
                  setCaretakerIncentive(Number(e.target.value));
                }}
                className="w-full accent-amber-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>₹2,000</span>
                <span>₹5,000 (Standard)</span>
                <span>₹8,000 (Full Overtime)</span>
              </div>
              <p className="text-[10px] text-slate-500 pt-0.5">
                Direct bank transfer (DBT) to school guards and lab technicians for facility locking and morning sanitization.
              </p>
            </div>
          </div>
        </div>

        {/* Right 6 Columns: Comparative Visualizer & Policy Synthesis */}
        <div className="lg:col-span-6 space-y-5">
          {/* Baseline vs. Simulated Comparative Gauges */}
          <div className="p-4 sm:p-5 rounded-lg bg-white border border-stone-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-700" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-800">
                  Baseline vs. Simulated Efficiency
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <DataClassificationBadge tier="SIMULATION" label="ESTIMATE" />
                <span className="text-xs font-mono text-emerald-700 font-semibold">
                  +{simulationResults.efficiencyGain}% Delta
                </span>
              </div>
            </div>

            {/* Visual Comparison Bars */}
            <div className="space-y-4 text-xs">
              {/* Asset Efficiency Comparison */}
              <div>
                <div className="flex justify-between text-slate-700 font-medium mb-1">
                  <span className="flex items-center gap-1.5">
                    Overall Public Asset Utilization Efficiency
                  </span>
                  <span className="font-mono text-slate-500">
                    Baseline {simulationResults.baselineEfficiency}% →{' '}
                    <strong className="text-emerald-700">{simulationResults.simulatedEfficiency}%</strong>
                  </span>
                </div>
                <div className="h-4 w-full bg-stone-100 rounded overflow-hidden flex border border-stone-300">
                  <div
                    style={{ width: `${simulationResults.baselineEfficiency}%` }}
                    className="bg-stone-300 h-full flex items-center justify-end pr-1 text-[9px] font-mono text-slate-700"
                  >
                    Baseline
                  </div>
                  <div
                    style={{ width: `${simulationResults.efficiencyGain}%` }}
                    className="bg-emerald-600 h-full flex items-center justify-center text-[9px] font-mono text-white font-semibold"
                  >
                    +Simulated
                  </div>
                </div>
              </div>

              {/* Mobilized Infrastructure Count */}
              <div>
                <div className="flex justify-between text-slate-700 font-medium mb-1">
                  <span>Active Multi-Shift Facilities</span>
                  <span className="font-mono text-slate-500">
                    {simulationResults.activeMobilizedAssets.toLocaleString('en-IN')} of{' '}
                    {simulationResults.assetCount.toLocaleString('en-IN')} assets
                  </span>
                </div>
                <div className="h-2 w-full bg-stone-100 rounded overflow-hidden border border-stone-300">
                  <div
                    style={{
                      width: `${Math.min(
                        100,
                        (simulationResults.activeMobilizedAssets / simulationResults.assetCount) * 100
                      )}%`,
                    }}
                    className="bg-amber-500 h-full rounded transition-all duration-300"
                  />
                </div>
              </div>

              {/* Economic Balance Cards */}
              <div className="p-3 rounded-md bg-stone-50 border border-stone-200 grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] text-slate-500">CapEx Avoided</span>
                    <DataClassificationBadge tier="SIMULATION" label="EST" />
                  </div>
                  <span className="text-sm font-semibold text-emerald-700 font-mono">
                    ₹{simulationResults.capexSavingsCrores} Crore
                  </span>
                  <span className="text-[9px] text-slate-500 block">Avoids building duplicate centers</span>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] text-slate-500">Monthly Opex (DBT)</span>
                    <DataClassificationBadge tier="SIMULATION" label="EST" />
                  </div>
                  <span className="text-sm font-semibold text-amber-700 font-mono">
                    ₹{simulationResults.opexMonthlyLakhs} Lakhs
                  </span>
                  <span className="text-[9px] text-slate-500 block">Caretakers & sanitization</span>
                </div>
              </div>

              {/* Idle Cost Exposure Transformation */}
              <div className="p-3 rounded-md bg-stone-50 border border-stone-200 grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] text-slate-500">Projected Idle Cost Saved</span>
                    <DataClassificationBadge tier="DERIVED" label="DERIVED" />
                  </div>
                  <span className="text-sm font-semibold text-slate-900 font-mono">
                    ₹{simulationResults.idleCostSavedLakhs} Lakhs
                  </span>
                  <span className="text-[9px] text-slate-500 block">Dormant maintenance salvaged</span>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] text-slate-500">Unlocked Civic Hours</span>
                    <DataClassificationBadge tier="SIMULATION" label="EST" />
                  </div>
                  <span className="text-sm font-semibold text-emerald-700 font-mono">
                    +{simulationResults.additionalHours.toLocaleString('en-IN')} hrs/yr
                  </span>
                  <span className="text-[9px] text-slate-500 block">Evening & weekend access</span>
                </div>
              </div>

              {/* Emergency Safeguard Notice */}
              {isEmergencyActive && (
                <div className="p-2.5 rounded-md bg-red-50 border border-red-200 flex items-center gap-2 text-xs text-red-800">
                  <Lock className="w-4 h-4 text-red-600 shrink-0" />
                  <span>
                    <strong className="text-red-900">Statutory Disaster Protocol Active:</strong> {simulationResults.emergencyProtectedCount} shelter-ready facilities are automatically protected from civilian multi-shift allocation.
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Real District-Level Impact Breakdown (in Live Grid Mode) */}
          {simulationResults.mode === 'live_registered_grid' && simulationResults.districtImpacts.length > 0 && (
            <div className="p-4 sm:p-5 rounded-lg bg-white border border-stone-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-emerald-700" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-800">
                    Live District Fleet Impact Projections
                  </h3>
                </div>
                <DataClassificationBadge tier="LIVE" label="GROUNDED" />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-50 text-slate-600 font-mono text-[10px] uppercase">
                      <th className="py-2 px-2.5">District</th>
                      <th className="py-2 px-2 text-center">Nodes</th>
                      <th className="py-2 px-2 text-center">Baseline</th>
                      <th className="py-2 px-2 text-center">Simulated</th>
                      <th className="py-2 px-2.5 text-right">Idle Saved</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {simulationResults.districtImpacts.map((d) => (
                      <tr key={d.districtName} className="hover:bg-stone-50 transition-colors">
                        <td className="py-2.5 px-2.5 font-medium text-slate-800">
                          <div className="flex items-center gap-1.5">
                            <span>{d.districtName}</span>
                            {d.gapScore >= 60 && (
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" title="High Unmet Demand Gap" />
                            )}
                          </div>
                          <span className="text-[10px] text-slate-500 block font-normal truncate max-w-[140px]">
                            {d.bottleneck}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-center font-mono text-slate-600">
                          {d.assetCount}
                        </td>
                        <td className="py-2.5 px-2 text-center font-mono text-slate-500">
                          {d.baselineUtil}%
                        </td>
                        <td className="py-2.5 px-2 text-center font-mono text-emerald-700 font-semibold">
                          {d.simUtil}% <span className="text-[9px] text-slate-500 font-normal">+{d.dGain}%</span>
                        </td>
                        <td className="py-2.5 px-2.5 text-right font-mono text-slate-800 font-medium">
                          ₹{d.dSavingsLakhs}L
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* WHAT-IF PHASE 3: POLICY SYNTHESIS & EXECUTIVE INTELLIGENCE */}
      <div
        id="section-executive-intelligence"
        className="p-5 sm:p-6 rounded-lg bg-white border border-stone-200 shadow-xs space-y-5"
      >
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-stone-200">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-md bg-amber-50 border border-amber-200 text-amber-700">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 tracking-wide">
                    Executive Intelligence & Policy Synthesis
                  </h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-stone-100 text-slate-700 border border-stone-200 uppercase">
                    POLICY SYNTHESIS ENGINE
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  Explainable policy briefs, grounded trade-off evaluation, and statutory verification.
                </p>
              </div>
            </div>
          </div>

          {/* Controls: Language Selector & Synthesis CTA */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Language Selector */}
            <div className="flex items-center bg-stone-100 rounded-md p-1 border border-stone-200 text-xs">
              <button
                id="btn-lang-en"
                type="button"
                onClick={() => setAiLanguage('EN')}
                className={`px-2.5 py-1 rounded font-medium transition-colors cursor-pointer ${
                  aiLanguage === 'EN'
                    ? 'bg-amber-600 text-white font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English
              </button>
              <button
                id="btn-lang-hi"
                type="button"
                onClick={() => setAiLanguage('HI')}
                className={`px-2.5 py-1 rounded font-medium transition-colors cursor-pointer ${
                  aiLanguage === 'HI'
                    ? 'bg-amber-600 text-white font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                हिंदी
              </button>
              <button
                id="btn-lang-hing"
                type="button"
                onClick={() => setAiLanguage('HING')}
                className={`px-2.5 py-1 rounded font-medium transition-colors cursor-pointer ${
                  aiLanguage === 'HING'
                    ? 'bg-amber-600 text-white font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Hinglish
              </button>
            </div>

            {/* Primary Synthesis Trigger */}
            <button
              id="btn-trigger-ai-synthesis"
              type="button"
              onClick={() => handleRunPolicySynthesis()}
              disabled={isSynthesizing}
              className="px-3.5 py-2 rounded-md bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
            >
              {isSynthesizing ? (
                <>
                  <RotateCcw className="w-4 h-4 animate-spin" />
                  <span>Synthesizing Policy Intelligence...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Synthesize Executive Brief</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Trust & Transparency Diagnostic Strip (Section 20) */}
        <div
          id="bar-ai-transparency"
          className="p-3 rounded-md bg-stone-50 border border-stone-200 text-[11px] text-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-2.5"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              <strong className="text-slate-900">Grounded Explainability:</strong> Decision intelligence synthesizes deterministic simulation results. It does not alter asset numbers or financial figures.
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0 text-[10px] font-mono text-slate-500">
            <span className="flex items-center gap-1">
              <Database className="w-3 h-3 text-slate-500" />
              Basis: {simulationResults.mode === 'live_registered_grid' ? 'Live Registry Data' : 'Macro Model'}
            </span>
            <span className="flex items-center gap-1">
              <Radio className="w-3 h-3 text-amber-700" />
              Engine: Closed-Loop v1
            </span>
          </div>
        </div>

        {/* Quick Inquiry Console & Custom Question Input */}
        <div className="p-4 rounded-lg bg-stone-50 border border-stone-200 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-indigo-700" />
              Executive Inquiries & Deep-Dive Questions
            </span>
            <span className="text-[10px] text-slate-500">Select or enter a policy query</span>
          </div>

          {/* Quick-Action Questions Pills (Section 13) */}
          <div className="flex flex-wrap gap-1.5">
            {[
              'Is this policy worth enforcing?',
              'Which policy lever matters most?',
              'Which district benefits the most?',
              'Where are the major trade-offs?',
              'What is the expected economic impact?',
              'Which districts still have infrastructure gaps?',
              'Is this safe during emergency mode?',
              'What should the administration implement first?',
              'Explain this policy in simple language.',
              'Summarize this simulation for a government officer.',
            ].map((q, idx) => (
              <button
                key={idx}
                id={`btn-quick-question-${idx}`}
                type="button"
                onClick={() => {
                  setUserQuestion(q);
                  handleRunPolicySynthesis(q);
                }}
                disabled={isSynthesizing}
                className="px-2.5 py-1 rounded-md bg-white hover:bg-stone-100 border border-stone-300 text-slate-700 hover:text-slate-900 text-[11px] transition-colors cursor-pointer text-left disabled:opacity-50 shadow-2xs"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Custom Question Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (userQuestion.trim() && !isSynthesizing) {
                handleRunPolicySynthesis();
              }
            }}
            className="flex items-center gap-2 pt-1"
          >
            <div className="relative flex-1">
              <MessageSquare className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="input-user-policy-question"
                type="text"
                value={userQuestion}
                onChange={(e) => setUserQuestion(e.target.value)}
                placeholder="Ask any policy question (e.g. How does this impact women SHGs? What are caretaker risks?)"
                className="w-full pl-9 pr-4 py-2 rounded-md bg-white border border-stone-300 text-slate-900 text-xs placeholder:text-slate-400 focus:outline-none focus:border-amber-600 shadow-2xs"
              />
            </div>
            <button
              id="btn-submit-question"
              type="submit"
              disabled={isSynthesizing || !userQuestion.trim()}
              className="px-3.5 py-2 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Ask Analyst</span>
            </button>
          </form>
        </div>

        {/* AI Error / Offline Fallback Notice (Section 15) */}
        {aiError && (
          <div
            id="banner-ai-error"
            className="p-3.5 rounded-lg bg-amber-50 border border-amber-300 text-xs text-amber-900 flex items-start gap-2.5 shadow-xs"
          >
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1 flex-1">
              <p className="font-semibold text-amber-900">Policy Synthesis Notice</p>
              <p className="text-[11px] text-amber-800">{aiError}</p>
            </div>
            <button
              type="button"
              onClick={() => handleRunPolicySynthesis()}
              className="px-2.5 py-1 rounded-md bg-amber-600 text-white font-semibold text-[10px] shrink-0 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Sub-Navigation Tabs */}
        <div className="flex items-center gap-1 border-b border-stone-200 pb-2 text-xs">
          <button
            id="tab-analyst-brief"
            type="button"
            onClick={() => setActiveAnalystTab('brief')}
            className={`px-3.5 py-1.5 rounded-md font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeAnalystTab === 'brief'
                ? 'bg-amber-50 text-amber-900 border border-amber-300'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Executive Brief</span>
          </button>
          <button
            id="tab-analyst-comparison"
            type="button"
            onClick={() => setActiveAnalystTab('comparison')}
            className={`px-3.5 py-1.5 rounded-md font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeAnalystTab === 'comparison'
                ? 'bg-amber-50 text-amber-900 border border-amber-300'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>Baseline vs Policy</span>
          </button>
          <button
            id="tab-analyst-levers"
            type="button"
            onClick={() => setActiveAnalystTab('levers')}
            className={`px-3.5 py-1.5 rounded-md font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeAnalystTab === 'levers'
                ? 'bg-amber-50 text-amber-900 border border-amber-300'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Lever Contribution</span>
          </button>
          {simulationResults.districtImpacts.length > 0 && (
            <button
              id="tab-analyst-districts"
              type="button"
              onClick={() => setActiveAnalystTab('districts')}
              className={`px-3.5 py-1.5 rounded-md font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeAnalystTab === 'districts'
                  ? 'bg-amber-50 text-amber-900 border border-amber-300'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>District Impact</span>
            </button>
          )}
        </div>

        {/* Tab 1: Executive Brief */}
        {activeAnalystTab === 'brief' && (
          <div className="space-y-4">
            {aiSynthesis ? (
              <div className="space-y-4 animate-in fade-in duration-300">
                {/* Header Card: Policy Objective + Recommended Action Badge */}
                <div className="p-4 rounded-lg bg-stone-50 border border-stone-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">
                      Policy Objective Under Review
                    </span>
                    <h4 className="text-sm font-bold text-slate-900">
                      {aiSynthesis.policyObjective}
                    </h4>
                    {lastInquiry && (
                      <p className="text-[11px] text-amber-800 italic">
                        Inquiry: "{lastInquiry}"
                      </p>
                    )}
                  </div>

                  {/* Recommendation Badge & Confidence Score */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 shrink-0">
                    <div
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-mono text-xs font-bold border ${
                        aiSynthesis.recommendedAction === 'ENFORCE'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : aiSynthesis.recommendedAction === 'PILOT'
                          ? 'bg-indigo-50 text-indigo-800 border-indigo-300'
                          : aiSynthesis.recommendedAction === 'REVISE'
                          ? 'bg-amber-50 text-amber-800 border-amber-300'
                          : 'bg-rose-50 text-rose-800 border-rose-300'
                      }`}
                    >
                      {aiSynthesis.recommendedAction === 'ENFORCE' && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      )}
                      {aiSynthesis.recommendedAction === 'PILOT' && (
                        <Play className="w-4 h-4 text-indigo-700" />
                      )}
                      {aiSynthesis.recommendedAction === 'REVISE' && (
                        <AlertTriangle className="w-4 h-4 text-amber-700" />
                      )}
                      {aiSynthesis.recommendedAction === 'DO_NOT_ENFORCE' && (
                        <AlertCircle className="w-4 h-4 text-rose-700" />
                      )}
                      <span>RECOMMENDATION: {aiSynthesis.recommendedAction.replace(/_/g, ' ')}</span>
                    </div>

                    <span className="px-2.5 py-1 rounded-md bg-white text-slate-700 font-mono text-xs border border-stone-300">
                      {aiSynthesis.confidence}% Confidence
                    </span>
                  </div>
                </div>

                {/* Executive Summary Paragraph */}
                <div className="p-4 rounded-lg bg-stone-50 border border-stone-200 space-y-2">
                  <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    Executive Briefing Narrative
                  </span>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {aiSynthesis.executiveSummary}
                  </p>
                </div>

                {/* Empirical Key Findings with Evidence Classification Badges (Section 6) */}
                <div className="p-4 rounded-lg bg-stone-50 border border-stone-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      <BarChart3 className="w-3.5 h-3.5 text-slate-700" />
                      Empirical Key Findings & Evidence Grounding
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                      Strict Deterministic Attribution
                    </span>
                  </div>

                  <div className="space-y-2">
                    {aiSynthesis.keyFindings.map((kf, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-md bg-white border border-stone-200 flex flex-col sm:flex-row sm:items-start justify-between gap-2 text-xs shadow-2xs"
                      >
                        <div className="space-y-0.5 flex-1">
                          <p className="text-slate-800 font-medium">{kf.finding}</p>
                          <p className="text-[11px] text-slate-500">{kf.evidence}</p>
                        </div>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-mono font-bold tracking-wider border uppercase shrink-0 ${
                            kf.classification === 'LIVE_DATA'
                              ? 'bg-blue-50 text-blue-800 border-blue-200'
                              : kf.classification === 'DERIVED_METRIC'
                              ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                              : kf.classification === 'SIMULATION_ESTIMATE'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-purple-50 text-purple-800 border-purple-200'
                          }`}
                        >
                          {kf.classification.replace(/_/g, ' ')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3-Column Analysis: Benefits, Trade-offs, Risks */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Projected Benefits */}
                  <div className="p-3.5 rounded-lg bg-emerald-50/70 border border-emerald-300 space-y-2">
                    <span className="text-[11px] font-bold text-emerald-900 flex items-center gap-1.5 uppercase tracking-wider">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                      Projected Benefits
                    </span>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {aiSynthesis.benefits.map((b, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-emerald-700 font-bold">•</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Operational Trade-offs */}
                  <div className="p-3.5 rounded-lg bg-amber-50/70 border border-amber-300 space-y-2">
                    <span className="text-[11px] font-bold text-amber-900 flex items-center gap-1.5 uppercase tracking-wider">
                      <Scale className="w-3.5 h-3.5 text-amber-700" />
                      Operational Trade-Offs
                    </span>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {aiSynthesis.tradeoffs.map((t, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-amber-700 font-bold">•</span>
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Critical Risks & Mitigation */}
                  <div className="p-3.5 rounded-lg bg-rose-50/70 border border-rose-300 space-y-2">
                    <span className="text-[11px] font-bold text-rose-900 flex items-center gap-1.5 uppercase tracking-wider">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-700" />
                      Critical Risks & Safeguards
                    </span>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {aiSynthesis.risks.map((r, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-rose-700 font-bold">•</span>
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Implementation Roadmap & Governance Notes */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Step-by-Step Implementation */}
                  <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200 space-y-2">
                    <span className="text-[11px] font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
                      <ListOrdered className="w-3.5 h-3.5 text-amber-700" />
                      Sequential Implementation Roadmap
                    </span>
                    <ol className="space-y-1.5 text-xs text-slate-700 list-decimal list-inside">
                      {aiSynthesis.implementationSteps.map((step, idx) => (
                        <li key={idx} className="text-slate-700">
                          <span className="text-slate-800">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Governance Notes */}
                  <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200 space-y-2">
                    <span className="text-[11px] font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                      Governance & Statutory Compliance Notes
                    </span>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {aiSynthesis.governanceNotes.map((g, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-slate-700 font-bold">§</span>
                          <span>{g}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              /* Pre-Synthesis Invitation State */
              <div className="p-8 rounded-lg bg-stone-50 border border-dashed border-stone-300 text-center space-y-3">
                <div className="w-12 h-12 rounded-xl bg-amber-100 border border-amber-300 text-amber-700 flex items-center justify-center mx-auto">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div className="max-w-md mx-auto space-y-1">
                  <h4 className="text-sm font-bold text-slate-900">
                    Executive Brief Ready for Synthesis
                  </h4>
                  <p className="text-xs text-slate-600">
                    Run Gemini 3.8 Flash to synthesize grounded executive intelligence, analyze lever trade-offs, and produce evidence-backed recommendations for this policy configuration.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRunPolicySynthesis()}
                  disabled={isSynthesizing}
                  className="px-4 py-2 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer shadow-xs"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Grounded Executive Brief</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Baseline vs Policy Comparison Mode */}
        {activeAnalystTab === 'comparison' && (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-stone-50 border border-stone-200 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Systemic Policy Comparison Matrix
                  </h4>
                  <p className="text-xs text-slate-600">
                    Side-by-side assessment of current status quo versus simulated intervention.
                  </p>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white border border-stone-300 text-slate-700">
                  {simulationResults.scopeName}
                </span>
              </div>

              {/* Side-by-Side Comparison Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 bg-white text-[11px] text-slate-600 uppercase tracking-wider font-mono">
                      <th className="py-2.5 px-3">Metric Dimension</th>
                      <th className="py-2.5 px-3">Current Baseline</th>
                      <th className="py-2.5 px-3">Simulated Policy</th>
                      <th className="py-2.5 px-3">Projected Delta</th>
                      <th className="py-2.5 px-3 text-right">Data Evidence</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 font-mono text-xs">
                    <tr className="hover:bg-white transition-colors">
                      <td className="py-3 px-3 font-sans font-medium text-slate-800">
                        Fleet Utilization Rate
                      </td>
                      <td className="py-3 px-3 text-slate-500">{simulationResults.baselineEfficiency}%</td>
                      <td className="py-3 px-3 text-emerald-700 font-bold">
                        {simulationResults.simulatedEfficiency}%
                      </td>
                      <td className="py-3 px-3 text-emerald-700">
                        +{simulationResults.efficiencyGain}% gain
                      </td>
                      <td className="py-3 px-3 text-right font-sans">
                        <span className="px-2 py-0.5 rounded text-[9px] bg-indigo-50 text-indigo-800 border border-indigo-200">
                          {simulationResults.mode === 'live_registered_grid' ? 'DERIVED' : 'MACRO'}
                        </span>
                      </td>
                    </tr>
                    <tr className="hover:bg-white transition-colors">
                      <td className="py-3 px-3 font-sans font-medium text-slate-800">
                        Active Mobilized Assets
                      </td>
                      <td className="py-3 px-3 text-slate-500">
                        {simulationResults.activeAllocationsCount} active
                      </td>
                      <td className="py-3 px-3 text-cyan-800 font-bold">
                        {simulationResults.activeMobilizedAssets} facilities
                      </td>
                      <td className="py-3 px-3 text-cyan-800">
                        +{simulationResults.activeMobilizedAssets - simulationResults.activeAllocationsCount} newly mobilized
                      </td>
                      <td className="py-3 px-3 text-right font-sans">
                        <span className="px-2 py-0.5 rounded text-[9px] bg-blue-50 text-blue-800 border border-blue-200">
                          LIVE / EST
                        </span>
                      </td>
                    </tr>
                    <tr className="hover:bg-white transition-colors">
                      <td className="py-3 px-3 font-sans font-medium text-slate-800">
                        Annual Capacity Hours Unlocked
                      </td>
                      <td className="py-3 px-3 text-slate-500">Baseline hours</td>
                      <td className="py-3 px-3 text-slate-900 font-bold">
                        +{simulationResults.additionalHours.toLocaleString('en-IN')} hrs
                      </td>
                      <td className="py-3 px-3 text-emerald-700">
                        Multi-shift operational
                      </td>
                      <td className="py-3 px-3 text-right font-sans">
                        <span className="px-2 py-0.5 rounded text-[9px] bg-amber-50 text-amber-800 border border-amber-200">
                          ESTIMATE
                        </span>
                      </td>
                    </tr>
                    <tr className="hover:bg-white transition-colors">
                      <td className="py-3 px-3 font-sans font-medium text-slate-800">
                        Monthly Citizens / Beneficiaries
                      </td>
                      <td className="py-3 px-3 text-slate-500">Existing programs</td>
                      <td className="py-3 px-3 text-amber-700 font-bold">
                        +{simulationResults.additionalBeneficiaries.toLocaleString('en-IN')}/mo
                      </td>
                      <td className="py-3 px-3 text-amber-700">Expanded civic access</td>
                      <td className="py-3 px-3 text-right font-sans">
                        <span className="px-2 py-0.5 rounded text-[9px] bg-amber-50 text-amber-800 border border-amber-200">
                          ESTIMATE
                        </span>
                      </td>
                    </tr>
                    <tr className="hover:bg-white transition-colors">
                      <td className="py-3 px-3 font-sans font-medium text-slate-800">
                        CapEx Avoidance (Capital Saved)
                      </td>
                      <td className="py-3 px-3 text-slate-500">₹0 (Traditional build)</td>
                      <td className="py-3 px-3 text-emerald-700 font-bold">
                        ₹{simulationResults.capexSavingsCrores} Crore
                      </td>
                      <td className="py-3 px-3 text-emerald-700">Direct exchequer saving</td>
                      <td className="py-3 px-3 text-right font-sans">
                        <span className="px-2 py-0.5 rounded text-[9px] bg-amber-50 text-amber-800 border border-amber-200">
                          ESTIMATE
                        </span>
                      </td>
                    </tr>
                    <tr className="hover:bg-white transition-colors">
                      <td className="py-3 px-3 font-sans font-medium text-slate-800">
                        Dormant Idle Maintenance Salvaged
                      </td>
                      <td className="py-3 px-3 text-rose-700 font-bold">
                        ₹{simulationResults.totalIdleExposureLakhs} Lakhs idle
                      </td>
                      <td className="py-3 px-3 text-indigo-800 font-bold">
                        ₹{simulationResults.idleCostSavedLakhs} Lakhs saved
                      </td>
                      <td className="py-3 px-3 text-indigo-800">
                        ₹{simulationResults.remainingIdleCostLakhs} Lakhs remaining
                      </td>
                      <td className="py-3 px-3 text-right font-sans">
                        <span className="px-2 py-0.5 rounded text-[9px] bg-indigo-50 text-indigo-800 border border-indigo-200">
                          DERIVED
                        </span>
                      </td>
                    </tr>
                    <tr className="hover:bg-white transition-colors">
                      <td className="py-3 px-3 font-sans font-medium text-slate-800">
                        Monthly Caretaker DBT (OpEx)
                      </td>
                      <td className="py-3 px-3 text-slate-500">₹0 baseline DBT</td>
                      <td className="py-3 px-3 text-amber-700 font-bold">
                        ₹{simulationResults.opexMonthlyLakhs} Lakhs/mo
                      </td>
                      <td className="py-3 px-3 text-slate-700">
                        ₹{caretakerIncentive.toLocaleString('en-IN')}/mo/caretaker
                      </td>
                      <td className="py-3 px-3 text-right font-sans">
                        <span className="px-2 py-0.5 rounded text-[9px] bg-amber-50 text-amber-800 border border-amber-200">
                          ESTIMATE
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Lever Contribution Breakdown (Section 8) */}
        {activeAnalystTab === 'levers' && (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-stone-50 border border-stone-200 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Deterministic Lever Contribution Analysis
                  </h4>
                  <p className="text-xs text-slate-600">
                    Mathematical attribution of simulated gain across the five policy levers.
                  </p>
                </div>
                <span className="text-xs font-mono text-emerald-700 font-bold">
                  Total Gain: +{simulationResults.efficiencyGain}%
                </span>
              </div>

              {/* Lever Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {simulationResults.leverContributions.map((lc, idx) => {
                  const isTopLever =
                    lc.shareOfGain > 0 &&
                    simulationResults.leverContributions.every(
                      (other) => lc.shareOfGain >= other.shareOfGain
                    );

                  return (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-lg border transition-colors shadow-2xs ${
                        isTopLever
                          ? 'bg-amber-50/60 border-amber-400'
                          : 'bg-white border-stone-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-900">{lc.leverName}</span>
                          {isTopLever && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-600 text-white text-[9px] font-bold font-mono">
                              PRIMARY DRIVER
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-mono font-bold text-amber-700">
                          {lc.shareOfGain}% of gain
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-600 mb-2">{lc.description}</p>

                      <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                        <span className="text-slate-500">Attributed Lift:</span>
                        <span className="text-emerald-700 font-bold">+{lc.liftPercentage}%</span>
                      </div>

                      <div className="h-2 w-full bg-stone-100 rounded-full overflow-hidden border border-stone-200">
                        <div
                          style={{ width: `${Math.min(100, lc.shareOfGain)}%` }}
                          className={`h-full rounded-full transition-all duration-500 ${
                            isTopLever ? 'bg-amber-500' : 'bg-indigo-600'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-3 rounded-md bg-white border border-stone-200 text-[11px] text-slate-600 flex items-center gap-2">
                <Info className="w-4 h-4 text-slate-500 shrink-0" />
                <span>
                  <strong>Attribution Rule:</strong> Lever shares are deterministically derived from live school hours, inter-agency sharing registries, and community hall schedules. No hallucinated coefficients.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: District Intelligence (Live Grid Mode) */}
        {activeAnalystTab === 'districts' && simulationResults.districtImpacts.length > 0 && (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-stone-50 border border-stone-200 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Grounded District Impact & Demand Intelligence
                  </h4>
                  <p className="text-xs text-slate-600">
                    District-level breakdown cross-referenced with Demand Intelligence Engine gap scores.
                  </p>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white border border-stone-300 text-emerald-800">
                  {simulationResults.districtImpacts.length} Active Districts
                </span>
              </div>

              {/* District Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {simulationResults.districtImpacts.map((d, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-lg bg-white border border-stone-200 space-y-2 shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                        {d.districtName}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        {d.assetCount} assets
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-1 border-t border-stone-200">
                      <div>
                        <span className="text-slate-500 block text-[10px]">Simulated Util:</span>
                        <span className="text-emerald-700 font-bold">{d.simUtil}% (+{d.dGain}%)</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">Annual Savings:</span>
                        <span className="text-indigo-700 font-bold">₹{d.dSavingsLakhs}L</span>
                      </div>
                    </div>

                    <div className="pt-1 text-[10px] text-slate-500 flex items-center justify-between">
                      <span>Demand Gap: {d.gapScore}/100</span>
                      <span className="text-amber-700 truncate max-w-[120px] font-medium">{d.bottleneck}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Strategic Policy Executive Briefing & Guardrail Staging */}
      <div className="p-5 rounded-lg bg-white border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-stone-200">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-amber-700" />
            <div>
              <h3 className="text-sm font-semibold text-slate-900 tracking-wide">
                Closed-Loop Policy Guardrail Staging
              </h3>
              <p className="text-[11px] text-slate-600">
                Stage this simulated vector as a persistent operational directive in SAMPADA state.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              id="btn-stage-policy-guardrail"
              type="button"
              onClick={handleOpenApplyModal}
              className="px-3.5 py-2 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Apply As Active Policy Guardrail</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* Column 1: Core Policy Rationale */}
          <div className="p-3.5 rounded-md bg-stone-50 border border-stone-200 space-y-2">
            <div className="flex items-center gap-2 text-amber-800 font-semibold text-[11px]">
              <ShieldCheck className="w-4 h-4 text-amber-700" />
              <span>1. Zero-Capital Public Expansion</span>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Activating existing civic facilities through SAMPADA avoids ₹{simulationResults.capexSavingsCrores} Crore in new construction, directly saving exchequer debt while meeting NITI Aayog digital targets.
            </p>
          </div>

          {/* Column 2: Key Operational Safeguards */}
          <div className="p-3.5 rounded-md bg-stone-50 border border-stone-200 space-y-2">
            <div className="flex items-center gap-2 text-slate-800 font-semibold text-[11px]">
              <Users className="w-4 h-4 text-amber-700" />
              <span>2. Caretaker Incentivization</span>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Participating school and lab caretakers receive a direct monthly DBT of ₹{caretakerIncentive.toLocaleString('en-IN')}, eliminating institutional friction and guaranteeing clean custody handover.
            </p>
          </div>

          {/* Column 3: Statutory Priority Recall */}
          <div className="p-3.5 rounded-md bg-stone-50 border border-stone-200 space-y-2">
            <div className="flex items-center gap-2 text-red-800 font-semibold text-[11px]">
              <AlertCircle className="w-4 h-4 text-red-600" />
              <span>3. Statutory Emergency Inviolability</span>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Primary education and statutory disaster buffers remain inviolable. The autonomous reallocation engine guarantees instant zero-conflict relocation if emergency orders are issued.
            </p>
          </div>
        </div>
      </div>

      {/* Modal: Confirm Policy Guardrail Application */}
      {showApplyModal && (
        <div
          id="modal-apply-guardrail"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in"
        >
          <div className="w-full max-w-lg p-5 rounded-lg bg-white border border-stone-300 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-amber-700" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Enforce Strategic Policy Guardrail
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowApplyModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-md transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-medium mb-1">
                  Policy Guardrail Name
                </label>
                <input
                  type="text"
                  value={policyGuardrailName}
                  onChange={(e) => setPolicyGuardrailName(e.target.value)}
                  placeholder="e.g., Evening School & Inter-Agency ICT Sharing Directive"
                  className="w-full px-3 py-1.5 rounded-md bg-stone-50 border border-stone-300 text-slate-900 font-medium focus:outline-none focus:border-amber-600 focus:bg-white"
                />
              </div>

              {/* Guardrail Levers Breakdown */}
              <div className="p-3 rounded-md bg-stone-50 border border-stone-200 space-y-2">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">
                  Simulated Levers to Enforce:
                </span>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-slate-500">School Post-Hours:</span>
                    <strong className="text-amber-800 font-mono">{schoolActivationRate}%</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Sharing Compliance:</span>
                    <strong className="text-slate-800 font-mono">{sharingCompliance}%</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Skill Priority:</span>
                    <strong className="text-emerald-700 font-mono">{skillPriorityWeight}%</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Weekend Multi-Shift:</span>
                    <strong className="text-amber-800 font-mono">{weekendFactor}%</strong>
                  </div>
                  <div className="col-span-2 flex justify-between pt-1 border-t border-stone-200">
                    <span className="text-slate-500">Caretaker DBT Incentive:</span>
                    <strong className="text-slate-800 font-mono">₹{caretakerIncentive.toLocaleString('en-IN')}/mo</strong>
                  </div>
                </div>
              </div>

              {/* Non-destructive confirmation notice */}
              <div className="p-3 rounded-md bg-stone-50 border border-stone-200 space-y-1 text-slate-700">
                <div className="flex items-center gap-1.5 text-slate-900 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>Non-Destructive Closed-Loop Rule</span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600">
                  Moving sliders and enforcing this policy will <strong className="text-slate-900">not mutate existing booking records or assets</strong>.
                  Instead, future algorithmic evaluations in the <strong className="text-slate-900">Resource Matching Engine</strong> will automatically reward assets aligning with these directives.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-200">
              <button
                type="button"
                onClick={() => setShowApplyModal(false)}
                className="px-3.5 py-1.5 rounded-md bg-stone-100 hover:bg-stone-200 text-slate-700 text-xs font-medium transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="btn-confirm-enforce-guardrail"
                type="button"
                onClick={handleConfirmApplyGuardrail}
                className="px-4 py-1.5 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm & Enforce Guardrail</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

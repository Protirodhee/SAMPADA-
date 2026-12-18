import {
  PublicAsset,
  AllocationRecord,
  ReallocationHistoryItem,
  ActivityNotification,
} from '../types';
import {
  calculateDistrictDemandIntelligence,
  DistrictDemandModel,
} from './demandIntelligenceEngine';

export type UtilizationHealth =
  | 'Severely Underutilized'
  | 'Underutilized'
  | 'Balanced'
  | 'High Demand'
  | 'Saturated';

export type ActivationOpportunityCategory =
  | 'Low Opportunity'
  | 'Moderate Opportunity'
  | 'High Opportunity'
  | 'Priority Activation Candidate';

export type FacilityAlignmentCategory =
  | 'High Alignment'
  | 'Moderate Alignment'
  | 'Misaligned';

export type PredictivePressureCategory =
  | 'Low Future Pressure'
  | 'Moderate Future Pressure'
  | 'High Future Pressure';

export interface AssetRiskFlag {
  type:
    | 'HIGH_IDLE_COST'
    | 'CAPACITY_SATURATION'
    | 'REPEATED_REALLOCATION'
    | 'EMERGENCY_RISK'
    | 'FACILITY_MISALIGNMENT';
  label: string;
  severity: 'critical' | 'warning' | 'info';
  description: string;
}

export interface AssetActionRecommendation {
  primaryAction: string;
  rationale: string;
  actionType: 'activate' | 'protect_emergency' | 'balance_load' | 'upgrade_infra' | 'maintain';
  revitalizationSteps: string[];
  projectedUtilizationGainPercent: number;
}

export interface AssetIntelligenceModel {
  assetId: string;
  asset: PublicAsset;
  district: string;

  // STEP 2: Current Utilization Health
  utilizationHealth: UtilizationHealth;
  utilizationHealthColor: {
    bg: string;
    text: string;
    border: string;
    badge: string;
  };
  activeAllocationsCount: number;
  activeAllocations: AllocationRecord[];

  // STEP 3: Idle Cost Exposure
  annualMaintenanceCost: number;
  idlePercentage: number;
  estimatedIdleCostExposure: number;
  exposureFormatted: string;

  // STEP 4: Activation Opportunity Score (0 - 100)
  activationOpportunityScore: number;
  activationOpportunityCategory: ActivationOpportunityCategory;
  activationBreakdown: {
    idleFactor: number;
    capacityFactor: number;
    facilityFactor: number;
    districtGapFactor: number;
    demandFactor: number;
    emergencyBonus: number;
    utilizationDiscount: number;
  };

  // STEP 5: Facility Demand Alignment
  facilityAlignment: FacilityAlignmentCategory;
  facilityAlignmentDetails: string;
  demandedFacilitiesInDistrict: string[];
  matchedFacilities: string[];
  missingFacilities: string[];

  // STEP 6: Prototype Predictive Pressure Estimate
  futurePressureScore: number; // 0 - 100
  futurePressureCategory: PredictivePressureCategory;
  predictiveFactors: string[];

  // STEP 7: Asset Risk Flags
  riskFlags: AssetRiskFlag[];

  // STEP 8: Prioritized Action Recommendations
  recommendedAction: AssetActionRecommendation;

  // Contextual District Metrics
  districtGapScore: number;
  districtDemandCategory: string;
  districtModel?: DistrictDemandModel;
  reallocationInvolvementCount: number;
}

export interface SystemAssetIntelligenceSummary {
  models: AssetIntelligenceModel[];
  modelsByAssetId: Record<string, AssetIntelligenceModel>;

  // System-wide Aggregates
  totalAssetsTracked: number;
  dormantAssetsCount: number; // Severely Underutilized + Underutilized
  severelyUnderutilizedCount: number;
  underutilizedCount: number;
  balancedCount: number;
  highDemandCount: number;
  saturatedCount: number;

  totalAnnualMaintenanceBudget: number;
  totalEstimatedIdleCostExposure: number;
  overallIdleExposurePercentage: number;

  priorityActivationCandidatesCount: number;
  highOpportunityCount: number;

  saturatedRiskCount: number;
  highCostExposureRiskCount: number;
  emergencyRiskCount: number;
  misalignedCount: number;
}

export interface AssetIntelligenceContext {
  assets: PublicAsset[];
  allocations: AllocationRecord[];
  reallocationHistory: ReallocationHistoryItem[];
  activityFeed: ActivityNotification[];
  isEmergencyActive: boolean;
  districtModels?: DistrictDemandModel[];
}

/**
 * Derives the active allocations for a specific asset
 */
function getActiveAllocationsForAsset(
  assetId: string,
  allocations: AllocationRecord[]
): AllocationRecord[] {
  return allocations.filter(
    (a) => a.resourceId === assetId && a.allocationStatus === 'Active'
  );
}

/**
 * Counts how many times an asset appears in reallocation / conflict history
 */
function getReallocationCountForAsset(
  assetId: string,
  history: ReallocationHistoryItem[]
): number {
  return history.filter(
    (h) => h.originalResourceId === assetId || h.replacementResourceId === assetId
  ).length;
}

/**
 * STEP 2: Calculate Deterministic Utilization Health
 */
export function calculateUtilizationHealth(
  asset: PublicAsset,
  activeAllocationsCount: number,
  isEmergencyActive: boolean
): {
  health: UtilizationHealth;
  color: { bg: string; text: string; border: string; badge: string };
} {
  // If Emergency Mode is active and asset is designated Emergency Reserved
  if (isEmergencyActive && asset.status === 'Emergency Reserved') {
    return {
      health: activeAllocationsCount > 0 ? 'Saturated' : 'High Demand',
      color: {
        bg: 'bg-rose-950/40',
        text: 'text-rose-400',
        border: 'border-rose-500/50',
        badge: 'bg-rose-500 text-white',
      },
    };
  }

  // Saturated Condition:
  // - Explicit High Demand status with 70%+ utilization
  // - Utilization >= 80%
  // - 2+ active concurrent allocations and >= 65% utilization
  if (
    asset.status === 'High Demand' ||
    asset.utilizationScore >= 80 ||
    (activeAllocationsCount >= 2 && asset.utilizationScore >= 65)
  ) {
    return {
      health: 'Saturated',
      color: {
        bg: 'bg-red-950/40',
        text: 'text-red-400',
        border: 'border-red-500/60',
        badge: 'bg-red-600 text-white',
      },
    };
  }

  // High Demand Condition:
  // - Status Active or Reserved with utilization >= 55%
  // - Utilization >= 60%
  // - At least 1 active allocation with utilization >= 45%
  if (
    asset.status === 'Active' ||
    asset.status === 'Reserved' ||
    asset.utilizationScore >= 60 ||
    (activeAllocationsCount >= 1 && asset.utilizationScore >= 45)
  ) {
    return {
      health: 'High Demand',
      color: {
        bg: 'bg-amber-950/30',
        text: 'text-amber-400',
        border: 'border-amber-500/50',
        badge: 'bg-amber-500 text-slate-950 font-bold',
      },
    };
  }

  // Balanced Condition:
  // - Utilization between 35% and 59% with healthy activity
  if (asset.utilizationScore >= 35 || activeAllocationsCount >= 1) {
    return {
      health: 'Balanced',
      color: {
        bg: 'bg-emerald-950/30',
        text: 'text-emerald-400',
        border: 'border-emerald-500/50',
        badge: 'bg-emerald-500 text-slate-950 font-bold',
      },
    };
  }

  // Underutilized Condition:
  // - Utilization between 15% and 34%, or idleScore < 75%
  if (
    asset.utilizationScore >= 15 ||
    (asset.idleScore < 75 && asset.status !== 'Idle')
  ) {
    return {
      health: 'Underutilized',
      color: {
        bg: 'bg-amber-950/20',
        text: 'text-amber-300',
        border: 'border-amber-600/40',
        badge: 'bg-amber-600 text-white',
      },
    };
  }

  // Severely Underutilized:
  // - Idle score >= 75%, utilization < 15%, 0 active allocations
  return {
    health: 'Severely Underutilized',
    color: {
      bg: 'bg-rose-950/40',
      text: 'text-rose-400',
      border: 'border-rose-600/60',
      badge: 'bg-rose-600 text-white',
    },
  };
}

/**
 * STEP 3: Calculate Idle Cost Exposure
 * Formula: Annual Maintenance Cost * Effective Idle Percentage
 */
export function calculateIdleCostExposure(
  asset: PublicAsset
): {
  idlePercentage: number;
  estimatedIdleCostExposure: number;
  exposureFormatted: string;
} {
  let effectiveIdlePercentage: number;

  if (asset.status === 'Idle') {
    // True idle status
    effectiveIdlePercentage = Math.max(asset.idleScore, 100 - asset.utilizationScore);
  } else if (asset.status === 'Reserved' || asset.status === 'Active') {
    // Booked or active
    effectiveIdlePercentage = Math.min(asset.idleScore, Math.max(5, 100 - asset.utilizationScore));
  } else {
    // High Demand / Emergency Reserved
    effectiveIdlePercentage = Math.max(0, 100 - asset.utilizationScore);
  }

  // Bound to 0 - 100
  const idlePercentage = Math.min(100, Math.max(0, Math.round(effectiveIdlePercentage)));
  const estimatedIdleCostExposure = Math.round(
    asset.annualMaintenanceCost * (idlePercentage / 100)
  );

  let exposureFormatted: string;
  if (estimatedIdleCostExposure >= 100000) {
    exposureFormatted = `₹${(estimatedIdleCostExposure / 100000).toFixed(2)} Lakhs`;
  } else {
    exposureFormatted = `₹${estimatedIdleCostExposure.toLocaleString()}`;
  }

  return {
    idlePercentage,
    estimatedIdleCostExposure,
    exposureFormatted,
  };
}

/**
 * STEP 4: Calculate 0-100 Activation Opportunity Score
 */
export function calculateActivationOpportunity(
  asset: PublicAsset,
  districtGapScore: number,
  districtRequestedCapacity: number,
  districtAvailableCapacity: number,
  isEmergencyActive: boolean
): {
  score: number;
  category: ActivationOpportunityCategory;
  breakdown: {
    idleFactor: number;
    capacityFactor: number;
    facilityFactor: number;
    districtGapFactor: number;
    demandFactor: number;
    emergencyBonus: number;
    utilizationDiscount: number;
  };
} {
  // 1. Idle Headroom Factor (Weight: 30 pts)
  // Higher idleScore means unbooked headroom available for public activation
  const idleFactor = Math.min(30, Math.round((asset.idleScore / 100) * 30));

  // 2. Capacity Scale Factor (Weight: 15 pts)
  // Larger capacity can absorb higher civic cohort sizes (e.g. 50 - 300 seats)
  const capacityFactor = Math.min(15, Math.round((Math.min(300, asset.capacity) / 300) * 15));

  // 3. Facility Richness Factor (Weight: 15 pts)
  let facilityCount = 0;
  if (asset.facilities.computers > 0) facilityCount += 1.5;
  if (asset.facilities.internet) facilityCount += 1;
  if (asset.facilities.powerBackup) facilityCount += 1;
  if (asset.facilities.projector) facilityCount += 0.8;
  if (asset.facilities.airConditioned) facilityCount += 0.7;
  if (asset.facilities.wheelchairAccessible) facilityCount += 1;
  if (asset.facilities.drinkingWater) facilityCount += 0.5;
  const facilityFactor = Math.min(15, Math.round((facilityCount / 6.5) * 15));

  // 4. District Infrastructure Gap Influence (Weight: 25 pts)
  // High gap district drastically increases value of activating this node
  const districtGapFactor = Math.min(25, Math.round((districtGapScore / 100) * 25));

  // 5. Local Demand Pressure (Weight: 15 pts)
  // Ratio of requested capacity to available suitable capacity
  const localStrainRatio =
    districtAvailableCapacity > 0
      ? districtRequestedCapacity / districtAvailableCapacity
      : districtRequestedCapacity > 0
      ? 1
      : 0;
  const demandFactor = Math.min(15, Math.round(Math.min(2, localStrainRatio) * 7.5));

  // 6. Emergency Bonus (+10 pts if emergency is active and asset is shelter ready)
  const emergencyBonus =
    isEmergencyActive && asset.emergencySuitability.isShelterReady ? 10 : 0;

  // 7. Current Utilization Headroom Discount:
  // If an asset is already heavily utilized or reserved, its remaining activation opportunity is naturally lower
  const utilizationDiscount =
    asset.status === 'Idle'
      ? 1.0
      : Math.max(0.15, (100 - asset.utilizationScore * 0.85) / 100);

  const rawScore =
    (idleFactor +
      capacityFactor +
      facilityFactor +
      districtGapFactor +
      demandFactor +
      emergencyBonus) *
    utilizationDiscount;

  const score = Math.min(100, Math.max(0, Math.round(rawScore)));

  let category: ActivationOpportunityCategory = 'Low Opportunity';
  if (score >= 76) {
    category = 'Priority Activation Candidate';
  } else if (score >= 51) {
    category = 'High Opportunity';
  } else if (score >= 26) {
    category = 'Moderate Opportunity';
  }

  return {
    score,
    category,
    breakdown: {
      idleFactor,
      capacityFactor,
      facilityFactor,
      districtGapFactor,
      demandFactor,
      emergencyBonus,
      utilizationDiscount,
    },
  };
}

/**
 * STEP 5: Compare Asset Facilities Against Current District Demand Patterns
 */
export function calculateFacilityDemandAlignment(
  asset: PublicAsset,
  districtAllocations: AllocationRecord[],
  districtDemandModel?: DistrictDemandModel
): {
  alignment: FacilityAlignmentCategory;
  details: string;
  demandedFacilitiesInDistrict: string[];
  matchedFacilities: string[];
  missingFacilities: string[];
} {
  // Aggregate demanded facilities from all allocations in this district
  const demandedSet = new Set<string>();
  let needsComputers = false;
  let needsPowerBackup = false;
  let needsAccessibility = false;
  let needsAudio = false;
  let needsProjector = false;
  let needsInternet = false;

  for (const alloc of districtAllocations) {
    if (alloc.requiredFacilities.computers) {
      demandedSet.add('Computer Workstations');
      needsComputers = true;
    }
    if (alloc.requiredFacilities.powerBackup) {
      demandedSet.add('Dedicated Power Backup');
      needsPowerBackup = true;
    }
    if (alloc.accessibilityRequirements || alloc.requiredFacilities.wheelchairAccessible) {
      demandedSet.add('Wheelchair Accessibility');
      needsAccessibility = true;
    }
    if (alloc.requiredFacilities.audioSystem) {
      demandedSet.add('Audio System');
      needsAudio = true;
    }
    if (alloc.requiredFacilities.projector) {
      demandedSet.add('Digital Projector / AV');
      needsProjector = true;
    }
    if (alloc.requiredFacilities.internet) {
      demandedSet.add('High-Speed Internet');
      needsInternet = true;
    }
  }

  // If no allocations are active in district, default to general district sector demands
  if (demandedSet.size === 0) {
    demandedSet.add('Multi-purpose Public Seating');
    demandedSet.add('Power Backup');
    needsPowerBackup = true;
  }

  const demandedList = Array.from(demandedSet);
  const matchedList: string[] = [];
  const missingList: string[] = [];

  if (needsComputers) {
    if (asset.facilities.computers >= 15) {
      matchedList.push(`IT Workstations (${asset.facilities.computers} units)`);
    } else {
      missingList.push('IT / Computer Workstations');
    }
  }

  if (needsPowerBackup) {
    if (asset.facilities.powerBackup) {
      matchedList.push('Solar/Inverter Power Backup');
    } else {
      missingList.push('Dedicated Power Backup');
    }
  }

  if (needsAccessibility) {
    if (asset.facilities.wheelchairAccessible) {
      matchedList.push('Divyangjan / Wheelchair Ramp');
    } else {
      missingList.push('Wheelchair Access Ramp');
    }
  }

  if (needsAudio) {
    if (asset.facilities.audioSystem) {
      matchedList.push('Audio / PA System');
    } else {
      missingList.push('Audio System');
    }
  }

  if (needsProjector) {
    if (asset.facilities.projector) {
      matchedList.push('Digital Display / Projector');
    } else {
      missingList.push('Digital AV Projector');
    }
  }

  if (needsInternet) {
    if (asset.facilities.internet) {
      matchedList.push('Broadband Internet');
    } else {
      missingList.push('High-Speed Internet');
    }
  }

  // General evaluation
  let alignment: FacilityAlignmentCategory = 'High Alignment';
  let details = '';

  const totalChecks = matchedList.length + missingList.length;
  if (totalChecks === 0) {
    alignment = 'High Alignment';
    details = `Asset facilities support standard civic and administrative requirements in ${asset.district}.`;
  } else if (missingList.length === 0) {
    alignment = 'High Alignment';
    details = `High synergy with local district demand: Equipped with ${matchedList.join(', ')} matching active regional requirements.`;
  } else if (matchedList.length > 0 && missingList.length <= 1) {
    alignment = 'Moderate Alignment';
    details = `Moderate alignment: Provides ${matchedList.join(', ')}, but lacks ${missingList.join(', ')} requested by district programs.`;
  } else {
    alignment = 'Misaligned';
    details = `Current infrastructure capability does not align with observed demand: Lacks ${missingList.join(', ')} actively requested by district initiatives.`;
  }

  return {
    alignment,
    details,
    demandedFacilitiesInDistrict: demandedList,
    matchedFacilities: matchedList,
    missingFacilities: missingList,
  };
}

/**
 * STEP 6: Calculate Prototype Predictive Utilization Pressure
 * Note: Clearly labeled as deterministic prototype forecast without claiming ML.
 */
export function calculatePredictivePressure(
  asset: PublicAsset,
  activeAllocationsCount: number,
  districtGapScore: number,
  reallocationCount: number
): {
  score: number;
  category: PredictivePressureCategory;
  factors: string[];
} {
  const factors: string[] = [];

  // Factor 1: Current Utilization Base (Weight: 35%)
  const utilBase = (asset.utilizationScore / 100) * 35;
  factors.push(`Current base utilization: ${asset.utilizationScore}%`);

  // Factor 2: Upcoming Booking Scarcity (Weight: 25%)
  // Next 48h idle hours: fewer idle hours implies higher upcoming pressure
  const nextIdleHours = asset.upcomingAvailability?.predictedIdleHoursNext48h ?? 24;
  const scarcityRatio = Math.max(0, (48 - nextIdleHours) / 48);
  const scarcityFactor = scarcityRatio * 25;
  if (nextIdleHours < 16) {
    factors.push(`Tight upcoming availability: Only ${nextIdleHours}h idle in next 48h`);
  } else {
    factors.push(`Ample availability window: ${nextIdleHours}h unbooked in next 48h`);
  }

  // Factor 3: District Infrastructure Gap (Weight: 20%)
  const districtInfluence = (districtGapScore / 100) * 20;
  if (districtGapScore >= 50) {
    factors.push(`High district gap score (${districtGapScore}/100) driving regional demand spillover`);
  }

  // Factor 4: Active concurrent allocations (Weight: 10%)
  const allocFactor = Math.min(10, activeAllocationsCount * 5);
  if (activeAllocationsCount > 0) {
    factors.push(`${activeAllocationsCount} active confirmed allocation(s) occupying node`);
  }

  // Factor 5: Conflict / Reallocation Recurrence (Weight: 10%)
  const conflictFactor = Math.min(10, reallocationCount * 5);
  if (reallocationCount > 0) {
    factors.push(`Subject to ${reallocationCount} priority reallocation/displacement event(s)`);
  }

  const rawPressure =
    utilBase + scarcityFactor + districtInfluence + allocFactor + conflictFactor;
  const score = Math.min(100, Math.max(0, Math.round(rawPressure)));

  let category: PredictivePressureCategory = 'Low Future Pressure';
  if (score >= 70) {
    category = 'High Future Pressure';
  } else if (score >= 35) {
    category = 'Moderate Future Pressure';
  }

  return {
    score,
    category,
    factors,
  };
}

/**
 * STEP 7: Generate Deterministic Asset Risk Flags
 */
export function calculateAssetRiskFlags(
  asset: PublicAsset,
  idleCostExposure: number,
  idlePercentage: number,
  futurePressureScore: number,
  reallocationCount: number,
  isEmergencyActive: boolean,
  facilityAlignment: FacilityAlignmentCategory
): AssetRiskFlag[] {
  const flags: AssetRiskFlag[] = [];

  // Flag 1: HIGH IDLE COST EXPOSURE
  // High maintenance cost (>= ₹2,00,000) + high idle score (>= 60%)
  if (asset.annualMaintenanceCost >= 200000 && idlePercentage >= 60) {
    flags.push({
      type: 'HIGH_IDLE_COST',
      label: 'HIGH IDLE COST EXPOSURE',
      severity: 'critical',
      description: `Annual upkeep is ₹${(asset.annualMaintenanceCost / 100000).toFixed(1)} Lakhs with ${idlePercentage}% idle rate (est. prototype idle exposure ₹${(idleCostExposure / 100000).toFixed(1)} Lakhs).`,
    });
  }

  // Flag 2: CAPACITY SATURATION RISK
  // High utilization (>= 75%) + high future pressure (>= 65)
  if (asset.utilizationScore >= 75 && futurePressureScore >= 65) {
    flags.push({
      type: 'CAPACITY_SATURATION',
      label: 'CAPACITY SATURATION RISK',
      severity: 'critical',
      description: `Operating near maximum ceiling (${asset.utilizationScore}%) with high predictive pressure (${futurePressureScore}/100). Risk of bottlenecking incoming priority programs.`,
    });
  }

  // Flag 3: REPEATED REALLOCATION PRESSURE
  // Asset repeatedly appears in reallocation / conflict history
  if (reallocationCount >= 1) {
    flags.push({
      type: 'REPEATED_REALLOCATION',
      label: 'REPEATED REALLOCATION PRESSURE',
      severity: 'warning',
      description: `Involved in ${reallocationCount} priority displacement or replacement event(s) in operational log.`,
    });
  }

  // Flag 4: EMERGENCY AVAILABILITY RISK
  // Emergency-suitable asset is unavailable or not reserved during Emergency Mode
  if (
    isEmergencyActive &&
    asset.emergencySuitability.isShelterReady &&
    asset.status !== 'Emergency Reserved'
  ) {
    flags.push({
      type: 'EMERGENCY_RISK',
      label: 'EMERGENCY AVAILABILITY RISK',
      severity: 'critical',
      description: `Disaster protocol active: Designated shelter-ready venue (capacity: ${asset.emergencySuitability.maxEmergencyCapacity}) is currently in '${asset.status}' state instead of 'Emergency Reserved'.`,
    });
  }

  // Flag 5: FACILITY-DEMAND MISALIGNMENT
  // Local demand does not match available facilities
  if (facilityAlignment === 'Misaligned') {
    flags.push({
      type: 'FACILITY_MISALIGNMENT',
      label: 'FACILITY-DEMAND MISALIGNMENT',
      severity: 'info',
      description: `Current facility loadout lacks key infrastructure categories requested by active district programs.`,
    });
  }

  return flags;
}

/**
 * STEP 8: Generate Prioritized Action Recommendations
 * Directly maps to calculated metrics, health classification, and risk flags.
 */
export function calculateActionRecommendation(
  asset: PublicAsset,
  utilizationHealth: UtilizationHealth,
  activationOpportunityScore: number,
  riskFlags: AssetRiskFlag[],
  facilityAlignment: FacilityAlignmentCategory,
  isEmergencyActive: boolean,
  idleCostExposure: number
): AssetActionRecommendation {
  // Case 1: Active Disaster Readiness
  if (isEmergencyActive && asset.emergencySuitability.isShelterReady) {
    return {
      primaryAction: 'Preserve for Emergency Readiness',
      rationale: `Disaster response protocol is active. This node is certified for ${asset.emergencySuitability.maxEmergencyCapacity} emergency shelter beds with medical points.`,
      actionType: 'protect_emergency',
      revitalizationSteps: [
        'Place node in 24/7 Standby Emergency Staging status.',
        'Stage 5,000L clean drinking water and temporary triage bedding.',
        'Clear parking perimeter for disaster logistics and ambulance transit.',
      ],
      projectedUtilizationGainPercent: 85,
    };
  }

  // Case 2: Capacity Saturation Risk
  const hasSaturationRisk = riskFlags.some((f) => f.type === 'CAPACITY_SATURATION');
  if (hasSaturationRisk || utilizationHealth === 'Saturated') {
    return {
      primaryAction: 'Monitor Saturation Risk & Load-Balance',
      rationale: `Asset is operating at ${asset.utilizationScore}% utilization with heavy upcoming bookings. Divert non-critical secondary requests to neighboring underutilized venues.`,
      actionType: 'balance_load',
      revitalizationSteps: [
        'Enforce strict time-capped allocation slots for routine meetings.',
        'Activate automated overflow routing to nearby idle community centers.',
        'Schedule preventative electrical and HVAC maintenance during midnight off-hours.',
      ],
      projectedUtilizationGainPercent: 0,
    };
  }

  // Case 3: Priority Activation Candidate (High Opportunity Score)
  if (activationOpportunityScore >= 76) {
    return {
      primaryAction: 'Activate for Upcoming District Demand',
      rationale: `Scored ${activationOpportunityScore}/100 on activation opportunity. Substantial idle headroom (${asset.idleScore}%) coincides with high regional public demand.`,
      actionType: 'activate',
      revitalizationSteps: [
        'Authorize self-help groups (SHG) & vocational cohorts access on weekday afternoons.',
        'Partner with Directorate of Skill Development for PMKVY digital certification drives.',
        'List open time slots on District Citizen Public Access booking portal.',
      ],
      projectedUtilizationGainPercent: 48,
    };
  }

  // Case 4: High Idle Cost Exposure
  const hasHighCostRisk = riskFlags.some((f) => f.type === 'HIGH_IDLE_COST');
  if (hasHighCostRisk || utilizationHealth === 'Severely Underutilized') {
    return {
      primaryAction: 'Execute Multi-Department Co-Ownership',
      rationale: `Node generates ₹${(idleCostExposure / 100000).toFixed(1)} Lakhs in estimated idle cost exposure. Cross-department leasing offsets recurring municipal expenditure.`,
      actionType: 'activate',
      revitalizationSteps: [
        'Establish joint operational agreement with Youth Affairs & Sports Directorate.',
        'Lease unutilized wings for rural digital service kiosks (CSC) during mornings.',
        'Host weekend agricultural training and farmer advisory camps.',
      ],
      projectedUtilizationGainPercent: 38,
    };
  }

  // Case 5: Facility Misalignment / Equipment Upgrade
  if (facilityAlignment === 'Misaligned') {
    return {
      primaryAction: 'Upgrade Facility Infrastructure',
      rationale: `Node sits idle because local demand centers on digital examinations and workshops that this facility currently lacks equipment to support.`,
      actionType: 'upgrade_infra',
      revitalizationSteps: [
        'Procure 25 thin-client workstations under District Mineral Foundation (DMF) funds.',
        'Install 5kVA solar inverter backup and high-speed BharatNet fiber link.',
        'Construct Divyangjan wheelchair ramp at main ingress portal.',
      ],
      projectedUtilizationGainPercent: 55,
    };
  }

  // Case 6: Balanced Asset Maintenance
  return {
    primaryAction: 'Maintain Current Allocation Strategy',
    rationale: `Asset operates within balanced parameters (${asset.utilizationScore}% utilization) without critical risk flags or excessive idle cost exposure.`,
    actionType: 'maintain',
    revitalizationSteps: [
      'Maintain scheduled quarterly preventative maintenance inspections.',
      'Log recurring civic usage in SAMPADA central audit registry.',
      'Retain 15% operational buffer for rapid municipal allocation needs.',
    ],
    projectedUtilizationGainPercent: 8,
  };
}

/**
 * Main Engine: Calculates complete intelligence model for a single asset
 */
export function calculateAssetIntelligence(
  asset: PublicAsset,
  context: AssetIntelligenceContext
): AssetIntelligenceModel {
  const {
    allocations,
    reallocationHistory,
    isEmergencyActive,
    districtModels,
  } = context;

  const district = asset.district;
  const activeAllocations = getActiveAllocationsForAsset(asset.id, allocations);
  const activeAllocationsCount = activeAllocations.length;
  const reallocationCount = getReallocationCountForAsset(asset.id, reallocationHistory);

  // District Context
  const districtModel = districtModels?.find((d) => d.district === district);
  const districtGapScore = districtModel?.infrastructureGapScore ?? 35;
  const districtDemandCategory = districtModel?.demandCategory ?? 'Moderate Demand';
  const districtRequestedCapacity = districtModel?.totalRequestedCapacity ?? 50;
  const districtAvailableCapacity = districtModel?.availableSuitableCapacity ?? 100;

  // STEP 2: Current Utilization Health
  const { health: utilizationHealth, color: utilizationHealthColor } =
    calculateUtilizationHealth(asset, activeAllocationsCount, isEmergencyActive);

  // STEP 3: Idle Cost Exposure
  const {
    idlePercentage,
    estimatedIdleCostExposure,
    exposureFormatted,
  } = calculateIdleCostExposure(asset);

  // STEP 4: Activation Opportunity Score
  const {
    score: activationOpportunityScore,
    category: activationOpportunityCategory,
    breakdown: activationBreakdown,
  } = calculateActivationOpportunity(
    asset,
    districtGapScore,
    districtRequestedCapacity,
    districtAvailableCapacity,
    isEmergencyActive
  );

  // STEP 5: Facility Demand Alignment
  const districtAllocations = allocations.filter((a) => a.district === district);
  const {
    alignment: facilityAlignment,
    details: facilityAlignmentDetails,
    demandedFacilitiesInDistrict,
    matchedFacilities,
    missingFacilities,
  } = calculateFacilityDemandAlignment(asset, districtAllocations, districtModel);

  // STEP 6: Prototype Predictive Utilization Pressure
  const {
    score: futurePressureScore,
    category: futurePressureCategory,
    factors: predictiveFactors,
  } = calculatePredictivePressure(
    asset,
    activeAllocationsCount,
    districtGapScore,
    reallocationCount
  );

  // STEP 7: Asset Risk Flags
  const riskFlags = calculateAssetRiskFlags(
    asset,
    estimatedIdleCostExposure,
    idlePercentage,
    futurePressureScore,
    reallocationCount,
    isEmergencyActive,
    facilityAlignment
  );

  // STEP 8: Prioritized Action Recommendations
  const recommendedAction = calculateActionRecommendation(
    asset,
    utilizationHealth,
    activationOpportunityScore,
    riskFlags,
    facilityAlignment,
    isEmergencyActive,
    estimatedIdleCostExposure
  );

  return {
    assetId: asset.id,
    asset,
    district,

    utilizationHealth,
    utilizationHealthColor,
    activeAllocationsCount,
    activeAllocations,

    annualMaintenanceCost: asset.annualMaintenanceCost,
    idlePercentage,
    estimatedIdleCostExposure,
    exposureFormatted,

    activationOpportunityScore,
    activationOpportunityCategory,
    activationBreakdown,

    facilityAlignment,
    facilityAlignmentDetails,
    demandedFacilitiesInDistrict,
    matchedFacilities,
    missingFacilities,

    futurePressureScore,
    futurePressureCategory,
    predictiveFactors,

    riskFlags,
    recommendedAction,

    districtGapScore,
    districtDemandCategory,
    districtModel,
    reallocationInvolvementCount: reallocationCount,
  };
}

/**
 * System-wide Engine: Ingests live state and computes intelligence across all assets
 */
export function calculateSystemAssetIntelligence(
  context: AssetIntelligenceContext
): SystemAssetIntelligenceSummary {
  const {
    assets,
    allocations,
    reallocationHistory,
    activityFeed,
    isEmergencyActive,
  } = context;

  // Re-use or derive district demand intelligence so we don't duplicate calculations
  const districtDemandSummary = calculateDistrictDemandIntelligence({
    assets,
    allocations,
    reallocationHistory,
    activityFeed,
    isEmergencyActive,
  });

  const fullContext: AssetIntelligenceContext = {
    ...context,
    districtModels: districtDemandSummary.districts,
  };

  const models = assets.map((asset) =>
    calculateAssetIntelligence(asset, fullContext)
  );

  const modelsByAssetId: Record<string, AssetIntelligenceModel> = {};
  for (const m of models) {
    modelsByAssetId[m.assetId] = m;
  }

  // System-wide Aggregates
  let dormantAssetsCount = 0;
  let severelyUnderutilizedCount = 0;
  let underutilizedCount = 0;
  let balancedCount = 0;
  let highDemandCount = 0;
  let saturatedCount = 0;

  let totalAnnualMaintenanceBudget = 0;
  let totalEstimatedIdleCostExposure = 0;

  let priorityActivationCandidatesCount = 0;
  let highOpportunityCount = 0;

  let saturatedRiskCount = 0;
  let highCostExposureRiskCount = 0;
  let emergencyRiskCount = 0;
  let misalignedCount = 0;

  for (const m of models) {
    totalAnnualMaintenanceBudget += m.annualMaintenanceCost;
    totalEstimatedIdleCostExposure += m.estimatedIdleCostExposure;

    switch (m.utilizationHealth) {
      case 'Severely Underutilized':
        severelyUnderutilizedCount++;
        dormantAssetsCount++;
        break;
      case 'Underutilized':
        underutilizedCount++;
        dormantAssetsCount++;
        break;
      case 'Balanced':
        balancedCount++;
        break;
      case 'High Demand':
        highDemandCount++;
        break;
      case 'Saturated':
        saturatedCount++;
        break;
    }

    if (m.activationOpportunityCategory === 'Priority Activation Candidate') {
      priorityActivationCandidatesCount++;
    } else if (m.activationOpportunityCategory === 'High Opportunity') {
      highOpportunityCount++;
    }

    for (const flag of m.riskFlags) {
      if (flag.type === 'CAPACITY_SATURATION') saturatedRiskCount++;
      if (flag.type === 'HIGH_IDLE_COST') highCostExposureRiskCount++;
      if (flag.type === 'EMERGENCY_RISK') emergencyRiskCount++;
      if (flag.type === 'FACILITY_MISALIGNMENT') misalignedCount++;
    }
  }

  const overallIdleExposurePercentage =
    totalAnnualMaintenanceBudget > 0
      ? Math.round(
          (totalEstimatedIdleCostExposure / totalAnnualMaintenanceBudget) * 100
        )
      : 0;

  return {
    models,
    modelsByAssetId,

    totalAssetsTracked: assets.length,
    dormantAssetsCount,
    severelyUnderutilizedCount,
    underutilizedCount,
    balancedCount,
    highDemandCount,
    saturatedCount,

    totalAnnualMaintenanceBudget,
    totalEstimatedIdleCostExposure,
    overallIdleExposurePercentage,

    priorityActivationCandidatesCount,
    highOpportunityCount,

    saturatedRiskCount,
    highCostExposureRiskCount,
    emergencyRiskCount,
    misalignedCount,
  };
}

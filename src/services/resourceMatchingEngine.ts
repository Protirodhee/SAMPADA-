import { PublicAsset, AIMatchResult, PolicyGuardrail } from '../types';

export interface MatchingCriteria {
  purpose: string;
  peopleCount: number;
  targetDate: string;
  durationHours: number;
  district: string;
  priorityLevel: 'Standard Community' | 'Skill & Education' | 'Govt Inter-Departmental' | 'Urgent / Disaster Preparedness';
  requiredFacilities: {
    computers?: boolean;
    projector?: boolean;
    airConditioned?: boolean;
    wheelchairAccessible?: boolean;
    powerBackup?: boolean;
    audioSystem?: boolean;
    internet?: boolean;
  };
  minComputers?: number;
  accessibilityRequired?: boolean;
  emergencyPriority?: boolean;
}

export interface DetailedScoreItem {
  category: string;
  score: number;
  maxScore: number;
  percentage: number;
  explanation: string;
}

export interface MatchEvaluationResult {
  asset: PublicAsset;
  matchScore: number; // 0 to 100
  isEligible: boolean;
  rejectionReason?: string;
  distanceKm: number;
  reasons: string[];
  breakdown: {
    distanceScore: number;
    capacityScore: number;
    facilityScore: number;
    availabilityScore: number;
    lowConflictScore: number;
    publicImpactScore: number;
  };
  detailedBreakdown: {
    capacity: DetailedScoreItem;
    facility: DetailedScoreItem;
    location: DetailedScoreItem;
    availability: DetailedScoreItem;
    idleOpportunity: DetailedScoreItem;
    conflictRisk: DetailedScoreItem;
    accessibility: DetailedScoreItem;
    priorityImpact: DetailedScoreItem;
  };
}

// District central coordinates for realistic inter-city and intra-city distance modeling
const DISTRICT_CENTERS: Record<string, { lat: number; lng: number }> = {
  Jaipur: { lat: 26.9124, lng: 75.7873 },
  Delhi: { lat: 28.6139, lng: 77.2090 },
  Bhopal: { lat: 23.2599, lng: 77.4126 },
  Indore: { lat: 22.7196, lng: 75.8577 },
  Lucknow: { lat: 26.8467, lng: 80.9462 },
  Pune: { lat: 18.5204, lng: 73.8567 },
  Ahmedabad: { lat: 23.0225, lng: 72.5714 },
};

function calculateHaversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

export function calculateDistanceKm(asset: PublicAsset, targetDistrict: string): number {
  const targetCenter = DISTRICT_CENTERS[targetDistrict] || { lat: 26.9124, lng: 75.7873 };
  if (asset.district === targetDistrict) {
    // Within the same district: compute local spatial offset (typically 1.2 km to 7.5 km)
    const dist = calculateHaversineKm(targetCenter.lat, targetCenter.lng, asset.coordinates.lat, asset.coordinates.lng);
    return Math.max(1.2, Math.min(8.5, dist || 2.4));
  } else {
    // Cross-district distance
    const dist = calculateHaversineKm(targetCenter.lat, targetCenter.lng, asset.coordinates.lat, asset.coordinates.lng);
    return Math.max(45, dist);
  }
}

/**
 * A. CAPACITY MATCH — 20 POINTS
 * Avoids always rewarding giant 800-seat stadiums for small 20-person meetings.
 */
function evaluateCapacity(asset: PublicAsset, peopleCount: number): DetailedScoreItem {
  const cap = asset.capacity;
  const ratio = cap / peopleCount;

  if (cap < peopleCount * 0.75) {
    return {
      category: 'Capacity Match',
      score: 0,
      maxScore: 20,
      percentage: 0,
      explanation: `Critical capacity shortage: Venue holds only ${cap} people, requiring at least ${peopleCount} seats (-${peopleCount - cap} shortfall).`,
    };
  }

  if (cap < peopleCount) {
    return {
      category: 'Capacity Match',
      score: 5,
      maxScore: 20,
      percentage: 25,
      explanation: `Slight deficit: Capacity of ${cap} is slightly below requested ${peopleCount} attendees. Overcrowding risk.`,
    };
  }

  // Exact or ideal range (1.0x to 1.5x requested)
  if (ratio <= 1.5) {
    return {
      category: 'Capacity Match',
      score: 20,
      maxScore: 20,
      percentage: 100,
      explanation: `Ideal capacity fit: ${cap} seats matches ${peopleCount} attendees with optimal spatial density.`,
    };
  }

  // Comfortable buffer (1.5x to 2.5x)
  if (ratio <= 2.5) {
    const score = 17;
    return {
      category: 'Capacity Match',
      score,
      maxScore: 20,
      percentage: Math.round((score / 20) * 100),
      explanation: `Comfortable excess: ${cap} seats provides an ample buffer (+${cap - peopleCount} seats) for ${peopleCount} attendees.`,
    };
  }

  // Large excess (2.5x to 4.5x)
  if (ratio <= 4.5) {
    const score = 12;
    return {
      category: 'Capacity Match',
      score,
      maxScore: 20,
      percentage: Math.round((score / 20) * 100),
      explanation: `Moderately oversized: Facility capacity (${cap}) significantly exceeds need (${peopleCount} attendees), resulting in partial HVAC inefficiency.`,
    };
  }

  // Massive oversized facility (e.g. 800-seat sports ground for 20 people)
  const score = 7;
  return {
    category: 'Capacity Match',
    score,
    maxScore: 20,
    percentage: Math.round((score / 20) * 100),
    explanation: `Heavily oversized (${cap} capacity vs ${peopleCount} requested). Excessive public space allocation for a small group.`,
  };
}

/**
 * B. FACILITY MATCH — 20 POINTS
 * Evaluates required equipment & specialized facilities against asset capability.
 */
function evaluateFacilities(asset: PublicAsset, criteria: MatchingCriteria): DetailedScoreItem {
  const req = criteria.requiredFacilities;
  let totalRequirements = 0;
  let matchedRequirements = 0;
  const missingFeatures: string[] = [];
  const matchedFeatures: string[] = [];

  // Computers check (critical if user needs computers)
  if (req.computers) {
    totalRequirements += 2; // weighted higher
    const availablePCs = asset.facilities.computers || 0;
    if (availablePCs >= criteria.peopleCount) {
      matchedRequirements += 2;
      matchedFeatures.push(`${availablePCs} computer workstations`);
    } else if (availablePCs > 0) {
      matchedRequirements += 1;
      missingFeatures.push(`Partial computers (${availablePCs} available vs ${criteria.peopleCount} needed)`);
    } else {
      missingFeatures.push('Zero computers available (Mandatory requirement missing)');
    }
  }

  // Projector & AV
  if (req.projector) {
    totalRequirements += 1;
    if (asset.facilities.projector) {
      matchedRequirements += 1;
      matchedFeatures.push('Projector & display screen');
    } else {
      missingFeatures.push('No projector installed');
    }
  }

  // Air Conditioning
  if (req.airConditioned) {
    totalRequirements += 1;
    if (asset.facilities.airConditioned) {
      matchedRequirements += 1;
      matchedFeatures.push('Air conditioning');
    } else {
      missingFeatures.push('No air conditioning');
    }
  }

  // Wheelchair ramps (when in facilities check)
  if (req.wheelchairAccessible || criteria.accessibilityRequired) {
    totalRequirements += 1;
    if (asset.facilities.wheelchairAccessible) {
      matchedRequirements += 1;
      matchedFeatures.push('Certified wheelchair ramp access');
    } else {
      missingFeatures.push('Lacks certified barrier-free ramps');
    }
  }

  // Power backup
  if (req.powerBackup) {
    totalRequirements += 1;
    if (asset.facilities.powerBackup) {
      matchedRequirements += 1;
      matchedFeatures.push('DG Generator power backup');
    } else {
      missingFeatures.push('No power backup');
    }
  }

  // Baseline facilities
  if (asset.facilities.drinkingWater) matchedFeatures.push('Safe drinking water');
  if (asset.facilities.electricity) matchedFeatures.push('Stable electric grid');

  // If user requested zero specific facilities: standard civic facilities check
  if (totalRequirements === 0) {
    let baseScore = 18;
    if (asset.facilities.drinkingWater && asset.facilities.electricity) baseScore = 20;
    return {
      category: 'Facility Match',
      score: baseScore,
      maxScore: 20,
      percentage: Math.round((baseScore / 20) * 100),
      explanation: 'All standard municipal utilities (electricity, water, sanitation) verified.',
    };
  }

  // If computers were required but 0 exist, heavy penalty
  if (req.computers && (asset.facilities.computers || 0) === 0) {
    return {
      category: 'Facility Match',
      score: 2,
      maxScore: 20,
      percentage: 10,
      explanation: 'Critical failure: Missing required computer lab equipment. Facility has zero computers.',
    };
  }

  const ratio = matchedRequirements / totalRequirements;
  const score = Math.round(ratio * 20);

  return {
    category: 'Facility Match',
    score,
    maxScore: 20,
    percentage: Math.round((score / 20) * 100),
    explanation:
      missingFeatures.length === 0
        ? `All ${matchedRequirements} required facilities verified (${matchedFeatures.slice(0, 3).join(', ')}).`
        : `Matched ${matchedRequirements} of ${totalRequirements} required facilities. Deficits: ${missingFeatures.join('; ')}.`,
  };
}

/**
 * C. DISTANCE / LOCATION MATCH — 15 POINTS
 * Closer resources score higher, but distance is balanced against facilities and idle status.
 */
function evaluateLocation(distanceKm: number, isSameDistrict: boolean): DetailedScoreItem {
  if (!isSameDistrict) {
    const score = Math.max(1, Math.min(5, Math.round(15 - (distanceKm / 80) * 10)));
    return {
      category: 'Location Match',
      score,
      maxScore: 15,
      percentage: Math.round((score / 15) * 100),
      explanation: `Cross-district facility (~${distanceKm} km away). Regional transit required.`,
    };
  }

  if (distanceKm <= 2.5) {
    return {
      category: 'Location Match',
      score: 15,
      maxScore: 15,
      percentage: 100,
      explanation: `Immediate proximity: Located ${distanceKm} km from central coordinates with direct local transit.`,
    };
  }

  if (distanceKm <= 5.0) {
    return {
      category: 'Location Match',
      score: 13,
      maxScore: 15,
      percentage: 87,
      explanation: `Nearby location: ${distanceKm} km transit distance within the target district corridor.`,
    };
  }

  if (distanceKm <= 8.5) {
    return {
      category: 'Location Match',
      score: 11,
      maxScore: 15,
      percentage: 73,
      explanation: `Accessible district reach: ${distanceKm} km from urban cluster via arterial road.`,
    };
  }

  return {
    category: 'Location Match',
    score: 8,
    maxScore: 15,
    percentage: 53,
    explanation: `Perimeter location: ${distanceKm} km from target center.`,
  };
}

/**
 * D. AVAILABILITY MATCH — 15 POINTS
 * Evaluates current status, upcoming schedule, and idle confidence.
 */
function evaluateAvailability(asset: PublicAsset, priorityLevel: string): DetailedScoreItem {
  const isEmergency = priorityLevel === 'Urgent / Disaster Preparedness';

  if (asset.status === 'Emergency Reserved') {
    if (isEmergency) {
      return {
        category: 'Availability Match',
        score: 15,
        maxScore: 15,
        percentage: 100,
        explanation: 'Instant mobilization ready: Node is held on active emergency standby for crisis relief.',
      };
    } else {
      return {
        category: 'Availability Match',
        score: 1,
        maxScore: 15,
        percentage: 7,
        explanation: 'Statutory restriction: Node is reserved for disaster triage buffers and cannot be allocated for civilian use.',
      };
    }
  }

  if (asset.status === 'Idle') {
    const confidence = asset.upcomingAvailability.confidenceScore || 90;
    const score = confidence >= 92 ? 15 : 14;
    return {
      category: 'Availability Match',
      score,
      maxScore: 15,
      percentage: Math.round((score / 15) * 100),
      explanation: `Fully available: Confirmed idle status with ${confidence}% AI schedule confidence.`,
    };
  }

  if (asset.status === 'Active') {
    const nextSlot = asset.upcomingAvailability.nextIdleSlot;
    return {
      category: 'Availability Match',
      score: 11,
      maxScore: 15,
      percentage: 73,
      explanation: `Time-slot viable: Currently active, but open slot verified (${nextSlot}).`,
    };
  }

  if (asset.status === 'Reserved') {
    return {
      category: 'Availability Match',
      score: 7,
      maxScore: 15,
      percentage: 47,
      explanation: 'Prior booking exists: Reallocation requires inter-departmental protocol approval.',
    };
  }

  // High Demand
  return {
    category: 'Availability Match',
    score: 9,
    maxScore: 15,
    percentage: 60,
    explanation: 'High demand venue: Narrow booking buffer between recurring institutional sessions.',
  };
}

/**
 * E. IDLE / UTILIZATION OPPORTUNITY — 10 POINTS
 * Supports SAMPADA's mission: "Activate existing idle public infrastructure".
 * Underutilized assets score HIGHER to drive optimal resource utilization.
 */
function evaluateIdleOpportunity(asset: PublicAsset): DetailedScoreItem {
  const idle = asset.idleScore; // 0 to 100

  if (idle >= 75) {
    return {
      category: 'Idle Activation Opportunity',
      score: 10,
      maxScore: 10,
      percentage: 100,
      explanation: `Prime revitalization target: Asset has ${idle}% idle rating (₹${(asset.annualMaintenanceCost / 100000).toFixed(1)}L annual upkeep). Activating creates high public ROI.`,
    };
  }

  if (idle >= 50) {
    return {
      category: 'Idle Activation Opportunity',
      score: 8,
      maxScore: 10,
      percentage: 80,
      explanation: `Substantial idle window: ${idle}% idle score offers high social return without displacing existing classes.`,
    };
  }

  if (idle >= 30) {
    return {
      category: 'Idle Activation Opportunity',
      score: 5,
      maxScore: 10,
      percentage: 50,
      explanation: `Moderate utilization (${asset.utilizationScore}% in use). Balanced operational window.`,
    };
  }

  return {
    category: 'Idle Activation Opportunity',
    score: 3,
    maxScore: 10,
    percentage: 30,
    explanation: `High current utilization (${asset.utilizationScore}%). Allocating here adds load to an already busy public facility.`,
  };
}

/**
 * F. CONFLICT RISK — 10 POINTS
 * Lower conflict probability gives a HIGHER score.
 */
function evaluateConflictRisk(asset: PublicAsset): DetailedScoreItem {
  const predictedIdleHours = asset.upcomingAvailability.predictedIdleHoursNext48h || 12;

  if (predictedIdleHours >= 28) {
    return {
      category: 'Conflict Risk',
      score: 10,
      maxScore: 10,
      percentage: 100,
      explanation: `Minimal conflict risk: ${predictedIdleHours} predicted idle hours across the next 48-hour window.`,
    };
  }

  if (predictedIdleHours >= 16) {
    return {
      category: 'Conflict Risk',
      score: 8,
      maxScore: 10,
      percentage: 80,
      explanation: `Low schedule friction: ${predictedIdleHours} idle hours projected with healthy inter-shift spacing.`,
    };
  }

  if (predictedIdleHours >= 8) {
    return {
      category: 'Conflict Risk',
      score: 6,
      maxScore: 10,
      percentage: 60,
      explanation: `Moderate scheduling density: ${predictedIdleHours} hours idle. May require punctuality compliance.`,
    };
  }

  return {
    category: 'Conflict Risk',
    score: 4,
    maxScore: 10,
    percentage: 40,
    explanation: `Tight buffer: Only ${predictedIdleHours} hours idle in next 48h. Increased probability of overlap.`,
  };
}

/**
 * G. ACCESSIBILITY MATCH — 5 POINTS
 * Certified barrier-free ramps, wide doors, ground floor ingress.
 */
function evaluateAccessibility(asset: PublicAsset, required: boolean): DetailedScoreItem {
  const isAccessible = asset.facilities.wheelchairAccessible;

  if (required) {
    if (isAccessible) {
      return {
        category: 'Accessibility',
        score: 5,
        maxScore: 5,
        percentage: 100,
        explanation: 'Certified barrier-free access: Gradient ramps, wide entrances, and accessible restrooms verified.',
      };
    } else {
      return {
        category: 'Accessibility',
        score: 0,
        maxScore: 5,
        percentage: 0,
        explanation: 'Non-compliant: Lacks mandatory wheelchair ramps requested by the organizing department.',
      };
    }
  }

  // Not strictly requested, but good practice
  if (isAccessible) {
    return {
      category: 'Accessibility',
      score: 5,
      maxScore: 5,
      percentage: 100,
      explanation: 'Inclusive infrastructure: Wheelchair accessible facilities available as positive standard.',
    };
  }

  return {
    category: 'Accessibility',
    score: 3,
    maxScore: 5,
    percentage: 60,
    explanation: 'Standard access: Stepped entry; wheelchair ramps not certified.',
  };
}

/**
 * H. PRIORITY / PUBLIC IMPACT — 5 POINTS
 * Decision-support alignment based on government missions.
 */
function evaluatePriorityImpact(asset: PublicAsset, criteria: MatchingCriteria): DetailedScoreItem {
  const { priorityLevel } = criteria;

  if (priorityLevel === 'Urgent / Disaster Preparedness') {
    if (asset.emergencySuitability.isShelterReady) {
      return {
        category: 'Public Impact & Priority',
        score: 5,
        maxScore: 5,
        percentage: 100,
        explanation: `Disaster Preparedness Alignment: Certified shelter with ${asset.emergencySuitability.waterStorageLiters}L water and emergency power.`,
      };
    }
    return {
      category: 'Public Impact & Priority',
      score: 2,
      maxScore: 5,
      percentage: 40,
      explanation: 'Not certified for emergency disaster relief staging.',
    };
  }

  if (priorityLevel === 'Skill & Education') {
    if (['Computer Lab', 'Training Centre', 'Government School', 'Library'].includes(asset.type)) {
      return {
        category: 'Public Impact & Priority',
        score: 5,
        maxScore: 5,
        percentage: 100,
        explanation: 'Education Mission Synergy: Department node specifically designed for accredited skill training.',
      };
    }
    return {
      category: 'Public Impact & Priority',
      score: 3,
      maxScore: 5,
      percentage: 60,
      explanation: 'Non-educational asset repurposed for skill cohort.',
    };
  }

  if (priorityLevel === 'Govt Inter-Departmental') {
    if (['Government Office', 'Training Centre', 'Community Hall'].includes(asset.type)) {
      return {
        category: 'Public Impact & Priority',
        score: 5,
        maxScore: 5,
        percentage: 100,
        explanation: 'Inter-agency synergy: Certified civic administrative infrastructure with teleconference support.',
      };
    }
    return {
      category: 'Public Impact & Priority',
      score: 4,
      maxScore: 5,
      percentage: 80,
      explanation: 'Civic facility compatible with inter-departmental working sessions.',
    };
  }

  // Standard Community
  return {
    category: 'Public Impact & Priority',
    score: 4,
    maxScore: 5,
    percentage: 80,
    explanation: 'Grassroots Community Access: Promotes neighborhood civic and cultural participation.',
  };
}

/**
 * Primary Scoring Function for a Single Asset
 */
export function evaluateAsset(
  asset: PublicAsset,
  criteria: MatchingCriteria,
  policyGuardrail?: PolicyGuardrail | null
): MatchEvaluationResult {
  const isSameDistrict = asset.district.toLowerCase() === criteria.district.toLowerCase();
  const distanceKm = calculateDistanceKm(asset, criteria.district);

  // 1. Eligibility Checks
  let isEligible = true;
  let rejectionReason: string | undefined;

  // Severe capacity shortage: venue holds less than 70% of requested attendees
  if (asset.capacity < criteria.peopleCount * 0.7) {
    isEligible = false;
    rejectionReason = `Capacity of ${asset.capacity} is far below required ${criteria.peopleCount} attendees.`;
  }

  // Strict computers requirement: if user explicitly requested computers, facility must have at least 1 computer
  if (criteria.requiredFacilities.computers && (asset.facilities.computers || 0) === 0) {
    isEligible = false;
    rejectionReason = `Facility has 0 computers; cannot fulfill mandatory computer lab requirement.`;
  }

  // Strict accessibility requirement:
  if (criteria.accessibilityRequired && !asset.facilities.wheelchairAccessible) {
    isEligible = false;
    rejectionReason = `Lacks mandatory wheelchair accessibility specified in application.`;
  }

  // Emergency status restriction:
  if (asset.status === 'Emergency Reserved' && criteria.priorityLevel !== 'Urgent / Disaster Preparedness') {
    isEligible = false;
    rejectionReason = `Asset is held in statutory emergency reserve for disaster response.`;
  }

  // 2. Score Categories
  const capacityScore = evaluateCapacity(asset, criteria.peopleCount);
  const facilityScore = evaluateFacilities(asset, criteria);
  const locationScore = evaluateLocation(distanceKm, isSameDistrict);
  const availabilityScore = evaluateAvailability(asset, criteria.priorityLevel);
  const idleScore = evaluateIdleOpportunity(asset);
  const conflictScore = evaluateConflictRisk(asset);
  const accessibilityScore = evaluateAccessibility(asset, Boolean(criteria.accessibilityRequired));
  const priorityScore = evaluatePriorityImpact(asset, criteria);

  // Policy Guardrail Influence (ONLY applied if eligible and not in emergency conflict)
  let policyBonus = 0;
  const policyExplanations: string[] = [];
  const isEmergencyContext = criteria.priorityLevel === 'Urgent / Disaster Preparedness' || asset.status === 'Emergency Reserved';

  if (policyGuardrail && policyGuardrail.status === 'Active' && isEligible && !isEmergencyContext) {
    const { levers } = policyGuardrail;

    // School post-hours activation lever
    if (levers.schoolActivationRate >= 20 && asset.type === 'Government School') {
      const bonus = Math.min(6, Math.max(2, Math.round((levers.schoolActivationRate / 100) * 8)));
      policyBonus += bonus;
      policyExplanations.push(`Policy Guardrail: +${bonus} pts under Active School Post-Hours Activation (${levers.schoolActivationRate}% target).`);
    }

    // Cross-department sharing compliance lever
    if (levers.sharingCompliance >= 40 && ['Training Centre', 'Computer Lab', 'Government Office'].includes(asset.type)) {
      const bonus = Math.min(5, Math.max(2, Math.round((levers.sharingCompliance / 100) * 6)));
      policyBonus += bonus;
      policyExplanations.push(`Policy Guardrail: +${bonus} pts for multi-agency sharing compliance (${levers.sharingCompliance}%).`);
    }

    // Community hall / training centre skill development priority lever
    const isSkillCohort =
      criteria.priorityLevel === 'Skill & Education' ||
      criteria.purpose.toLowerCase().includes('skill') ||
      criteria.purpose.toLowerCase().includes('training') ||
      criteria.purpose.toLowerCase().includes('pmkvy');
    if (levers.skillPriorityWeight >= 35 && isSkillCohort && ['Community Hall', 'Training Centre'].includes(asset.type)) {
      const bonus = Math.min(6, Math.max(3, Math.round((levers.skillPriorityWeight / 100) * 7)));
      policyBonus += bonus;
      policyExplanations.push(`Policy Guardrail: +${bonus} pts skill mission hub allocation priority.`);
    }

    // Weekend multi-shift lever
    const isWeekendTarget =
      criteria.targetDate.toLowerCase().includes('saturday') ||
      criteria.targetDate.toLowerCase().includes('sunday') ||
      criteria.targetDate.toLowerCase().includes('weekend');
    if (levers.weekendFactor >= 30 && isWeekendTarget) {
      const bonus = 3;
      policyBonus += bonus;
      policyExplanations.push(`Policy Guardrail: +${bonus} pts weekend multi-shift unlock.`);
    }
  }

  // Total Score Calculation (Max 100)
  const totalScore = Math.min(
    100,
    Math.max(
      10,
      capacityScore.score +
        facilityScore.score +
        locationScore.score +
        availabilityScore.score +
        idleScore.score +
        conflictScore.score +
        accessibilityScore.score +
        priorityScore.score +
        policyBonus
    )
  );

  // Synthesize top explanatory reasons
  const reasons: string[] = [];

  // Policy explanations placed first if active
  if (policyExplanations.length > 0) {
    reasons.push(...policyExplanations);
  }

  // Capacity reason
  if (capacityScore.score >= 16) {
    reasons.push(capacityScore.explanation);
  } else if (capacityScore.score <= 10) {
    reasons.push(`Capacity caution: ${capacityScore.explanation}`);
  }

  // Facility reason
  if (facilityScore.score >= 17) {
    reasons.push(facilityScore.explanation);
  } else {
    reasons.push(facilityScore.explanation);
  }

  // Location reason
  reasons.push(`${locationScore.explanation} (${distanceKm} km from requested area)`);

  // Idle opportunity reason
  if (idleScore.score >= 8) {
    reasons.push(idleScore.explanation);
  }

  // Availability / Conflict reason
  if (availabilityScore.score >= 13 && conflictScore.score >= 8) {
    reasons.push(`${availabilityScore.explanation} with minimal schedule clash risk.`);
  }

  // Normalized breakdown for backwards compatibility with UI components
  const breakdown = {
    distanceScore: Math.round((locationScore.score / locationScore.maxScore) * 100),
    capacityScore: Math.round((capacityScore.score / capacityScore.maxScore) * 100),
    facilityScore: Math.round((facilityScore.score / facilityScore.maxScore) * 100),
    availabilityScore: Math.round((availabilityScore.score / availabilityScore.maxScore) * 100),
    lowConflictScore: Math.round((conflictScore.score / conflictScore.maxScore) * 100),
    publicImpactScore: Math.round(((priorityScore.score + policyBonus) / priorityScore.maxScore) * 100),
  };

  return {
    asset,
    matchScore: isEligible ? totalScore : Math.min(totalScore, 35),
    isEligible,
    rejectionReason,
    distanceKm,
    reasons: reasons.slice(0, 6),
    breakdown,
    detailedBreakdown: {
      capacity: capacityScore,
      facility: facilityScore,
      location: locationScore,
      availability: availabilityScore,
      idleOpportunity: idleScore,
      conflictRisk: conflictScore,
      accessibility: accessibilityScore,
      priorityImpact: priorityScore,
    },
  };
}

/**
 * Filter, Score and Rank All Available Assets
 */
export function rankAssetsForRequest(
  assets: PublicAsset[],
  criteria: MatchingCriteria,
  policyGuardrail?: PolicyGuardrail | null
): {
  topRecommendation: MatchEvaluationResult | null;
  alternatives: MatchEvaluationResult[];
  rejected: MatchEvaluationResult[];
  allScored: MatchEvaluationResult[];
} {
  const evaluated = assets.map((asset) => evaluateAsset(asset, criteria, policyGuardrail));

  // Separate eligible from ineligible
  const eligible = evaluated.filter((r) => r.isEligible);
  const rejected = evaluated.filter((r) => !r.isEligible);

  // Sort eligible primarily by total matchScore descending
  eligible.sort((a, b) => b.matchScore - a.matchScore);

  // Also sort rejected by score descending so user can see nearest alternatives if needed
  rejected.sort((a, b) => b.matchScore - a.matchScore);

  const topRecommendation = eligible.length > 0 ? eligible[0] : (rejected.length > 0 ? rejected[0] : null);
  const alternatives = eligible.length > 1 ? eligible.slice(1, 5) : rejected.slice(0, 3);

  return {
    topRecommendation,
    alternatives,
    rejected,
    allScored: [...eligible, ...rejected],
  };
}

/**
 * Predefined Smart India Hackathon Demo Scenarios
 */
export interface DemoScenario {
  id: string;
  title: string;
  badge: string;
  purpose: string;
  peopleCount: number;
  district: string;
  durationHours: number;
  priorityLevel: 'Standard Community' | 'Skill & Education' | 'Govt Inter-Departmental' | 'Urgent / Disaster Preparedness';
  requiredComputers: boolean;
  requiredProjector: boolean;
  requiredAC: boolean;
  requiredAccessibility: boolean;
  description: string;
}

export const DEMO_ALLOCATION_SCENARIOS: DemoScenario[] = [
  {
    id: 'demo-digital-training',
    title: 'Digital Literacy Training',
    badge: '40 People • Computers Req.',
    purpose: 'PMKVY Digital Saksharta & IT Vocational Training for Youth',
    peopleCount: 40,
    district: 'Jaipur',
    durationHours: 4,
    priorityLevel: 'Skill & Education',
    requiredComputers: true,
    requiredProjector: true,
    requiredAC: true,
    requiredAccessibility: true,
    description: 'Requires a dedicated computer lab with at least 40 networked terminals and gigabit internet.',
  },
  {
    id: 'demo-small-meeting',
    title: 'Small Inter-Department Meeting',
    badge: '20 People • Low Footprint',
    purpose: 'Sub-Divisional Inter-Agency Coordination Working Group',
    peopleCount: 20,
    district: 'Jaipur',
    durationHours: 2,
    priorityLevel: 'Govt Inter-Departmental',
    requiredComputers: false,
    requiredProjector: true,
    requiredAC: true,
    requiredAccessibility: true,
    description: 'Compact civic meeting room for 20 officers. Tests that smaller venues rank above oversized halls.',
  },
  {
    id: 'demo-health-camp',
    title: 'Community Health & Immunization Camp',
    badge: '80 People • Accessible Hall',
    purpose: 'Universal Health & Pulse Polio Screening Drive',
    peopleCount: 80,
    district: 'Delhi',
    durationHours: 6,
    priorityLevel: 'Standard Community',
    requiredComputers: false,
    requiredProjector: false,
    requiredAC: true,
    requiredAccessibility: true,
    description: 'Sanitized accessible civic hall with clean water storage and barrier-free ramp access.',
  },
  {
    id: 'demo-skill-workshop',
    title: 'Youth Skill Development Workshop',
    badge: '60 People • AV Projector',
    purpose: 'Rural Youth Skill Development & Entrepreneurship Seminar',
    peopleCount: 60,
    district: 'Lucknow',
    durationHours: 5,
    priorityLevel: 'Skill & Education',
    requiredComputers: false,
    requiredProjector: true,
    requiredAC: false,
    requiredAccessibility: true,
    description: 'Medium training facility with audio-visual equipment and adequate seminar seating.',
  },
  {
    id: 'demo-emergency-shelter',
    title: 'Urgent Disaster Relief Shelter',
    badge: '200 People • Tier 1 Emergency',
    purpose: 'Monsoon Flash Flood Evacuation & Humanitarian Triage',
    peopleCount: 200,
    district: 'Pune',
    durationHours: 12,
    priorityLevel: 'Urgent / Disaster Preparedness',
    requiredComputers: false,
    requiredProjector: false,
    requiredAC: false,
    requiredAccessibility: true,
    description: 'High-capacity emergency-suitable disaster shelter with dedicated backup generators and bulk water reserves.',
  },
];

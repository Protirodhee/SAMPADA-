import { PublicAsset, AllocationRecord, PriorityTier, IncomingPriorityRequest, ReallocationHistoryItem, AllocationFacilities } from '../types';
import {
  rankAssetsForRequest,
  MatchingCriteria,
  MatchEvaluationResult,
} from './resourceMatchingEngine';

export interface PriorityInfo {
  level: PriorityTier;
  title: string;
  description: string;
  badgeClass: string;
}

export const PRIORITY_LEVELS: Record<PriorityTier, PriorityInfo> = {
  1: {
    level: 1,
    title: 'Level 1: Routine Community Activity',
    description: 'Local cultural gatherings, resident welfare association meetings, hobby workshops',
    badgeClass: 'bg-slate-800 text-slate-300 border-slate-700',
  },
  2: {
    level: 2,
    title: 'Level 2: Education / Skill Development',
    description: 'PMKVY digital literacy, accredited youth certifications, academic lectures',
    badgeClass: 'bg-blue-950/70 text-blue-300 border-blue-800/60',
  },
  3: {
    level: 3,
    title: 'Level 3: Government Inter-Departmental Requirement',
    description: 'Administrative reviews, district coordination meetings, official revenue hearings',
    badgeClass: 'bg-indigo-950/70 text-indigo-300 border-indigo-800/60',
  },
  4: {
    level: 4,
    title: 'Level 4: Public Health / Critical Government Requirement',
    description: 'Seasonal epidemic containment, public health clinics, election officer staging',
    badgeClass: 'bg-amber-950/70 text-amber-300 border-amber-800/60',
  },
  5: {
    level: 5,
    title: 'Level 5: Emergency / Disaster Preparedness',
    description: 'Flood relief coordination, disaster rescue staging, critical public safety mobilization',
    badgeClass: 'bg-red-950/80 text-red-300 border-red-500/80',
  },
};

/**
 * Parses user-friendly time string (e.g. "10:00 AM", "2:00 PM", "14:00") into fractional 24h number
 */
export function parseTimeToHour(timeStr: string): number {
  if (!timeStr) return 10;
  const clean = timeStr.trim();
  const match = clean.match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?/i);
  if (!match) return 10;
  let hours = parseInt(match[1], 10);
  const minutes = match[2] ? parseInt(match[2], 10) : 0;
  const ampm = match[3] ? match[3].toUpperCase() : null;

  if (ampm === 'PM' && hours < 12) hours += 12;
  if (ampm === 'AM' && hours === 12) hours = 0;
  return hours + minutes / 60;
}

/**
 * Checks if two daily time intervals overlap
 */
export function checkTimeOverlap(
  startA: number,
  durationA: number,
  startB: number,
  durationB: number
): { isOverlapping: boolean; overlapHours: number } {
  const endA = startA + durationA;
  const endB = startB + durationB;

  const overlapStart = Math.max(startA, startB);
  const overlapEnd = Math.min(endA, endB);
  const overlapHours = Math.max(0, overlapEnd - overlapStart);

  return {
    isOverlapping: overlapHours > 0,
    overlapHours: Number(overlapHours.toFixed(1)),
  };
}

/**
 * Normalizes date for equality comparison
 */
export function areDatesOverlapping(dateA: string, dateB: string): boolean {
  if (!dateA || !dateB) return true;
  const cleanA = dateA.toLowerCase().trim();
  const cleanB = dateB.toLowerCase().trim();

  if (cleanA === cleanB) return true;
  if (cleanA.includes('tomorrow') && cleanB.includes('tomorrow')) return true;
  if (cleanA.includes('today') && cleanB.includes('today')) return true;
  return cleanA === cleanB;
}

export interface ConflictCheckResult {
  hasScheduleConflict: boolean;
  overlapHours: number;
  isSameResource: boolean;
  priorityDifference: number; // incoming.level - existing.level
  priorityAssessment: 'Incoming Higher' | 'Equal Priority' | 'Incoming Lower';
  recallEligible: boolean;
  eligibilityReason: string;
  conflictSeverity: 'Critical' | 'Moderate' | 'Low' | 'None';
}

/**
 * Evaluates conflict and recall justification between existing allocation and incoming request
 */
export function evaluateAllocationConflict(
  existing: AllocationRecord,
  incoming: IncomingPriorityRequest,
  targetAsset: PublicAsset
): ConflictCheckResult {
  const isSameResource = existing.resourceId === targetAsset.id;
  const dateMatch = areDatesOverlapping(existing.date, incoming.date);

  const startExisting = parseTimeToHour(existing.startTime);
  const startIncoming = parseTimeToHour(incoming.startTime);

  const { isOverlapping, overlapHours } = checkTimeOverlap(
    startExisting,
    existing.duration,
    startIncoming,
    incoming.duration
  );

  const hasScheduleConflict = isSameResource && dateMatch && isOverlapping;
  const priorityDiff = incoming.priorityLevel - existing.priorityLevel;

  let priorityAssessment: 'Incoming Higher' | 'Equal Priority' | 'Incoming Lower' = 'Equal Priority';
  if (priorityDiff > 0) priorityAssessment = 'Incoming Higher';
  else if (priorityDiff < 0) priorityAssessment = 'Incoming Lower';

  let recallEligible = false;
  let eligibilityReason = '';
  let conflictSeverity: 'Critical' | 'Moderate' | 'Low' | 'None' = 'None';

  if (!hasScheduleConflict) {
    eligibilityReason = 'No schedule overlap detected. Both bookings can be accommodated without recall.';
    conflictSeverity = 'None';
  } else if (priorityDiff <= 0) {
    recallEligible = false;
    conflictSeverity = 'Low';
    eligibilityReason = `Recall rejected: Incoming priority (${PRIORITY_LEVELS[incoming.priorityLevel].title}) is not higher than existing booking (${PRIORITY_LEVELS[existing.priorityLevel].title}). Existing statutory booking holds precedence.`;
  } else {
    // Has schedule conflict AND incoming priority is strictly higher!
    recallEligible = true;
    conflictSeverity = priorityDiff >= 3 ? 'Critical' : 'Moderate';
    eligibilityReason = `Recall recommended: High-priority requirement (${PRIORITY_LEVELS[incoming.priorityLevel].title}) supersedes existing booking (${PRIORITY_LEVELS[existing.priorityLevel].title}) with ${overlapHours}h schedule conflict. Smart reallocation required.`;
  }

  return {
    hasScheduleConflict,
    overlapHours,
    isSameResource,
    priorityDifference: priorityDiff,
    priorityAssessment,
    recallEligible,
    eligibilityReason,
    conflictSeverity,
  };
}

export interface ReallocationAnalysisResult {
  conflictedAllocation: AllocationRecord;
  targetAsset: PublicAsset;
  conflictCheck: ConflictCheckResult;
  extractedCriteria: MatchingCriteria;
  bestAlternative: MatchEvaluationResult | null;
  topAlternatives: MatchEvaluationResult[];
  manualReviewRequired: boolean;
  manualReviewReason?: string;
  freeAlternativeForIncoming?: MatchEvaluationResult | null; // For TEST 4: Free resource available directly without recalling
}

/**
 * Searches and ranks alternatives for the displaced allocation using the existing ResourceMatchingEngine
 */
export function analyzeReallocationForDisplacedBooking(
  existing: AllocationRecord,
  incoming: IncomingPriorityRequest,
  targetAsset: PublicAsset,
  allAssets: PublicAsset[],
  allAllocations: AllocationRecord[]
): ReallocationAnalysisResult {
  const conflictCheck = evaluateAllocationConflict(existing, incoming, targetAsset);

  // STEP 4 of Request: Check if an alternative FREE resource can satisfy the INCOMING request directly without recalling! (TEST 4)
  let freeAlternativeForIncoming: MatchEvaluationResult | null = null;
  const occupiedResourceIds = new Set(
    allAllocations
      .filter((a) => a.allocationStatus === 'Active' && a.resourceId !== targetAsset.id)
      .map((a) => a.resourceId)
  );

  // Incoming criteria
  const incomingCriteria: MatchingCriteria = {
    purpose: incoming.purpose,
    peopleCount: incoming.peopleCount,
    targetDate: incoming.date,
    durationHours: incoming.duration,
    district: incoming.district,
    priorityLevel: incoming.priorityLevel === 5 ? 'Urgent / Disaster Preparedness' : 'Govt Inter-Departmental',
    requiredFacilities: incoming.requiredFacilities,
    accessibilityRequired: incoming.accessibilityRequirements,
    emergencyPriority: incoming.priorityLevel === 5,
  };

  // Evaluate all assets for incoming request
  const incomingRanked = rankAssetsForRequest(
    allAssets.filter((a) => a.id !== targetAsset.id && !occupiedResourceIds.has(a.id) && a.status === 'Idle'),
    incomingCriteria
  );

  // If there is an idle resource with a very high match score (>= 85%) that directly satisfies the incoming request
  if (incomingRanked.topRecommendation && incomingRanked.topRecommendation.matchScore >= 85) {
    freeAlternativeForIncoming = incomingRanked.topRecommendation;
  }

  // STEP 9: Extract original booking requirements from the existing allocation record!
  const extractedCriteria: MatchingCriteria = {
    purpose: existing.requesterPurpose,
    peopleCount: existing.peopleCount,
    targetDate: existing.date,
    durationHours: existing.duration,
    district: existing.district,
    priorityLevel:
      existing.priorityLevel === 2
        ? 'Skill & Education'
        : existing.priorityLevel === 3
        ? 'Govt Inter-Departmental'
        : 'Standard Community',
    requiredFacilities: existing.requiredFacilities,
    accessibilityRequired: existing.accessibilityRequirements,
  };

  // STEP 10: Find alternative resource for the displaced booking using existing ResourceMatchingEngine
  // Exclude the conflicted resource!
  // Also exclude other currently active/reserved resources!
  const activeAllocatedIds = new Set(
    allAllocations
      .filter((a) => a.allocationStatus === 'Active')
      .map((a) => a.resourceId)
  );
  activeAllocatedIds.add(targetAsset.id); // Conflicted resource must be excluded

  // Candidates for replacement: assets not in activeAllocatedIds
  const candidateAssets = allAssets.filter((asset) => !activeAllocatedIds.has(asset.id));

  // Run the EXISTING ResourceMatchingEngine!
  const ranked = rankAssetsForRequest(candidateAssets, extractedCriteria);

  const bestAlternative = ranked.topRecommendation;
  const topAlternatives = ranked.alternatives;

  // STEP 17 TEST 5: If no suitable alternative exists (e.g. bestAlternative score is < 50% or not eligible)
  let manualReviewRequired = false;
  let manualReviewReason: string | undefined;

  if (!bestAlternative || !bestAlternative.isEligible || bestAlternative.matchScore < 50) {
    manualReviewRequired = true;
    manualReviewReason =
      'No compliant alternative resource with equivalent capacity and specialized facilities is currently vacant within this district corridor. Administrative review is required before displacing this booking.';
  }

  return {
    conflictedAllocation: existing,
    targetAsset,
    conflictCheck,
    extractedCriteria,
    bestAlternative,
    topAlternatives,
    manualReviewRequired,
    manualReviewReason,
    freeAlternativeForIncoming,
  };
}

/**
 * Pre-packaged demo incoming scenarios for interactive evaluation
 */
export interface DemoRecallScenario {
  id: string;
  name: string;
  badge: string;
  priorityLevel: PriorityTier;
  targetAssetId: string;
  purpose: string;
  department: string;
  authorizedBy: string;
  peopleCount: number;
  date: string;
  startTime: string;
  duration: number;
  district: string;
  requiredFacilities: AllocationFacilities;
  accessibilityRequirements: boolean;
  scenarioType: 'test1_valid_recall' | 'test2_lower_priority' | 'test3_no_overlap' | 'test4_free_available' | 'test5_no_alternative';
  explanation: string;
}

export const DEMO_RECALL_SCENARIOS: DemoRecallScenario[] = [
  {
    id: 'demo-scen-1',
    name: 'Test 1: Emergency Flood Staging (Level 5 vs Level 2)',
    badge: 'Valid Recall Trigger',
    priorityLevel: 5,
    targetAssetId: 'ASSET-IND-01', // Govt Sr Sec School Computer Lab (has Level 2 Skill Dev booking)
    purpose: 'Monsoon Flood Disaster Command & Emergency Relief Coordination Centre',
    department: 'District Disaster Management Authority (DDMA)',
    authorizedBy: 'District Collector & Executive Magistrate, Jaipur',
    peopleCount: 45,
    date: 'Tomorrow',
    startTime: '10:00 AM',
    duration: 5,
    district: 'Jaipur',
    requiredFacilities: {
      computers: true,
      projector: true,
      airConditioned: true,
      wheelchairAccessible: true,
      powerBackup: true,
    },
    accessibilityRequirements: true,
    scenarioType: 'test1_valid_recall',
    explanation: 'Overlapping schedule at Computer Lab. Level 5 Emergency supersedes Level 2 Skill Development (+3 Tiers). Automatic alternative search initiates.',
  },
  {
    id: 'demo-scen-2',
    name: 'Test 2: Community RWA Meet (Level 1 vs Level 3)',
    badge: 'Recall Rejected',
    priorityLevel: 1,
    targetAssetId: 'ASSET-IND-02', // District Community Multi-Purpose Hall (has Level 3 Govt booking)
    purpose: 'Local Resident Welfare Association Cultural Exhibition & Gathering',
    department: 'Civil Lines Resident Welfare Committee',
    authorizedBy: 'RWA President',
    peopleCount: 80,
    date: 'Tomorrow',
    startTime: '11:00 AM',
    duration: 3,
    district: 'Jaipur',
    requiredFacilities: {
      projector: true,
      audioSystem: true,
    },
    accessibilityRequirements: true,
    scenarioType: 'test2_lower_priority',
    explanation: 'Incoming routine community event (Level 1) cannot displace an active Government Inter-Departmental session (Level 3). Recall rejected by governance rule.',
  },
  {
    id: 'demo-scen-3',
    name: 'Test 3: Evening Inter-Dept Briefing (No Schedule Overlap)',
    badge: 'Zero Schedule Conflict',
    priorityLevel: 3,
    targetAssetId: 'ASSET-IND-01', // Govt Sr Sec School Computer Lab (booked 10 AM - 2 PM)
    purpose: 'Post-School E-Governance Portal Training for Block Officers',
    department: 'Department of Information Technology & Communication',
    authorizedBy: 'Joint Director, DoIT&C',
    peopleCount: 40,
    date: 'Tomorrow',
    startTime: '04:30 PM',
    duration: 3,
    district: 'Jaipur',
    requiredFacilities: {
      computers: true,
      projector: true,
    },
    accessibilityRequirements: true,
    scenarioType: 'test3_no_overlap',
    explanation: 'Start time is 04:30 PM (existing booking terminates at 02:00 PM). Zero schedule conflict. Both bookings coexist peacefully.',
  },
  {
    id: 'demo-scen-4',
    name: 'Test 4: Crisis Shelter (Free Resource Available)',
    badge: 'Free Alternative Direct',
    priorityLevel: 5,
    targetAssetId: 'ASSET-IND-02', // Target hall is booked, BUT ASSET-IND-11 or ASSET-IND-10 is totally free!
    purpose: 'Emergency Evacuation Transit Camp & Disaster Relief Staging',
    department: 'State Disaster Response Force (SDRF)',
    authorizedBy: 'Divisional Commissioner, Jaipur',
    peopleCount: 150,
    date: 'Tomorrow',
    startTime: '11:00 AM',
    duration: 6,
    district: 'Jaipur',
    requiredFacilities: {
      powerBackup: true,
      wheelchairAccessible: true,
    },
    accessibilityRequirements: true,
    scenarioType: 'test4_free_available',
    explanation: 'High priority incoming request, but a dedicated large facility (Regional Disaster Pavilion or Sanganer Hall) is completely idle. Direct allocation recommended without displacing anyone.',
  },
  {
    id: 'demo-scen-5',
    name: 'Test 5: Ultra-Specialized Lab Need (No Alternative Exists)',
    badge: 'Manual Review Required',
    priorityLevel: 5,
    targetAssetId: 'ASSET-IND-01',
    purpose: 'State Cyber Defense Incident Rapid Response Cell',
    department: 'State Cyber Crime & Security Cell',
    authorizedBy: 'Additional Director General of Police (Cyber)',
    peopleCount: 50,
    date: 'Tomorrow',
    startTime: '10:00 AM',
    duration: 8,
    district: 'Jaipur',
    requiredFacilities: {
      computers: true,
      projector: true,
      powerBackup: true,
      airConditioned: true,
    },
    accessibilityRequirements: true,
    scenarioType: 'test5_no_alternative',
    explanation: 'If all other computer labs in the cluster are occupied, the system halts automatic displacement and mandates authorized Manual Administrative Review.',
  },
];

export type ResourceType =
  | 'Government School'
  | 'Computer Lab'
  | 'Community Hall'
  | 'Panchayat Bhavan'
  | 'Sports Ground'
  | 'Training Centre'
  | 'Library'
  | 'Government Office'
  | 'Healthcare Facility';

export type ResourceStatus =
  | 'Active'
  | 'Idle'
  | 'Reserved'
  | 'High Demand'
  | 'Emergency Reserved'
  | 'Occupied';

export interface PublicAsset {
  id: string;
  name: string;
  type: ResourceType;
  department: string;
  location: string;
  district: string;
  state: string;
  coordinates: { x: number; y: number; lat: number; lng: number };
  capacity: number;
  areaSqFt: number;
  status: ResourceStatus;
  idleScore: number; // 0 to 100%
  utilizationScore: number; // 0 to 100%
  annualMaintenanceCost: number; // in INR (e.g. 480000)
  facilities: {
    electricity: boolean;
    internet: boolean;
    computers: number;
    projector: boolean;
    airConditioned: boolean;
    wheelchairAccessible: boolean;
    powerBackup: boolean;
    drinkingWater: boolean;
    parkingSpaces: number;
    audioSystem: boolean;
  };
  emergencySuitability: {
    isShelterReady: boolean;
    hasMedicalPoints: boolean;
    maxEmergencyCapacity: number;
    helipadAccessible: boolean;
    waterStorageLiters: number;
  };
  upcomingAvailability: {
    nextIdleSlot: string;
    predictedIdleHoursNext48h: number;
    confidenceScore: number;
  };
  utilizationHistory: { day: string; utilization: number }[];
  contactOfficer: {
    name: string;
    designation: string;
    phone: string;
  };
  imageUrl: string;
  aiRecommendation: string;
}

export interface AllocationRequest {
  id: string;
  title: string;
  organization: string;
  department: string;
  purpose: string;
  peopleCount: number;
  targetDate: string;
  timeSlot: string;
  durationHours: number;
  district: string;
  requiredFacilities: string[];
  accessibilityNeeded: boolean;
  priorityLevel: 'Standard Community' | 'Skill & Education' | 'Govt Inter-Departmental' | 'Urgent / Disaster Preparedness';
  status: 'Pending Analysis' | 'AI Recommended' | 'Allocated' | 'Recalled' | 'Rejected';
  allocatedAssetId?: string;
  matchScore?: number;
  impactScore?: number;
}

export interface AIMatchResult {
  asset: PublicAsset;
  matchScore: number;
  distanceKm: number;
  breakdown: {
    distanceScore: number;
    capacityScore: number;
    facilityScore: number;
    availabilityScore: number;
    lowConflictScore: number;
    publicImpactScore: number;
  };
  reasons: string[];
}

export type PriorityTier = 1 | 2 | 3 | 4 | 5;

export interface AllocationFacilities {
  computers?: boolean;
  projector?: boolean;
  airConditioned?: boolean;
  wheelchairAccessible?: boolean;
  powerBackup?: boolean;
  audioSystem?: boolean;
  internet?: boolean;
  drinkingWater?: boolean;
  parkingSpaces?: number;
}

export interface AllocationRecord {
  allocationId: string;
  resourceId: string;
  resourceName: string;
  requesterPurpose: string;
  organization?: string;
  department: string;
  peopleCount: number;
  date: string;
  startTime: string; // e.g. "10:00 AM"
  endTime?: string; // e.g. "02:00 PM"
  duration: number; // in hours
  location: string;
  district: string;
  requiredFacilities: AllocationFacilities;
  accessibilityRequirements: boolean;
  priorityLevel: PriorityTier;
  priorityLabel: string;
  allocationStatus: 'Active' | 'Reallocated' | 'Recalled' | 'Completed';
  createdAt: string;
  originalMatchScore: number;
  // Reallocation tracking
  previousResourceId?: string;
  previousResourceName?: string;
  reallocationReason?: string;
  reallocatedAt?: string;
  replacementMatchScore?: number;
}

export interface IncomingPriorityRequest {
  id: string;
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
  priorityLevel: PriorityTier;
  priorityLabel: string;
  targetResourceId?: string; // If targeting a specific venue or open search
}

export interface ReallocationHistoryItem {
  id: string;
  originalResourceId: string;
  originalResourceName: string;
  replacementResourceId: string;
  replacementResourceName: string;
  displacedPurpose: string;
  incomingPurpose: string;
  reason: string;
  priorityDifference: string;
  date: string;
  time: string;
  replacementMatchScore: number;
  status: 'Reallocated' | 'Manually Overridden' | 'Pending Review';
  reallocatedAt: string;
}

export interface RecallScenario {
  id: string;
  title: string;
  currentBooking: {
    assetName: string;
    assetId: string;
    event: string;
    department: string;
    time: string;
    attendees: number;
    priority: string;
  };
  incomingHighPriority: {
    requestor: string;
    event: string;
    urgency: string;
    time: string;
    reason: string;
    authorizedBy: string;
  };
  suggestedAlternative: {
    asset: PublicAsset;
    matchScore: number;
    distanceDiffKm: number;
    additionalBenefits: string[];
  };
  step: number;
  status: 'initial' | 'analyzing' | 'recalled' | 'reallocated' | 'completed';
}

export interface DemandZone {
  id: string;
  wardName: string;
  district: string;
  category: 'Digital Training' | 'Skill Development' | 'Community Events' | 'Healthcare Programs' | 'Sports Facilities' | 'Education' | 'Emergency Shelter';
  demandLevel: 'High Demand' | 'Medium Demand' | 'Low Demand';
  activeRequests: number;
  availableCapacity: number;
  deficit: number;
  aiInsight: string;
  recommendedAction: string;
  coordinates: { x: number; y: number };
}

export interface ActivityNotification {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type: 'allocation' | 'recall' | 'idle_alert' | 'emergency' | 'sharing';
  assetName?: string;
}

export interface PolicyGuardrail {
  id: string;
  name: string;
  tagline: string;
  scope: 'national_macro' | 'live_registered_grid';
  activatedAt: string;
  activatedBy: string;
  status: 'Active' | 'Disabled';
  levers: {
    schoolActivationRate: number; // in %
    sharingCompliance: number; // in %
    skillPriorityWeight: number; // in %
    weekendFactor: number; // in %
    caretakerIncentive: number; // ₹ per facility/month
  };
  impactSummary: {
    targetAssetsCount: number;
    projectedUtilizationGainPercent: number;
    projectedIdleCostSavedLakhs: number;
    unlockedCapacityHours: number;
    keyDirective: string;
  };
}

import {
  PublicAsset,
  AllocationRecord,
  ReallocationHistoryItem,
  ActivityNotification,
} from '../types';

export interface ParsedRequirementResult {
  purpose: string;
  peopleCount: number | null;
  location: string | null;
  date: string | null;
  startTime: string | null;
  durationHours: number | null;
  requiredFacilities: {
    computers: boolean;
    projector: boolean;
    airConditioned: boolean;
    wheelchairAccessible: boolean;
    powerBackup: boolean;
  };
  accessibilityRequired: boolean;
  priorityLevel: 'Standard Community' | 'Skill & Education' | 'Govt Inter-Departmental' | 'Urgent / Disaster Preparedness';
  missingFields: string[];
  friendlyExplanation: string;
}

export interface GeminiStatus {
  configured: boolean;
  model: string;
  message: string;
}

export interface AssistantChatResponse {
  success: boolean;
  reply?: string;
  suggestedAssetId?: string;
  error?: string;
  code?: string;
}

export interface SampadaLiveContext {
  timestamp: string;
  isEmergencyActive: boolean;
  currentPage: string;
  availableAssetsCount: number;
  totalAssetsCount: number;
  idleAssets: Array<{
    id: string;
    name: string;
    district: string;
    type: string;
    capacity: number;
    idleScore: number;
    utilizationScore: number;
    facilities: Record<string, any>;
  }>;
  reservedAssets: Array<{
    id: string;
    name: string;
    district: string;
    status: string;
  }>;
  allAssetsSummary: Array<{
    id: string;
    name: string;
    district: string;
    type: string;
    capacity: number;
    status: string;
    idleScore: number;
    utilizationScore: number;
  }>;
  activeAllocations: Array<{
    allocationId: string;
    resourceName: string;
    purpose: string;
    department: string;
    peopleCount: number;
    date: string;
    status: string;
  }>;
  recentReallocations: Array<{
    id: string;
    originalResourceName: string;
    replacementResourceName: string;
    reason: string;
    reallocatedAt: string;
  }>;
  recentActivity: Array<{
    title: string;
    time: string;
    type: string;
  }>;
}

/**
 * Builds safe structured context summary containing relevant facts from live SAMPADA state.
 * Prevents hallucinations by providing the model with real live ground truth.
 */
export function buildLiveContextSummary(data: {
  assets: PublicAsset[];
  allocations: AllocationRecord[];
  reallocationHistory: ReallocationHistoryItem[];
  activityFeed: ActivityNotification[];
  isEmergencyActive: boolean;
  currentPage: string;
}): SampadaLiveContext {
  const {
    assets,
    allocations,
    reallocationHistory,
    activityFeed,
    isEmergencyActive,
    currentPage,
  } = data;

  const idleAssets = assets
    .filter((a) => a.status === 'Idle' || a.idleScore >= 75)
    .map((a) => ({
      id: a.id,
      name: a.name,
      district: a.district,
      type: a.type,
      capacity: a.capacity,
      idleScore: a.idleScore,
      utilizationScore: a.utilizationScore,
      facilities: a.facilities,
    }));

  const reservedAssets = assets
    .filter((a) => a.status === 'Reserved' || a.status === 'Emergency Reserved')
    .map((a) => ({
      id: a.id,
      name: a.name,
      district: a.district,
      status: a.status,
    }));

  const allAssetsSummary = assets.map((a) => ({
    id: a.id,
    name: a.name,
    district: a.district,
    type: a.type,
    capacity: a.capacity,
    status: a.status,
    idleScore: a.idleScore,
    utilizationScore: a.utilizationScore,
  }));

  const activeAllocations = (allocations || []).slice(0, 10).map((al) => ({
    allocationId: al.allocationId,
    resourceName: al.resourceName,
    purpose: al.requesterPurpose,
    department: al.department,
    peopleCount: al.peopleCount,
    date: al.date,
    status: al.allocationStatus,
  }));

  const recentReallocations = (reallocationHistory || []).slice(0, 5).map((rh) => ({
    id: rh.id,
    originalResourceName: rh.originalResourceName,
    replacementResourceName: rh.replacementResourceName,
    reason: rh.reason,
    reallocatedAt: rh.reallocatedAt,
  }));

  const recentActivity = (activityFeed || []).slice(0, 6).map((af) => ({
    title: af.title,
    time: af.timestamp || (af as any).time || 'Recent',
    type: af.type,
  }));

  return {
    timestamp: new Date().toISOString(),
    isEmergencyActive,
    currentPage,
    availableAssetsCount: assets.filter((a) => a.status === 'Idle' || a.status === 'Active').length,
    totalAssetsCount: assets.length,
    idleAssets,
    reservedAssets,
    allAssetsSummary,
    activeAllocations,
    recentReallocations,
    recentActivity,
  };
}

/**
 * Checks if Gemini API is available and configured on the server.
 */
export async function fetchGeminiStatus(): Promise<GeminiStatus> {
  try {
    const res = await fetch('/api/gemini/status');
    if (!res.ok) {
      return {
        configured: false,
        model: 'gemini-3.8-flash',
        message: 'AI service is currently unavailable. Core SAMPADA decision-support features remain operational.',
      };
    }
    return await res.json();
  } catch {
    return {
      configured: false,
      model: 'gemini-3.8-flash',
      message: 'AI service is currently unavailable. Core SAMPADA decision-support features remain operational.',
    };
  }
}

/**
 * STEP 4 & 5: Natural Language Request Parsing
 * Sends English, Hindi, or Hinglish text to Gemini and gets back strict validated JSON.
 */
export async function parseNaturalLanguageRequest(
  text: string
): Promise<{ success: boolean; data?: ParsedRequirementResult; error?: string; code?: string }> {
  try {
    const res = await fetch('/api/gemini/parse-request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });

    const data = await res.json();
    return data;
  } catch (error: any) {
    return {
      success: false,
      code: 'NETWORK_ERROR',
      error: 'AI service is currently unavailable. Core SAMPADA decision-support features remain operational.',
    };
  }
}

/**
 * STEP 7, 8, 9: AI Assistant Chat
 * Answers user questions strictly using live application context in English, Hindi, or Hinglish.
 */
export async function askAIAssistant(params: {
  message: string;
  history?: Array<{ sender: 'user' | 'assistant'; text: string }>;
  liveContext: SampadaLiveContext;
  language?: string;
}): Promise<AssistantChatResponse> {
  try {
    const res = await fetch('/api/gemini/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    return data;
  } catch (error: any) {
    return {
      success: false,
      code: 'NETWORK_ERROR',
      error: 'AI service is currently unavailable. Core SAMPADA decision-support features remain operational.',
    };
  }
}

/**
 * STEP 10: Explainable AI Recommendation Layer
 * Converts numerical match score and 8-point radar breakdown into a human-friendly narrative.
 */
export async function explainAlgorithmicScore(params: {
  matchResult: any;
  criteria: any;
  language?: 'EN' | 'HI' | 'HING';
}): Promise<{ success: boolean; explanation?: string; error?: string; code?: string }> {
  try {
    const res = await fetch('/api/gemini/explain-recommendation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    return data;
  } catch (error: any) {
    return {
      success: false,
      code: 'NETWORK_ERROR',
      error: 'AI service is currently unavailable. Core SAMPADA decision-support features remain operational.',
    };
  }
}

/**
 * STEP 11: Explain District Demand Pressure with Gemini AI
 * Sends strictly deterministic metrics and generated insights to Gemini for plain-language briefing.
 * Gemini does not modify or calculate any metrics.
 */
export async function explainDistrictDemandPressureClient(params: {
  districtModel: any;
  language?: 'EN' | 'HI' | 'HING';
}): Promise<{ success: boolean; explanation?: string; error?: string; code?: string }> {
  try {
    const res = await fetch('/api/gemini/explain-district', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    return data;
  } catch (error: any) {
    return {
      success: false,
      code: 'NETWORK_ERROR',
      error: 'AI service is currently unavailable. Core SAMPADA decision-support features remain operational.',
    };
  }
}

/**
 * STEP 11: Explain Asset Intelligence & Predictive Utilization with Gemini AI
 * Sends strictly deterministic metrics and calculated risk flags to Gemini for plain-language briefing.
 * Gemini does not modify, override, or calculate any metrics.
 */
export async function explainAssetIntelligenceClient(params: {
  assetIntelligence: any;
  language?: 'EN' | 'HI' | 'HING';
}): Promise<{ success: boolean; explanation?: string; error?: string; code?: string }> {
  try {
    const res = await fetch('/api/gemini/explain-asset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    return data;
  } catch (error: any) {
    return {
      success: false,
      code: 'NETWORK_ERROR',
      error: 'AI service is currently unavailable. Core SAMPADA decision-support features remain operational.',
    };
  }
}

export type PolicyEvidenceClassification =
  | 'LIVE_DATA'
  | 'DERIVED_METRIC'
  | 'SIMULATION_ESTIMATE'
  | 'MACRO_MODEL_ASSUMPTION';

export type PolicyRecommendedAction = 'ENFORCE' | 'PILOT' | 'REVISE' | 'DO_NOT_ENFORCE';

export interface PolicyKeyFinding {
  finding: string;
  evidence: string;
  classification: PolicyEvidenceClassification;
}

export interface PolicyDistrictHighlight {
  district: string;
  impact: string;
  evidence: string;
}

export interface PolicySynthesisResult {
  executiveSummary: string;
  policyObjective: string;
  recommendedAction: PolicyRecommendedAction;
  confidence: number;
  keyFindings: PolicyKeyFinding[];
  benefits: string[];
  tradeoffs: string[];
  risks: string[];
  districtHighlights: PolicyDistrictHighlight[];
  implementationSteps: string[];
  governanceNotes: string[];
}

/**
 * WHAT-IF PHASE 3: Client method for Gemini Policy Synthesis & Executive Intelligence.
 * Passes deterministic simulation context to the server-side Gemini endpoint.
 * Fallback handled gracefully if offline or unconfigured.
 */
export async function synthesizePolicySimulationClient(params: {
  simulationContext: Record<string, any>;
  userQuestion?: string;
  language?: 'EN' | 'HI' | 'HING';
}): Promise<{
  success: boolean;
  data?: PolicySynthesisResult;
  error?: string;
  code?: string;
}> {
  try {
    const res = await fetch('/api/gemini/policy-synthesis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    return data;
  } catch (error: any) {
    return {
      success: false,
      code: 'NETWORK_ERROR',
      error: 'AI Policy Synthesis temporarily unavailable. Deterministic simulation results remain available.',
    };
  }
}



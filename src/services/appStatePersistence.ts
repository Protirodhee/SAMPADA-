import {
  PublicAsset,
  AllocationRecord,
  ReallocationHistoryItem,
  ActivityNotification,
  PolicyGuardrail,
} from '../types';
import {
  INITIAL_ASSETS,
  INITIAL_ALLOCATIONS,
  INITIAL_REALLOCATION_HISTORY,
  INITIAL_ACTIVITY_FEED,
  DEMO_NOTIFICATIONS,
} from '../data/mockData';

export const STORAGE_VERSION = 'SAMPADA_V2';
export const STORAGE_KEY = 'SAMPADA_APP_STATE_V2';
export const STORAGE_PREFIX = 'SAMPADA_';

export interface AppNotificationItem {
  id: string;
  title: string;
  message?: string;
  description?: string;
  time?: string;
  timestamp?: string;
  type: string;
  read?: boolean;
  assetName?: string;
}

export interface PersistedAppState {
  version: string;
  lastSavedAt: number;
  assets: PublicAsset[];
  allocations: AllocationRecord[];
  reallocationHistory: ReallocationHistoryItem[];
  activityFeed: ActivityNotification[];
  notifications: AppNotificationItem[];
  isEmergencyActive: boolean;
  currentPage: string;
  activePolicyGuardrail?: PolicyGuardrail | null;
}

/**
 * Returns a clean initial state matching the default mock data baseline.
 */
export function getInitialAppState(): PersistedAppState {
  return {
    version: STORAGE_VERSION,
    lastSavedAt: Date.now(),
    assets: JSON.parse(JSON.stringify(INITIAL_ASSETS)),
    allocations: JSON.parse(JSON.stringify(INITIAL_ALLOCATIONS)),
    reallocationHistory: JSON.parse(JSON.stringify(INITIAL_REALLOCATION_HISTORY)),
    activityFeed: JSON.parse(JSON.stringify(INITIAL_ACTIVITY_FEED)),
    notifications: JSON.parse(JSON.stringify(DEMO_NOTIFICATIONS)),
    isEmergencyActive: false,
    currentPage: 'overview',
    activePolicyGuardrail: null,
  };
}

/**
 * Validates whether an asset object contains essential required properties.
 */
function isValidAsset(item: unknown): item is PublicAsset {
  if (!item || typeof item !== 'object') return false;
  const a = item as Record<string, unknown>;
  return (
    typeof a.id === 'string' &&
    typeof a.name === 'string' &&
    typeof a.status === 'string' &&
    typeof a.idleScore === 'number' &&
    typeof a.utilizationScore === 'number'
  );
}

/**
 * Validates whether an allocation object contains essential required properties.
 */
function isValidAllocation(item: unknown): item is AllocationRecord {
  if (!item || typeof item !== 'object') return false;
  const a = item as Record<string, unknown>;
  return (
    typeof a.allocationId === 'string' &&
    typeof a.resourceId === 'string' &&
    typeof a.resourceName === 'string' &&
    typeof a.allocationStatus === 'string'
  );
}

/**
 * Validates whether a reallocation history item contains essential properties.
 */
function isValidReallocationHistory(item: unknown): item is ReallocationHistoryItem {
  if (!item || typeof item !== 'object') return false;
  const h = item as Record<string, unknown>;
  return (
    typeof h.id === 'string' &&
    typeof h.originalResourceId === 'string' &&
    typeof h.replacementResourceId === 'string'
  );
}

/**
 * Safely loads persisted prototype state from localStorage.
 * If data is absent, corrupted, or invalid, safely falls back to initial mock data.
 */
export function loadPersistedState(): PersistedAppState {
  const fallback = getInitialAppState();

  // Guard against SSR or sandboxed environments without localStorage
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return fallback;
    }

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      console.warn('[SAMPADA Persistence] Invalid format in storage, returning default mock state.');
      return fallback;
    }

    // Version safety check
    if (parsed.version !== STORAGE_VERSION) {
      console.warn(`[SAMPADA Persistence] Schema version mismatch (${parsed.version} vs ${STORAGE_VERSION}), resetting safely.`);
      return fallback;
    }

    // Field-by-field validation & recovery
    const validAssets =
      Array.isArray(parsed.assets) && parsed.assets.length > 0 && parsed.assets.every(isValidAsset)
        ? (parsed.assets as PublicAsset[])
        : fallback.assets;

    const validAllocations =
      Array.isArray(parsed.allocations) && parsed.allocations.every(isValidAllocation)
        ? (parsed.allocations as AllocationRecord[])
        : fallback.allocations;

    const validReallocations =
      Array.isArray(parsed.reallocationHistory) && parsed.reallocationHistory.every(isValidReallocationHistory)
        ? (parsed.reallocationHistory as ReallocationHistoryItem[])
        : fallback.reallocationHistory;

    const validActivity =
      Array.isArray(parsed.activityFeed) && parsed.activityFeed.length > 0
        ? (parsed.activityFeed as ActivityNotification[])
        : fallback.activityFeed;

    const validNotifications =
      Array.isArray(parsed.notifications)
        ? (parsed.notifications as AppNotificationItem[])
        : fallback.notifications;

    const validEmergency = typeof parsed.isEmergencyActive === 'boolean' ? parsed.isEmergencyActive : false;
    const validCurrentPage = typeof parsed.currentPage === 'string' && parsed.currentPage.trim().length > 0
      ? parsed.currentPage
      : 'overview';

    const validPolicyGuardrail =
      parsed.activePolicyGuardrail && typeof parsed.activePolicyGuardrail === 'object' && parsed.activePolicyGuardrail.id
        ? (parsed.activePolicyGuardrail as PolicyGuardrail)
        : null;

    return {
      version: STORAGE_VERSION,
      lastSavedAt: typeof parsed.lastSavedAt === 'number' ? parsed.lastSavedAt : Date.now(),
      assets: validAssets,
      allocations: validAllocations,
      reallocationHistory: validReallocations,
      activityFeed: validActivity,
      notifications: validNotifications,
      isEmergencyActive: validEmergency,
      currentPage: validCurrentPage,
      activePolicyGuardrail: validPolicyGuardrail,
    };
  } catch (error) {
    console.warn('[SAMPADA Persistence] Error reading persisted state. Safely recovering default mock state.', error);
    return fallback;
  }
}

/**
 * Safely saves current application state into localStorage.
 */
export function savePersistedState(state: {
  assets: PublicAsset[];
  allocations: AllocationRecord[];
  reallocationHistory: ReallocationHistoryItem[];
  activityFeed: ActivityNotification[];
  notifications: any[];
  isEmergencyActive: boolean;
  currentPage: string;
  activePolicyGuardrail?: PolicyGuardrail | null;
}): boolean {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }

  try {
    const payload: PersistedAppState = {
      version: STORAGE_VERSION,
      lastSavedAt: Date.now(),
      assets: state.assets,
      allocations: state.allocations,
      reallocationHistory: state.reallocationHistory,
      activityFeed: state.activityFeed,
      notifications: state.notifications,
      isEmergencyActive: state.isEmergencyActive,
      currentPage: state.currentPage,
      activePolicyGuardrail: state.activePolicyGuardrail || null,
    };

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch (error) {
    console.warn('[SAMPADA Persistence] Failed to serialize or save state to localStorage:', error);
    return false;
  }
}

/**
 * Clears all SAMPADA-specific persisted data from localStorage.
 * Does NOT delete unrelated browser storage.
 */
export function clearPersistedState(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }

  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key && (key === STORAGE_KEY || key.startsWith(STORAGE_PREFIX))) {
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach((k) => window.localStorage.removeItem(k));
    return true;
  } catch (error) {
    console.warn('[SAMPADA Persistence] Failed to clear persisted state:', error);
    return false;
  }
}

/**
 * Checks if prototype state has already been persisted in browser storage.
 */
export function hasPersistedData(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

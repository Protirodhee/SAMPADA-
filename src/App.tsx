import React, { useState, useEffect } from 'react';
import {
  INITIAL_ASSETS,
  INITIAL_ACTIVITY_FEED,
  DEMO_NOTIFICATIONS,
  INITIAL_ALLOCATIONS,
  INITIAL_REALLOCATION_HISTORY,
} from './data/mockData';
import {
  PublicAsset,
  ActivityNotification,
  AllocationRecord,
  ReallocationHistoryItem,
  IncomingPriorityRequest,
  ResourceStatus,
  PolicyGuardrail,
} from './types';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { AssetDigitalTwinModal } from './components/common/AssetDigitalTwinModal';
import { AIAssistantDrawer } from './components/common/AIAssistantDrawer';
import { PublicImpactOptimizerModal } from './components/common/PublicImpactOptimizerModal';
import { ResetDemoModal } from './components/common/ResetDemoModal';
import {
  loadPersistedState,
  savePersistedState,
  clearPersistedState,
  getInitialAppState,
} from './services/appStatePersistence';

// Views
import { OverviewDashboard } from './components/views/OverviewDashboard';
import { ResourceExplorer } from './components/views/ResourceExplorer';
import { AIAllocationEngine } from './components/views/AIAllocationEngine';
import { DynamicRecallView } from './components/views/DynamicRecallView';
import { DemandHeatmapView } from './components/views/DemandHeatmapView';
import { AssetIntelligenceView } from './components/views/AssetIntelligenceView';
import { EmergencyModeView } from './components/views/EmergencyModeView';
import { DepartmentNetworkView } from './components/views/DepartmentNetworkView';
import { AnalyticsView } from './components/views/AnalyticsView';
import { AdministrationView } from './components/views/AdministrationView';
import { WhatIfSimulationView } from './components/views/WhatIfSimulationView';

export default function App() {
  // Load persisted prototype state safely on startup (falls back to INITIAL mock data)
  const [persistedBaseline] = useState(() => loadPersistedState());

  const [currentPage, setCurrentPage] = useState<string>(() => persistedBaseline.currentPage || 'overview');
  const [isEmergencyActive, setIsEmergencyActive] = useState<boolean>(() => persistedBaseline.isEmergencyActive ?? false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  
  // Data State initialized with persisted state (or clean mock data on first run)
  const [assets, setAssets] = useState<PublicAsset[]>(() => persistedBaseline.assets);
  const [activityFeed, setActivityFeed] = useState<ActivityNotification[]>(() => persistedBaseline.activityFeed);
  const [notifications, setNotifications] = useState(() => persistedBaseline.notifications);
  const [allocations, setAllocations] = useState<AllocationRecord[]>(() => persistedBaseline.allocations);
  const [reallocationHistory, setReallocationHistory] = useState<ReallocationHistoryItem[]>(() => persistedBaseline.reallocationHistory);
  const [activePolicyGuardrail, setActivePolicyGuardrail] = useState<PolicyGuardrail | null>(() => persistedBaseline.activePolicyGuardrail || null);

  // Modals & Drawer State (Intentionally transient UI state)
  const [selectedAssetForTwin, setSelectedAssetForTwin] = useState<PublicAsset | null>(null);
  const [preSelectedAssetForAllocation, setPreSelectedAssetForAllocation] = useState<PublicAsset | null>(null);
  const [isAssistantOpen, setIsAssistantOpen] = useState<boolean>(false);
  const [isImpactOptimizerOpen, setIsImpactOptimizerOpen] = useState<boolean>(false);
  const [isResetDemoModalOpen, setIsResetDemoModalOpen] = useState<boolean>(false);

  // Persist master prototype state whenever meaningful data changes
  useEffect(() => {
    savePersistedState({
      assets,
      allocations,
      reallocationHistory,
      activityFeed,
      notifications,
      isEmergencyActive,
      currentPage,
      activePolicyGuardrail,
    });
  }, [assets, allocations, reallocationHistory, activityFeed, notifications, isEmergencyActive, currentPage, activePolicyGuardrail]);

  // Quick navigation handler
  const handleNavigate = (page: string) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Reset Demo Data Handler: clears persisted storage and restores original mock baseline
  const handleConfirmResetDemo = () => {
    clearPersistedState();
    const initial = getInitialAppState();
    setAssets(initial.assets);
    setAllocations(initial.allocations);
    setReallocationHistory(initial.reallocationHistory);
    setActivityFeed(initial.activityFeed);
    setNotifications(initial.notifications);
    setIsEmergencyActive(false);
    setActivePolicyGuardrail(null);
    setCurrentPage('overview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Policy Guardrail Enforce Handler (from What-If Simulation)
  const handleApplyPolicyGuardrail = (guardrail: PolicyGuardrail) => {
    setActivePolicyGuardrail(guardrail);
    setActivityFeed((prev) => [
      {
        id: `ACT-${Date.now()}`,
        timestamp: 'Just now',
        title: `Policy Guardrail Enforced: ${guardrail.name}`,
        description: `Active directive: ${guardrail.tagline}. Strategic weights applied to Resource Matching Engine without mutating operational allocations.`,
        type: 'sharing',
      },
      ...prev,
    ]);
    setNotifications((prev) => [
      {
        id: `NOTIF-${Date.now()}`,
        title: 'Policy Guardrail Active',
        message: `${guardrail.name} is now governing future AI matching calculations.`,
        time: 'Just now',
        type: 'allocation',
        read: false,
      },
      ...prev,
    ]);
  };

  // Policy Guardrail Disable Handler
  const handleDisablePolicyGuardrail = () => {
    const prevName = activePolicyGuardrail?.name || 'Policy Guardrail';
    setActivePolicyGuardrail(null);
    setActivityFeed((prev) => [
      {
        id: `ACT-${Date.now()}`,
        timestamp: 'Just now',
        title: `Policy Guardrail Deactivated`,
        description: `${prevName} disabled. Matching weights restored to standard baseline.`,
        type: 'sharing',
      },
      ...prev,
    ]);
  };

  // Emergency Toggle
  const handleToggleEmergency = () => {
    setIsEmergencyActive((prev) => {
      const next = !prev;
      if (next) {
        // Automatically route to emergency view when activated
        setCurrentPage('emergency');
        // Add activity
        setActivityFeed((old) => [
          {
            id: `ACT-${Date.now()}`,
            timestamp: 'Just now',
            title: 'DISASTER EMERGENCY PROTOCOL ACTIVATED',
            description: 'District Collector invoked statutory emergency priority. 14 public shelters mobilized.',
            type: 'emergency',
          },
          ...old,
        ]);
      }
      return next;
    });
  };

  // Request Allocation from Explorer / Map
  const handleRequestAllocation = (asset: PublicAsset) => {
    setPreSelectedAssetForAllocation(asset);
    setSelectedAssetForTwin(null);
    setCurrentPage('allocation');
  };

  // Allocation created callback
  const handleAllocationCreated = (notice: {
    title: string;
    desc: string;
    assetName: string;
    assetId?: string;
    record?: AllocationRecord;
  }) => {
    const newActivity: ActivityNotification = {
      id: `ACT-${Date.now()}`,
      timestamp: 'Just now',
      title: notice.title,
      description: notice.desc,
      type: 'allocation',
      assetName: notice.assetName,
    };
    setActivityFeed((prev) => [newActivity, ...prev]);

    // Save allocation record to state if provided
    if (notice.record) {
      setAllocations((prev) => [notice.record!, ...prev]);
    }

    // Update asset status and utilization in master asset state
    if (notice.assetId) {
      setAssets((prev) =>
        prev.map((asset) => {
          if (asset.id === notice.assetId) {
            return {
              ...asset,
              status: 'Reserved' as const,
              idleScore: Math.max(10, asset.idleScore - 25),
              utilizationScore: Math.min(95, asset.utilizationScore + 25),
              upcomingAvailability: {
                ...asset.upcomingAvailability,
                nextIdleSlot: 'Allocated for authorized public program',
              },
            };
          }
          return asset;
        })
      );
    }

    // Add to notifications
    setNotifications((prev) => [
      {
        id: `NOTIF-${Date.now()}`,
        title: notice.title,
        message: notice.desc,
        time: 'Just now',
        type: 'allocation',
        read: false,
      },
      ...prev,
    ]);
  };

  // Execute Reallocation Callback from Dynamic Recall
  const handleExecuteReallocation = (params: {
    displacedAllocation: AllocationRecord;
    targetAsset: PublicAsset;
    replacementAsset: PublicAsset;
    incomingRequest: IncomingPriorityRequest;
    replacementMatchScore: number;
  }) => {
    const { displacedAllocation, targetAsset, replacementAsset, incomingRequest, replacementMatchScore } = params;

    // 1. Displaced allocation is shifted to replacement resource (status becomes 'Reallocated')
    const updatedDisplacedAllocation: AllocationRecord = {
      ...displacedAllocation,
      resourceId: replacementAsset.id,
      resourceName: replacementAsset.name,
      location: replacementAsset.location,
      district: replacementAsset.district,
      allocationStatus: 'Reallocated',
      previousResourceId: targetAsset.id,
      previousResourceName: targetAsset.name,
      reallocationReason: `Reallocated to accommodate incoming higher priority: ${incomingRequest.purpose} (${incomingRequest.priorityLabel}).`,
      reallocatedAt: 'Just now',
      replacementMatchScore,
    };

    // 2. Incoming priority request is assigned to target asset
    const newPriorityAllocation: AllocationRecord = {
      allocationId: `ALLOC-${Date.now()}`,
      resourceId: targetAsset.id,
      resourceName: targetAsset.name,
      requesterPurpose: incomingRequest.purpose,
      department: incomingRequest.department,
      organization: incomingRequest.department,
      peopleCount: incomingRequest.peopleCount,
      date: incomingRequest.date,
      startTime: incomingRequest.startTime,
      duration: incomingRequest.duration,
      location: targetAsset.location,
      district: targetAsset.district,
      requiredFacilities: incomingRequest.requiredFacilities,
      accessibilityRequirements: incomingRequest.accessibilityRequirements,
      priorityLevel: incomingRequest.priorityLevel,
      priorityLabel: incomingRequest.priorityLabel,
      allocationStatus: 'Active',
      createdAt: 'Just now',
      originalMatchScore: 98,
    };

    // Update allocations state
    setAllocations((prev) => [
      newPriorityAllocation,
      ...prev.map((a) => (a.allocationId === displacedAllocation.allocationId ? updatedDisplacedAllocation : a)),
    ]);

    // 3. Add to Reallocation History
    const newHistoryItem: ReallocationHistoryItem = {
      id: `REALLOC-${Date.now()}`,
      originalResourceId: targetAsset.id,
      originalResourceName: targetAsset.name,
      replacementResourceId: replacementAsset.id,
      replacementResourceName: replacementAsset.name,
      displacedPurpose: displacedAllocation.requesterPurpose,
      incomingPurpose: incomingRequest.purpose,
      reason: `Priority ${incomingRequest.priorityLabel} superseded ${displacedAllocation.priorityLabel}. Displaced booking seamlessly shifted to ${replacementAsset.name}.`,
      priorityDifference: `+${incomingRequest.priorityLevel - displacedAllocation.priorityLevel} Tiers (Level ${displacedAllocation.priorityLevel} → Level ${incomingRequest.priorityLevel})`,
      date: incomingRequest.date,
      time: `${incomingRequest.startTime} (${incomingRequest.duration}h)`,
      replacementMatchScore,
      status: 'Reallocated',
      reallocatedAt: 'Just now',
    };
    setReallocationHistory((prev) => [newHistoryItem, ...prev]);

    // 4. Update assets status in master asset state
    setAssets((prev) =>
      prev.map((asset) => {
        if (asset.id === targetAsset.id) {
          return {
            ...asset,
            status: incomingRequest.priorityLevel === 5 ? ('Emergency Reserved' as const) : ('Reserved' as const),
            idleScore: Math.max(5, asset.idleScore - 20),
            utilizationScore: Math.min(98, asset.utilizationScore + 20),
            upcomingAvailability: {
              ...asset.upcomingAvailability,
              nextIdleSlot: `Allocated for Priority: ${incomingRequest.purpose}`,
            },
          };
        }
        if (asset.id === replacementAsset.id) {
          return {
            ...asset,
            status: 'Reserved' as const,
            idleScore: Math.max(10, asset.idleScore - 25),
            utilizationScore: Math.min(95, asset.utilizationScore + 25),
            upcomingAvailability: {
              ...asset.upcomingAvailability,
              nextIdleSlot: `Reallocated: ${displacedAllocation.requesterPurpose}`,
            },
          };
        }
        return asset;
      })
    );

    // 5. Update Activity Feed
    const newActivity: ActivityNotification = {
      id: `ACT-${Date.now()}`,
      timestamp: 'Just now',
      title: 'Priority Recall & Reallocation Executed',
      description: `${targetAsset.name} reallocated for "${incomingRequest.purpose}". Displaced session "${displacedAllocation.requesterPurpose}" moved to ${replacementAsset.name} (${replacementMatchScore}% match).`,
      type: 'recall',
      assetName: targetAsset.name,
    };
    setActivityFeed((prev) => [newActivity, ...prev]);

    // 6. Update Notification Tray
    setNotifications((prev) => [
      {
        id: `NOTIF-${Date.now()}`,
        title: 'Priority Reallocation Executed',
        message: `${displacedAllocation.requesterPurpose} shifted to ${replacementAsset.name}. Nodal officers & applicants dispatched.`,
        time: 'Just now',
        type: 'recall',
        read: false,
      },
      ...prev,
    ]);
  };

  // Direct Allocate Free Resource (TEST 4)
  const handleDirectAllocateFreeResource = (params: {
    replacementAsset: PublicAsset;
    incomingRequest: IncomingPriorityRequest;
    matchScore: number;
  }) => {
    const { replacementAsset, incomingRequest, matchScore } = params;

    const newAllocation: AllocationRecord = {
      allocationId: `ALLOC-${Date.now()}`,
      resourceId: replacementAsset.id,
      resourceName: replacementAsset.name,
      requesterPurpose: incomingRequest.purpose,
      department: incomingRequest.department,
      organization: incomingRequest.department,
      peopleCount: incomingRequest.peopleCount,
      date: incomingRequest.date,
      startTime: incomingRequest.startTime,
      duration: incomingRequest.duration,
      location: replacementAsset.location,
      district: replacementAsset.district,
      requiredFacilities: incomingRequest.requiredFacilities,
      accessibilityRequirements: incomingRequest.accessibilityRequirements,
      priorityLevel: incomingRequest.priorityLevel,
      priorityLabel: incomingRequest.priorityLabel,
      allocationStatus: 'Active',
      createdAt: 'Just now',
      originalMatchScore: matchScore,
    };

    setAllocations((prev) => [newAllocation, ...prev]);

    setAssets((prev) =>
      prev.map((asset) => {
        if (asset.id === replacementAsset.id) {
          return {
            ...asset,
            status: incomingRequest.priorityLevel === 5 ? ('Emergency Reserved' as const) : ('Reserved' as const),
            idleScore: Math.max(5, asset.idleScore - 25),
            utilizationScore: Math.min(95, asset.utilizationScore + 25),
            upcomingAvailability: {
              ...asset.upcomingAvailability,
              nextIdleSlot: `Allocated directly: ${incomingRequest.purpose}`,
            },
          };
        }
        return asset;
      })
    );

    setActivityFeed((prev) => [
      {
        id: `ACT-${Date.now()}`,
        timestamp: 'Just now',
        title: 'Direct Allocation Confirmed (Zero Disruption)',
        description: `${replacementAsset.name} directly allocated for "${incomingRequest.purpose}". No existing bookings displaced.`,
        type: 'allocation',
        assetName: replacementAsset.name,
      },
      ...prev,
    ]);

    setNotifications((prev) => [
      {
        id: `NOTIF-${Date.now()}`,
        title: 'Direct Allocation Completed',
        message: `${replacementAsset.name} assigned without recall disruption.`,
        time: 'Just now',
        type: 'allocation',
        read: false,
      },
      ...prev,
    ]);
  };

  const handleNotify = (title: string, desc: string) => {
    setActivityFeed((prev) => [
      {
        id: `ACT-${Date.now()}`,
        timestamp: 'Just now',
        title,
        description: desc,
        type: 'recall',
      },
      ...prev,
    ]);

    setNotifications((prev) => [
      {
        id: `NOTIF-${Date.now()}`,
        title,
        message: desc,
        time: 'Just now',
        type: 'recall',
        read: false,
      },
      ...prev,
    ]);
  };

  const handleUpdateAssetStatus = (assetId: string, newStatus: ResourceStatus) => {
    setAssets((prev) =>
      prev.map((asset) => {
        if (asset.id === assetId) {
          const isIdle = newStatus === 'Idle';
          return {
            ...asset,
            status: newStatus,
            idleScore: isIdle ? 85 : Math.max(10, asset.idleScore - 30),
            utilizationScore: isIdle ? 15 : Math.min(95, asset.utilizationScore + 30),
          };
        }
        return asset;
      })
    );
    setActivityFeed((prev) => [
      {
        id: `ACT-${Date.now()}`,
        timestamp: 'Just now',
        title: `Asset Status Changed: ${newStatus}`,
        description: `Resource status updated in master asset registry.`,
        type: 'idle_alert',
      },
      ...prev,
    ]);
  };

  return (
    <div
      id="sampada-app-root"
      className={`min-h-screen flex flex-col font-sans transition-colors duration-200 ${
        isEmergencyActive ? 'bg-red-50/40 text-slate-900' : 'bg-stone-50 text-slate-900'
      }`}
    >
      {/* Global Header */}
      <Header
        currentPage={currentPage}
        onNavigate={handleNavigate}
        isEmergencyActive={isEmergencyActive}
        onToggleEmergency={handleToggleEmergency}
        notifications={notifications}
        onOpenImpactOptimizer={() => setIsImpactOptimizerOpen(true)}
        onToggleAssistant={() => setIsAssistantOpen((prev) => !prev)}
        onOpenResetDemoModal={() => setIsResetDemoModalOpen(true)}
      />

      {/* Main App Body with Sidebar & Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Collapsible Sidebar */}
        <Sidebar
          currentPage={currentPage}
          onNavigate={handleNavigate}
          isEmergencyActive={isEmergencyActive}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          onOpenImpactOptimizer={() => setIsImpactOptimizerOpen(true)}
          onOpenResetDemoModal={() => setIsResetDemoModalOpen(true)}
        />

        {/* Dynamic Main View Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {currentPage === 'overview' && (
            <OverviewDashboard
              assets={assets}
              activityFeed={activityFeed}
              onSelectAsset={(asset) => setSelectedAssetForTwin(asset)}
              onNavigate={handleNavigate}
              allocations={allocations}
            />
          )}

          {currentPage === 'simulation' && (
            <WhatIfSimulationView
              assets={assets}
              allocations={allocations}
              reallocationHistory={reallocationHistory}
              activityFeed={activityFeed}
              isEmergencyActive={isEmergencyActive}
              activePolicyGuardrail={activePolicyGuardrail}
              onApplyPolicyGuardrail={handleApplyPolicyGuardrail}
              onDisablePolicyGuardrail={handleDisablePolicyGuardrail}
              onNavigate={handleNavigate}
            />
          )}

          {currentPage === 'explorer' && (
            <ResourceExplorer
              assets={assets}
              onSelectAsset={(asset) => setSelectedAssetForTwin(asset)}
              onRequestAllocation={handleRequestAllocation}
            />
          )}

          {currentPage === 'allocation' && (
            <AIAllocationEngine
              assets={assets}
              preSelectedAsset={preSelectedAssetForAllocation}
              activePolicyGuardrail={activePolicyGuardrail}
              onSelectAssetForDigitalTwin={(asset) => setSelectedAssetForTwin(asset)}
              onAllocationCreated={handleAllocationCreated}
            />
          )}

          {currentPage === 'recall' && (
            <DynamicRecallView
              assets={assets}
              allocations={allocations}
              reallocationHistory={reallocationHistory}
              onExecuteReallocation={handleExecuteReallocation}
              onDirectAllocateFreeResource={handleDirectAllocateFreeResource}
              onNotify={handleNotify}
              onSelectAssetForDigitalTwin={(asset) => setSelectedAssetForTwin(asset)}
            />
          )}

          {(currentPage === 'demand' || currentPage === 'heatmap') && (
            <DemandHeatmapView
              assets={assets}
              allocations={allocations}
              reallocationHistory={reallocationHistory}
              activityFeed={activityFeed}
              isEmergencyActive={isEmergencyActive}
              onSelectAssetForTwin={(asset) => setSelectedAssetForTwin(asset)}
              onRequestAllocation={handleRequestAllocation}
              onNavigate={handleNavigate}
              onUpdateAssetStatus={handleUpdateAssetStatus}
            />
          )}

          {currentPage === 'intelligence' && (
            <AssetIntelligenceView
              assets={assets}
              allocations={allocations}
              reallocationHistory={reallocationHistory}
              activityFeed={activityFeed}
              isEmergencyActive={isEmergencyActive}
              onSelectAsset={(asset) => setSelectedAssetForTwin(asset)}
              onRequestAllocation={handleRequestAllocation}
              onUpdateAssetStatus={handleUpdateAssetStatus}
              onNavigate={handleNavigate}
            />
          )}

          {currentPage === 'emergency' && (
            <EmergencyModeView
              assets={assets}
              isEmergencyActive={isEmergencyActive}
              onToggleEmergency={handleToggleEmergency}
              onSelectAsset={(asset) => setSelectedAssetForTwin(asset)}
            />
          )}

          {currentPage === 'network' && (
            <DepartmentNetworkView assets={assets} allocations={allocations} />
          )}

          {currentPage === 'analytics' && (
            <AnalyticsView assets={assets} allocations={allocations} />
          )}

          {currentPage === 'admin' && (
            <AdministrationView assets={assets} allocations={allocations} />
          )}
        </main>
      </div>

      {/* Common Modals & Drawers */}
      <AssetDigitalTwinModal
        asset={selectedAssetForTwin}
        assets={assets}
        allocations={allocations}
        reallocationHistory={reallocationHistory}
        activityFeed={activityFeed}
        isEmergencyActive={isEmergencyActive}
        onClose={() => setSelectedAssetForTwin(null)}
        onRequestAllocation={(asset) => handleRequestAllocation(asset)}
        onUpdateAssetStatus={handleUpdateAssetStatus}
      />

      <AIAssistantDrawer
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        onNavigate={handleNavigate}
        onSelectAsset={(asset) => setSelectedAssetForTwin(asset)}
        onSelectAssetForAllocation={(asset) => handleRequestAllocation(asset)}
        assets={assets}
        allocations={allocations}
        reallocationHistory={reallocationHistory}
        activityFeed={activityFeed}
        isEmergencyActive={isEmergencyActive}
        currentPage={currentPage}
      />

      <PublicImpactOptimizerModal
        isOpen={isImpactOptimizerOpen}
        onClose={() => setIsImpactOptimizerOpen(false)}
      />

      <ResetDemoModal
        isOpen={isResetDemoModalOpen}
        onClose={() => setIsResetDemoModalOpen(false)}
        onConfirmReset={handleConfirmResetDemo}
      />
    </div>
  );
}

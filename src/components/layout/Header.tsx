import React, { useState } from 'react';
import {
  Search,
  Bell,
  Sparkles,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  X,
  Radio,
  SlidersHorizontal,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import sampadaLogo from '../../assets/sampada-logo.svg';
import { ActivityNotification } from '../../types';

interface HeaderProps {
  currentPage?: string;
  onNavigate?: (page: string) => void;
  onSelectPage?: (page: string) => void;
  emergencyMode?: boolean;
  isEmergencyActive?: boolean;
  onToggleEmergencyMode?: () => void;
  onToggleEmergency?: () => void;
  onOpenAIAssistant?: () => void;
  onToggleAssistant?: () => void;
  notifications: any[];
  onSearchQuery?: (query: string) => void;
  onOpenOptimizerModal?: () => void;
  onOpenImpactOptimizer?: () => void;
  onOpenResetDemoModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPage = 'overview',
  onNavigate,
  onSelectPage,
  emergencyMode = false,
  isEmergencyActive = false,
  onToggleEmergencyMode,
  onToggleEmergency,
  onOpenAIAssistant,
  onToggleAssistant,
  notifications,
  onSearchQuery,
  onOpenOptimizerModal,
  onOpenImpactOptimizer,
  onOpenResetDemoModal,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchInput, setSearchInput] = useState('');

  const handleNav = onNavigate || onSelectPage || (() => {});
  const isEmergency = emergencyMode || isEmergencyActive;
  const toggleEmergency = onToggleEmergency || onToggleEmergencyMode || (() => {});
  const openAssistant = onToggleAssistant || onOpenAIAssistant || (() => {});
  const openOptimizer = onOpenImpactOptimizer || onOpenOptimizerModal;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearchQuery && searchInput.trim()) {
      onSearchQuery(searchInput);
      handleNav('explorer');
    }
  };

  return (
    <header
      id="sampada-global-header"
      className={`sticky top-0 z-30 transition-colors duration-200 border-b ${
        isEmergency
          ? 'bg-red-50 border-red-200'
          : 'bg-white border-stone-200'
      }`}
    >
      <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Branding & National Administrative Tag */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            id="brand-logo-container"
            onClick={() => handleNav('overview')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <img
              id="sampada-logo-img"
              src={sampadaLogo}
              alt="SAMPADA"
              className="w-9 h-9 object-contain rounded-md shadow-xs shrink-0"
              referrerPolicy="no-referrer"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-base tracking-tight text-slate-900">
                  SAMPADA
                </span>
                <span className="hidden sm:inline-flex px-1.5 py-0.5 rounded text-[10px] font-semibold bg-stone-100 text-slate-700 border border-stone-200">
                  Government of India
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block truncate max-w-xs font-normal">
                National Public Infrastructure Management
              </p>
            </div>
          </div>
        </div>

        {/* Center: Status & Search */}
        <div className="flex-1 max-w-2xl hidden md:flex items-center justify-center gap-3 px-2">
          <div className="hidden lg:flex items-center gap-2 text-xs shrink-0">
            <span className="flex items-center gap-1.5 font-medium text-emerald-700 bg-emerald-50 px-2 py-1 rounded border border-emerald-200 text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
              SYSTEM STATUS • Operational
            </span>
            <span className="text-slate-600 font-mono text-[11px] bg-stone-50 border border-stone-200 px-2 py-1 rounded">
              42 Registered Assets
            </span>
          </div>

          <div className="flex-1 max-w-sm">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="global-search-input"
                type="text"
                placeholder="Search registry..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full pl-8 pr-16 py-1 text-xs rounded-md bg-stone-50 border border-stone-300 text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-amber-600 transition-colors"
              />
              <button
                type="submit"
                className="absolute right-1 top-1/2 -translate-y-1/2 px-2 py-0.5 text-[10px] bg-white hover:bg-stone-100 text-slate-700 font-medium rounded border border-stone-200 transition-colors cursor-pointer"
              >
                Search
              </button>
            </form>
          </div>
        </div>

        {/* Right: Secondary Tools, Emergency Access, Notifications, Nodal Administrator */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Secondary Controls: Policy Simulator & Decision Support */}
          <div className="hidden xl:flex items-center gap-1 pr-1 border-r border-stone-200">
            <button
              id="btn-header-whatif-simulator"
              onClick={() => handleNav('simulation')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                currentPage === 'simulation'
                  ? 'bg-stone-800 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-stone-100 border border-transparent hover:border-stone-200'
              }`}
              title="Policy Simulator"
            >
              <SlidersHorizontal className="w-3 h-3 text-slate-500" />
              <span>Policy Simulator</span>
            </button>

            <button
              id="btn-header-ai-assistant"
              onClick={openAssistant}
              className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium text-slate-600 hover:text-slate-900 hover:bg-stone-100 border border-transparent hover:border-stone-200 transition-colors cursor-pointer"
              title="Decision Support Assistant"
            >
              <Sparkles className="w-3 h-3 text-amber-600" />
              <span>Decision Support</span>
            </button>

            {onOpenResetDemoModal && (
              <button
                id="btn-header-reset-demo"
                onClick={onOpenResetDemoModal}
                title="Reset Demo Data to Initial State"
                className="inline-flex items-center p-1 rounded text-slate-500 hover:text-slate-800 hover:bg-stone-100 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Emergency Access Control */}
          <button
            id="btn-emergency-toggle"
            onClick={toggleEmergency}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              isEmergency
                ? 'bg-red-700 hover:bg-red-800 text-white'
                : 'bg-white text-slate-700 border border-stone-300 hover:border-red-300 hover:text-red-700 hover:bg-red-50/50'
            }`}
            title={isEmergency ? 'Deactivate Emergency Protocol' : 'Activate Emergency Protocol'}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-current" />
            <span className="font-semibold text-[11px]">
              {isEmergency ? 'EMERGENCY PROTOCOL' : 'Emergency Access'}
            </span>
          </button>

          {/* Notifications Trigger */}
          <div className="relative">
            <button
              id="btn-notifications-trigger"
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-1.5 sm:p-2 rounded-md text-slate-600 hover:text-slate-900 bg-white hover:bg-stone-50 border border-stone-300 transition-colors"
              title="System Alerts & Activity"
            >
              <Bell className="w-4 h-4" />
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {notifications.length}
                </span>
              )}
            </button>

            {/* Notification Dropdown Panel */}
            {showNotifications && (
              <div
                id="notifications-dropdown-menu"
                className="absolute right-0 mt-2 w-80 sm:w-96 rounded-lg bg-white border border-stone-200 shadow-xl p-4 z-50 text-slate-900"
              >
                <div className="flex items-center justify-between pb-3 border-b border-stone-200">
                  <div className="flex items-center gap-2">
                    <Radio className="w-4 h-4 text-emerald-600" />
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                      Operational Activity Feed
                    </h4>
                  </div>
                  <button
                    onClick={() => setShowNotifications(false)}
                    className="p-1 rounded text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-3 space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {notifications.map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-md bg-stone-50 border border-stone-200 hover:border-stone-300 transition-colors text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-slate-800">
                          {item.title}
                        </span>
                        <span className="text-[10px] text-slate-500 shrink-0">
                          {item.timestamp || item.time}
                        </span>
                      </div>
                      <p className="text-slate-600 mt-1 leading-relaxed text-[11px]">
                        {item.description || item.message}
                      </p>
                      {item.assetName && (
                        <div className="mt-1.5 flex items-center gap-1 text-[10px] text-amber-700 font-medium">
                          <span>Asset: {item.assetName}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-3 pt-2 border-t border-stone-200 flex justify-between items-center text-[11px]">
                  <span className="text-slate-500">Live Pilot Monitored</span>
                  <button
                    onClick={() => {
                      setShowNotifications(false);
                      onSelectPage?.('overview');
                    }}
                    className="text-amber-700 hover:underline font-medium flex items-center gap-1"
                  >
                    View activity stream <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Badge */}
          <div
            id="user-profile-badge"
            className="flex items-center gap-2.5 pl-2 sm:pl-3 border-l border-stone-200"
          >
            <div className="w-8 h-8 rounded-md bg-stone-100 border border-stone-300 flex items-center justify-center text-slate-800 font-bold text-xs font-mono">
              GOI
            </div>
            <div className="hidden lg:block text-left">
              <div className="text-xs font-semibold text-slate-800 leading-tight">
                Nodal Administrator
              </div>
              <div className="text-[10px] text-slate-500">Ministry of MoHUA & MeitY</div>
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Global Banner when active */}
      {isEmergency && (
        <div className="bg-red-700 text-white px-4 py-1.5 text-xs font-medium flex items-center justify-center gap-2 tracking-wide border-t border-red-800">
          <AlertTriangle className="w-4 h-4 text-white" />
          <span>
            EMERGENCY OPERATIONS ACTIVE: Priority allocation rules are currently enforced across the pilot network.
          </span>
          <button
            onClick={() => handleNav('emergency')}
            className="underline ml-2 hover:text-amber-200 font-semibold"
          >
            Inspect Staging & Capacity &rarr;
          </button>
        </div>
      )}
    </header>
  );
};

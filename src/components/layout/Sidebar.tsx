import React from 'react';
import {
  LayoutDashboard,
  Compass,
  Calendar,
  RefreshCw,
  Flame,
  Activity,
  AlertOctagon,
  Network,
  BarChart3,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  RotateCcw,
  Clock,
  TrendingUp,
  MapPin,
  AlertTriangle,
  Building,
} from 'lucide-react';

interface SidebarProps {
  currentPage: string;
  onSelectPage?: (page: string) => void;
  onNavigate?: (page: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  emergencyMode?: boolean;
  isEmergencyActive?: boolean;
  onOpenImpactOptimizer?: () => void;
  onOpenResetDemoModal?: () => void;
}

interface NavSection {
  title: string;
  items: {
    id: string;
    label: string;
    icon: any;
    badge?: string;
    isEmergency?: boolean;
  }[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onSelectPage,
  onNavigate,
  collapsed,
  onToggleCollapse,
  emergencyMode = false,
  isEmergencyActive = false,
  onOpenResetDemoModal,
}) => {
  const handleNav = onNavigate || onSelectPage || (() => {});
  const isEmergency = emergencyMode || isEmergencyActive;

  const navSections: NavSection[] = [
    {
      title: 'OPERATIONS',
      items: [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'explorer', label: 'Asset Registry', icon: Compass, badge: '42' },
        { id: 'allocation', label: 'Allocations', icon: Calendar },
        { id: 'availability', label: 'Availability', icon: Clock },
        { id: 'utilization', label: 'Utilization', icon: TrendingUp },
      ],
    },
    {
      title: 'PLANNING',
      items: [
        { id: 'demand', label: 'Demand Intelligence', icon: Flame },
        { id: 'gaps', label: 'Infrastructure Gaps', icon: AlertTriangle },
        { id: 'spatial', label: 'Spatial Planning', icon: MapPin },
      ],
    },
    {
      title: 'GOVERNANCE',
      items: [
        { id: 'recall', label: 'Reallocation', icon: RefreshCw },
        { id: 'emergency', label: 'Emergency Operations', icon: AlertOctagon, isEmergency: true },
        { id: 'network', label: 'Department Network', icon: Network },
        { id: 'admin', label: 'Administration & Audit', icon: ShieldCheck },
      ],
    },
    {
      title: 'ANALYSIS',
      items: [
        { id: 'intelligence', label: 'Asset Intelligence', icon: Activity },
        { id: 'simulation', label: 'Policy Simulation', icon: SlidersHorizontal, badge: 'Workbench' },
        { id: 'analytics', label: 'Executive Brief', icon: BarChart3 },
      ],
    },
  ];

  // Route resolver helper to map sub-navigation to authoritative app routes
  const resolveTargetRoute = (itemId: string): string => {
    switch (itemId) {
      case 'availability':
        return 'explorer';
      case 'utilization':
        return 'intelligence';
      case 'gaps':
        return 'demand';
      case 'spatial':
        return 'heatmap';
      default:
        return itemId;
    }
  };

  const isItemActive = (itemId: string): boolean => {
    if (currentPage === itemId) return true;
    if (itemId === 'demand' && (currentPage === 'demand' || currentPage === 'heatmap')) return true;
    if (itemId === 'spatial' && currentPage === 'heatmap') return true;
    if (itemId === 'availability' && currentPage === 'explorer') return false; // keep explorer active if selected
    return false;
  };

  return (
    <aside
      id="sampada-sidebar"
      className={`relative z-20 flex flex-col border-r transition-all duration-200 select-none ${
        isEmergency
          ? 'bg-red-50/40 border-red-200 text-slate-800'
          : 'bg-white border-stone-200 text-slate-800'
      } ${collapsed ? 'w-16' : 'w-64'}`}
    >
      {/* Sidebar Top / Toggle */}
      <div className="flex items-center justify-between p-3.5 border-b border-stone-200">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <Building className="w-4 h-4 text-amber-700" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
              Operations Hub
            </span>
          </div>
        )}
        <button
          id="btn-sidebar-collapse"
          onClick={onToggleCollapse}
          className="p-1.5 rounded text-slate-500 hover:text-slate-900 hover:bg-stone-100 transition-colors mx-auto"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 py-2 px-2 overflow-y-auto space-y-4">
        {navSections.map((section) => (
          <div key={section.title} className="space-y-0.5">
            {!collapsed && (
              <div className="text-[10px] font-bold text-slate-600 tracking-wider uppercase px-2.5 pt-1 pb-0.5">
                {section.title}
              </div>
            )}

            {section.items.map((item) => {
              const Icon = item.icon;
              const active = isItemActive(item.id);
              const isEmergencyItem = item.isEmergency;

              return (
                <button
                  key={item.id}
                  id={`nav-item-${item.id}`}
                  onClick={() => handleNav(resolveTargetRoute(item.id))}
                  title={item.label}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors relative group text-left ${
                    active
                      ? isEmergencyItem
                        ? 'bg-red-100 text-red-900 font-semibold border-l-2 border-red-600 rounded-l-none'
                        : 'bg-amber-50 text-amber-900 font-semibold border-l-2 border-amber-600 rounded-l-none'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-stone-100'
                  }`}
                >
                  <div className="relative shrink-0">
                    <Icon
                      className={`w-4 h-4 ${
                        active
                          ? isEmergencyItem
                            ? 'text-red-700'
                            : 'text-amber-700'
                          : isEmergencyItem
                          ? 'text-red-600'
                          : 'text-slate-500 group-hover:text-slate-800'
                      }`}
                    />
                  </div>

                  {!collapsed && (
                    <div className="flex-1 flex items-center justify-between truncate">
                      <span className="truncate">{item.label}</span>
                      {item.badge && (
                        <span
                          className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-medium tracking-wide uppercase ${
                            active
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : 'bg-stone-100 text-slate-600 border border-stone-200'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Reset Demo Data Action */}
      {onOpenResetDemoModal && (
        <div className="px-2 pb-2">
          <button
            id="btn-sidebar-reset-demo"
            onClick={onOpenResetDemoModal}
            className={`w-full flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[11px] font-medium transition-colors group ${
              collapsed
                ? 'px-1 text-slate-500 hover:text-amber-700 hover:bg-stone-100'
                : 'px-2 text-slate-600 hover:text-slate-900 bg-stone-50 hover:bg-stone-100 border border-stone-200'
            }`}
            title="Reset demo data to initial prototype state"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-700 shrink-0 transition-colors" />
            {!collapsed && <span className="truncate">Reset Demo Data</span>}
          </button>
        </div>
      )}

      {/* Sidebar Footer Info */}
      <div className="p-3 border-t border-stone-200 text-[11px] text-slate-500 bg-stone-50/60">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-mono text-[10px] text-emerald-700 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            {!collapsed ? 'Network Active' : ''}
          </span>
          {!collapsed && (
            <span className="text-[10px] text-slate-500 font-mono">
              42 ASSETS
            </span>
          )}
        </div>
      </div>
    </aside>
  );
};

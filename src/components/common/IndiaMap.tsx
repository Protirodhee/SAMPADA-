import React, { useState, useMemo } from 'react';
import {
  MapPin,
  Flame,
  Layers,
  Building,
  Maximize2,
  CheckCircle2,
  Info,
  Filter,
  X,
} from 'lucide-react';
import { PublicAsset, ResourceType } from '../../types';

interface IndiaMapProps {
  assets: PublicAsset[];
  onSelectAsset: (asset: PublicAsset) => void;
  selectedAssetId?: string;
  selectedAsset?: PublicAsset | null;
  showHeatmapToggle?: boolean;
}

export const IndiaMap: React.FC<IndiaMapProps> = ({
  assets,
  onSelectAsset,
  selectedAssetId,
  selectedAsset,
  showHeatmapToggle = true,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [districtFilter, setDistrictFilter] = useState<string>('All');
  const [heatmapMode, setHeatmapMode] = useState<boolean>(false);
  const [hoveredAsset, setHoveredAsset] = useState<PublicAsset | null>(null);

  const categories = [
    'All',
    'Computer Lab',
    'Community Hall',
    'Panchayat Bhavan',
    'Government School',
    'Sports Ground',
    'Training Centre',
  ];

  const districts = useMemo(() => {
    const list = Array.from(new Set(assets.map((a) => a.district).filter(Boolean)));
    return ['All', ...list];
  }, [assets]);

  const effectiveSelectedId = selectedAssetId || selectedAsset?.id;

  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      const matchesCat = categoryFilter === 'All' || asset.type === categoryFilter;
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'In Use' && (asset.status === 'Active' || asset.status === 'Occupied')) ||
        (statusFilter === 'Available' && asset.status === 'Idle') ||
        (statusFilter === 'Emergency Reserved' && asset.status === 'Emergency Reserved') ||
        (statusFilter === 'Maintenance' && asset.status === 'Maintenance');
      const matchesDist = districtFilter === 'All' || asset.district === districtFilter;
      return matchesCat && matchesStatus && matchesDist;
    });
  }, [assets, categoryFilter, statusFilter, districtFilter]);

  const getMarkerColor = (asset: PublicAsset) => {
    if (heatmapMode) {
      if (asset.idleScore > 70) return '#059669'; // High idle opportunity
      if (asset.idleScore > 35) return '#d97706'; // Moderate
      return '#dc2626'; // Saturated / Low idle
    }
    switch (asset.status) {
      case 'Active':
      case 'Occupied':
        return '#d97706'; // In Use (Amber)
      case 'Idle':
        return '#059669'; // Available (Emerald)
      case 'Emergency Reserved':
        return '#dc2626'; // Emergency Reserved (Red)
      case 'Reserved':
        return '#4f46e5'; // Reserved (Indigo)
      default:
        return '#2563eb';
    }
  };

  const activeInspectAsset =
    hoveredAsset ||
    (effectiveSelectedId ? assets.find((a) => a.id === effectiveSelectedId) : null);

  return (
    <div
      id="india-infrastructure-map-container"
      className="rounded-lg bg-white border border-stone-200 p-4 sm:p-5 overflow-hidden text-slate-900 shadow-xs"
    >
      {/* Map Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3 z-10 relative">
        <div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-amber-700" />
            <h3 className="text-sm font-bold text-slate-900 tracking-tight uppercase">
              Spatial Planning & Regional Grid
            </h3>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-stone-100 text-slate-700 border border-stone-200 font-mono">
              GIS VIEW
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            42 Registered Pilot Nodes • Precise Municipal Jurisdiction Layer
          </p>
        </div>

        <div className="flex items-center gap-2">
          {showHeatmapToggle && (
            <button
              id="btn-toggle-idle-heatmap"
              onClick={() => setHeatmapMode(!heatmapMode)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium border transition-colors ${
                heatmapMode
                  ? 'bg-amber-600 text-white border-amber-700'
                  : 'bg-white text-slate-700 border-stone-300 hover:bg-stone-50'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>{heatmapMode ? 'Idle Opportunity: ON' : 'Idle Opportunity: OFF'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 pb-3 mb-3 border-b border-stone-200 text-xs">
        {/* Category filter */}
        <div className="flex items-center gap-1">
          <span className="text-slate-500 font-medium">Category:</span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="py-1 px-2 rounded-md bg-stone-50 border border-stone-300 text-slate-800 focus:outline-none focus:border-amber-600"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Status filter */}
        <div className="flex items-center gap-1">
          <span className="text-slate-500 font-medium">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="py-1 px-2 rounded-md bg-stone-50 border border-stone-300 text-slate-800 focus:outline-none focus:border-amber-600"
          >
            <option value="All">All Statuses</option>
            <option value="In Use">In Use</option>
            <option value="Available">Available</option>
            <option value="Emergency Reserved">Emergency Reserved</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>

        {/* District filter */}
        <div className="flex items-center gap-1">
          <span className="text-slate-500 font-medium">District:</span>
          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="py-1 px-2 rounded-md bg-stone-50 border border-stone-300 text-slate-800 focus:outline-none focus:border-amber-600"
          >
            {districts.map((d) => (
              <option key={d} value={d}>
                {d === 'All' ? 'All Districts' : d}
              </option>
            ))}
          </select>
        </div>

        <span className="text-slate-400 ml-auto font-mono text-[11px]">
          Showing {filteredAssets.length} nodes
        </span>
      </div>

      {/* Interactive Map Canvas Container */}
      <div className="relative w-full h-[500px] rounded-md bg-[#F8FAFC] border border-stone-200 flex items-center justify-center overflow-hidden">
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:24px_24px]" />

        {/* Scaled India Vector SVG representation */}
        <svg
          viewBox="0 0 650 720"
          className="w-full h-full max-h-[480px] object-contain select-none"
        >
          {/* India Boundary Path Approximation with institutional light styling */}
          <path
            d="M 330 65 
               L 365 95 L 390 125 L 430 145 L 460 170 L 490 200 L 520 220 
               L 550 215 L 590 210 L 610 230 L 600 260 L 560 270 L 540 285 
               L 500 290 L 480 320 L 470 360 L 450 400 L 430 450 L 400 500 
               L 370 560 L 340 620 L 320 660 L 310 650 L 290 590 L 270 520 
               L 250 460 L 230 420 L 200 400 L 170 380 L 190 350 L 220 330 
               L 250 310 L 260 270 L 270 230 L 280 180 L 300 130 Z"
            fill="#E2E8F0"
            stroke="#94A3B8"
            strokeWidth="1.5"
            className="transition-all duration-200"
          />

          {/* Regional Reference Grid lines */}
          <line x1="260" y1="270" x2="480" y2="290" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="230" y1="420" x2="450" y2="400" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="330" y1="65" x2="320" y2="660" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="170" y1="380" x2="560" y2="270" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />

          {/* District / City Regional Labels */}
          <text x="370" y="240" fill="#475569" fontSize="10" fontWeight="bold">DELHI-NCR</text>
          <text x="290" y="300" fill="#475569" fontSize="10" fontWeight="bold">JAIPUR</text>
          <text x="365" y="380" fill="#475569" fontSize="10" fontWeight="bold">BHOPAL</text>
          <text x="315" y="420" fill="#475569" fontSize="10" fontWeight="bold">INDORE</text>
          <text x="450" y="295" fill="#475569" fontSize="10" fontWeight="bold">LUCKNOW</text>
          <text x="280" y="540" fill="#475569" fontSize="10" fontWeight="bold">PUNE</text>
          <text x="235" y="390" fill="#475569" fontSize="10" fontWeight="bold">AHMEDABAD</text>

          {/* Precise Node Markers (No glowing auras, no radar sweeps) */}
          {filteredAssets.map((asset) => {
            const isSelected = effectiveSelectedId === asset.id;
            const markerColor = getMarkerColor(asset);

            return (
              <g
                key={asset.id}
                className="cursor-pointer"
                onClick={() => onSelectAsset(asset)}
                onMouseEnter={() => setHoveredAsset(asset)}
                onMouseLeave={() => setHoveredAsset(null)}
              >
                {/* Clean indicator ring for selected node */}
                {isSelected && (
                  <circle
                    cx={asset.coordinates.x}
                    cy={asset.coordinates.y}
                    r={12}
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth="2"
                  />
                )}

                {/* Precise Node Point */}
                <circle
                  cx={asset.coordinates.x}
                  cy={asset.coordinates.y}
                  r={isSelected ? 7 : 5.5}
                  fill={markerColor}
                  stroke="#ffffff"
                  strokeWidth={2}
                />
              </g>
            );
          })}
        </svg>

        {/* Clean Info Card when hovering or selected */}
        {activeInspectAsset && (
          <div
            id="map-asset-preview-card"
            className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-80 p-3.5 rounded-lg bg-white border border-stone-300 shadow-lg z-20 text-slate-900"
          >
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-stone-100 text-slate-700 border border-stone-200">
                {activeInspectAsset.type}
              </span>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                  activeInspectAsset.status === 'Idle'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                    : activeInspectAsset.status === 'Active' || activeInspectAsset.status === 'Occupied'
                    ? 'bg-amber-50 text-amber-800 border border-amber-300'
                    : 'bg-red-50 text-red-800 border border-red-300'
                }`}
              >
                {activeInspectAsset.status === 'Idle'
                  ? 'Available'
                  : activeInspectAsset.status === 'Active' || activeInspectAsset.status === 'Occupied'
                  ? 'In Use'
                  : activeInspectAsset.status}
              </span>
            </div>

            <h4 className="font-bold text-xs text-slate-900 line-clamp-1">
              {activeInspectAsset.name}
            </h4>
            <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-slate-400" />
              {activeInspectAsset.location}
            </p>

            <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-stone-200 text-[11px]">
              <div>
                <span className="text-slate-500">Utilization:</span>
                <span className="ml-1 font-bold text-slate-900 font-mono">
                  {activeInspectAsset.utilizationScore}%
                </span>
              </div>
              <div>
                <span className="text-slate-500">Capacity:</span>
                <span className="ml-1 font-bold text-slate-900 font-mono">
                  {activeInspectAsset.capacity} seats
                </span>
              </div>
            </div>

            <button
              onClick={() => onSelectAsset(activeInspectAsset)}
              className="w-full mt-2.5 py-1.5 bg-stone-100 hover:bg-stone-200 text-slate-800 font-semibold text-xs rounded-md border border-stone-300 transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Inspect Asset Twin</span>
              <Maximize2 className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Clear Institutional Legend */}
        <div className="absolute top-3 right-3 p-2.5 rounded-md bg-white border border-stone-200 shadow-xs text-[11px] space-y-1.5 hidden sm:block">
          <div className="font-bold text-slate-800 text-[10px] uppercase tracking-wider mb-1">
            Status Indicator
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
            <span className="text-slate-700">Available (Idle)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-600 inline-block" />
            <span className="text-slate-700">In Use (Active)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" />
            <span className="text-slate-700">Emergency Reserved</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-500 inline-block" />
            <span className="text-slate-700">Maintenance</span>
          </div>
        </div>
      </div>

      {/* Map Footer Note */}
      <div className="flex items-center justify-between mt-3 text-[11px] text-slate-500">
        <div className="flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-amber-700" />
          <span>Interactive GIS Grid: Select any node to view administrative digital twin.</span>
        </div>
        <span className="text-slate-500 font-mono">Projection: Bharat-LCC</span>
      </div>
    </div>
  );
};

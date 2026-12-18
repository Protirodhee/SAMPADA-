import React, { useState } from 'react';
import {
  Search,
  Filter,
  MapPin,
  Users,
  Cpu,
  Wifi,
  Zap,
  Clock,
  Shield,
  CheckCircle2,
  SlidersHorizontal,
  ChevronRight,
  Maximize2,
  Calendar,
  Sparkles,
  Table as TableIcon,
  LayoutGrid,
  Building2,
  ExternalLink,
} from 'lucide-react';
import { PublicAsset, ResourceType, ResourceStatus } from '../../types';

interface ResourceExplorerProps {
  assets: PublicAsset[];
  onSelectAsset: (asset: PublicAsset) => void;
  onRequestAllocation: (asset: PublicAsset) => void;
  initialSearchQuery?: string;
}

export const ResourceExplorer: React.FC<ResourceExplorerProps> = ({
  assets,
  onSelectAsset,
  onRequestAllocation,
  initialSearchQuery = '',
}) => {
  const [searchTerm, setSearchTerm] = useState(initialSearchQuery);
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [minCapacity, setMinCapacity] = useState<number>(0);
  const [filterInternet, setFilterInternet] = useState(false);
  const [filterComputers, setFilterComputers] = useState(false);
  const [filterAccessible, setFilterAccessible] = useState(false);
  const [filterEmergency, setFilterEmergency] = useState(false);
  const [displayMode, setDisplayMode] = useState<'table' | 'cards'>('table');

  const resourceTypes = [
    'All',
    'Government School',
    'Computer Lab',
    'Community Hall',
    'Panchayat Bhavan',
    'Sports Ground',
    'Training Centre',
    'Library',
    'Government Office',
    'Healthcare Facility',
  ];

  const districts = ['All', 'Delhi', 'Jaipur', 'Indore', 'Bhopal', 'Lucknow', 'Pune', 'Ahmedabad'];

  const filteredAssets = assets.filter((asset) => {
    // Search text
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchName = asset.name.toLowerCase().includes(q);
      const matchLoc = asset.location.toLowerCase().includes(q);
      const matchType = asset.type.toLowerCase().includes(q);
      const matchDept = asset.department.toLowerCase().includes(q);
      if (!matchName && !matchLoc && !matchType && !matchDept) return false;
    }

    // Type
    if (selectedType !== 'All' && asset.type !== selectedType) return false;

    // District
    if (selectedDistrict !== 'All' && asset.district !== selectedDistrict) return false;

    // Status
    if (selectedStatus !== 'All' && asset.status !== selectedStatus) return false;

    // Capacity
    if (minCapacity > 0 && asset.capacity < minCapacity) return false;

    // Toggles
    if (filterInternet && !asset.facilities.internet) return false;
    if (filterComputers && asset.facilities.computers === 0) return false;
    if (filterAccessible && !asset.facilities.wheelchairAccessible) return false;
    if (filterEmergency && !asset.emergencySuitability.isShelterReady) return false;

    return true;
  });

  const getStatusBadge = (status: ResourceStatus) => {
    switch (status) {
      case 'Idle':
        return 'bg-emerald-50 text-emerald-800 border-emerald-300';
      case 'Active':
        return 'bg-blue-50 text-blue-800 border-blue-300';
      case 'Emergency Reserved':
        return 'bg-red-50 text-red-800 border-red-300';
      case 'Reserved':
        return 'bg-amber-50 text-amber-800 border-amber-300';
      case 'Occupied':
      case 'High Demand':
        return 'bg-purple-50 text-purple-800 border-purple-300';
      default:
        return 'bg-stone-100 text-stone-700 border-stone-300';
    }
  };

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    selectedType !== 'All' ||
    selectedDistrict !== 'All' ||
    selectedStatus !== 'All' ||
    minCapacity > 0 ||
    filterInternet ||
    filterComputers ||
    filterAccessible ||
    filterEmergency;

  const resetAllFilters = () => {
    setSearchTerm('');
    setSelectedType('All');
    setSelectedDistrict('All');
    setSelectedStatus('All');
    setMinCapacity(0);
    setFilterInternet(false);
    setFilterComputers(false);
    setFilterAccessible(false);
    setFilterEmergency(false);
  };

  return (
    <div id="resource-explorer-view" className="space-y-5 animate-in fade-in duration-300">
      {/* Top Institutional Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-lg bg-white border border-stone-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200">
              National Infrastructure Registry
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-stone-100 text-slate-600 border border-stone-200">
              Live Pilot: 42 Authoritative Nodes
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Public Asset Registry & Directory
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Official central inventory of registered public sector buildings, labs, sports complexes, and community facilities.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Display Mode Switch */}
          <div className="flex items-center bg-stone-100 p-0.5 rounded-md border border-stone-200 text-xs">
            <button
              type="button"
              onClick={() => setDisplayMode('table')}
              className={`px-2.5 py-1 rounded font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                displayMode === 'table'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Registry Table</span>
            </button>
            <button
              type="button"
              onClick={() => setDisplayMode('cards')}
              className={`px-2.5 py-1 rounded font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                displayMode === 'cards'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Facility Cards</span>
            </button>
          </div>

          <span className="px-3 py-1.5 rounded-md bg-stone-50 text-xs font-semibold text-slate-700 border border-stone-200">
            Showing: <strong className="text-amber-700">{filteredAssets.length}</strong> of {assets.length} Nodes
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-lg bg-white border border-stone-200 shadow-xs space-y-3.5">
        {/* Search input & District / Type dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by facility name, address, department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-md bg-stone-50 border border-stone-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-600 focus:bg-white"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-md bg-stone-50 border border-stone-300 text-slate-800 focus:outline-none focus:border-amber-600"
            >
              {resourceTypes.map((type) => (
                <option key={type} value={type}>
                  {type === 'All' ? 'All Resource Types' : type}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-md bg-stone-50 border border-stone-300 text-slate-800 focus:outline-none focus:border-amber-600"
            >
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Districts' : d}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-md bg-stone-50 border border-stone-300 text-slate-800 focus:outline-none focus:border-amber-600"
            >
              <option value="All">All Statuses</option>
              <option value="Idle">Idle (Available)</option>
              <option value="Active">Active</option>
              <option value="Reserved">Reserved</option>
              <option value="Emergency Reserved">Emergency Reserved</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>
        </div>

        {/* Facility Feature Badges & Capacity selector */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-200 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterInternet(!filterInternet)}
              className={`px-2.5 py-1 rounded-md border transition-colors flex items-center gap-1.5 cursor-pointer ${
                filterInternet
                  ? 'bg-blue-50 text-blue-800 border-blue-300 font-semibold'
                  : 'bg-stone-50 text-slate-600 border-stone-200 hover:bg-stone-100'
              }`}
            >
              <Wifi className="w-3.5 h-3.5" />
              <span>Optical Internet</span>
            </button>

            <button
              type="button"
              onClick={() => setFilterComputers(!filterComputers)}
              className={`px-2.5 py-1 rounded-md border transition-colors flex items-center gap-1.5 cursor-pointer ${
                filterComputers
                  ? 'bg-indigo-50 text-indigo-800 border-indigo-300 font-semibold'
                  : 'bg-stone-50 text-slate-600 border-stone-200 hover:bg-stone-100'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Computer Lab</span>
            </button>

            <button
              type="button"
              onClick={() => setFilterAccessible(!filterAccessible)}
              className={`px-2.5 py-1 rounded-md border transition-colors flex items-center gap-1.5 cursor-pointer ${
                filterAccessible
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 font-semibold'
                  : 'bg-stone-50 text-slate-600 border-stone-200 hover:bg-stone-100'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Wheelchair Accessible</span>
            </button>

            <button
              type="button"
              onClick={() => setFilterEmergency(!filterEmergency)}
              className={`px-2.5 py-1 rounded-md border transition-colors flex items-center gap-1.5 cursor-pointer ${
                filterEmergency
                  ? 'bg-red-50 text-red-800 border-red-300 font-semibold'
                  : 'bg-stone-50 text-slate-600 border-stone-200 hover:bg-stone-100'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Shelter Ready</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500 text-[11px]">Min Capacity:</span>
              <select
                value={minCapacity}
                onChange={(e) => setMinCapacity(Number(e.target.value))}
                className="px-2 py-1 text-xs rounded-md bg-stone-50 border border-stone-300 text-slate-800"
              >
                <option value="0">Any</option>
                <option value="50">50+ seats</option>
                <option value="100">100+ seats</option>
                <option value="200">200+ seats</option>
                <option value="500">500+ seats</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-amber-700 hover:text-amber-800 underline text-xs cursor-pointer font-medium"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Primary Display Mode 1: Official Registry Table */}
      {displayMode === 'table' ? (
        <div className="rounded-lg bg-white border border-stone-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-stone-100/90 border-b border-stone-200 text-[11px] font-semibold text-slate-700 uppercase tracking-wider">
                  <th className="py-3 px-4">Node & Department</th>
                  <th className="py-3 px-3">Classification</th>
                  <th className="py-3 px-3">District / Location</th>
                  <th className="py-3 px-3 text-center">Capacity</th>
                  <th className="py-3 px-3">Facilities</th>
                  <th className="py-3 px-3 text-center">Status</th>
                  <th className="py-3 px-3 text-center">Utilization / Idle</th>
                  <th className="py-3 px-4 text-right">Operational Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {filteredAssets.map((asset) => {
                  return (
                    <tr
                      key={asset.id}
                      className="hover:bg-amber-50/30 transition-colors group cursor-pointer"
                      onClick={() => onSelectAsset(asset)}
                    >
                      {/* Node & Department */}
                      <td className="py-3 px-4 max-w-[260px]">
                        <div className="flex items-center gap-3">
                          <img
                            src={asset.imageUrl}
                            alt=""
                            className="w-10 h-10 rounded object-cover border border-stone-200 shrink-0 bg-stone-100"
                          />
                          <div className="truncate">
                            <span className="font-semibold text-slate-900 group-hover:text-amber-800 transition-colors block truncate">
                              {asset.name}
                            </span>
                            <span className="text-[11px] text-slate-500 truncate block">
                              {asset.department}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Classification */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-stone-100 text-slate-700 border border-stone-200">
                          {asset.type}
                        </span>
                      </td>

                      {/* Location */}
                      <td className="py-3 px-3 max-w-[180px]">
                        <div className="flex items-center gap-1 text-slate-700">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="font-medium text-slate-800">{asset.district}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 truncate block">
                          {asset.location}
                        </span>
                      </td>

                      {/* Capacity */}
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span className="font-bold text-slate-900">{asset.capacity}</span>
                        <span className="text-[10px] text-slate-500 block">seats</span>
                      </td>

                      {/* Facilities */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {asset.facilities.internet && (
                            <span title="Optical Internet" className="p-1 rounded bg-blue-50 text-blue-700 border border-blue-200">
                              <Wifi className="w-3 h-3" />
                            </span>
                          )}
                          {asset.facilities.computers > 0 && (
                            <span title={`${asset.facilities.computers} Computers`} className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center gap-0.5">
                              <Cpu className="w-2.5 h-2.5" />
                              {asset.facilities.computers}
                            </span>
                          )}
                          {asset.facilities.wheelchairAccessible && (
                            <span title="Wheelchair Accessible" className="p-1 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3" />
                            </span>
                          )}
                          {asset.emergencySuitability.isShelterReady && (
                            <span title="Emergency Shelter Ready" className="p-1 rounded bg-red-50 text-red-700 border border-red-200">
                              <Shield className="w-3 h-3" />
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusBadge(asset.status)}`}>
                          {asset.status}
                        </span>
                      </td>

                      {/* Utilization / Idle */}
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-2">
                          <div className="text-left">
                            <span className="text-[10px] text-slate-400 block leading-tight">Util</span>
                            <span className="font-mono font-bold text-amber-700">{asset.utilizationScore}%</span>
                          </div>
                          <span className="text-stone-300">|</span>
                          <div className="text-left">
                            <span className="text-[10px] text-slate-400 block leading-tight">Idle</span>
                            <span className="font-mono font-bold text-emerald-700">{asset.idleScore}%</span>
                          </div>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => onSelectAsset(asset)}
                            className="px-2 py-1 rounded bg-stone-100 hover:bg-stone-200 text-slate-700 border border-stone-300 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                            title="Inspect Digital Twin"
                          >
                            <span>Inspect Twin</span>
                            <Maximize2 className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestAllocation(asset)}
                            className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors cursor-pointer shadow-xs"
                            title="Request allocation for this node"
                          >
                            Allocate
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p-3 bg-stone-50 border-t border-stone-200 flex items-center justify-between text-xs text-slate-500">
            <span>Showing {filteredAssets.length} registered public infrastructure nodes</span>
            <span className="text-[11px]">Click any row or 'Inspect Twin' to view asset record & utilization</span>
          </div>
        </div>
      ) : (
        /* Display Mode 2: Facility Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredAssets.map((asset) => {
            return (
              <div
                key={asset.id}
                className="rounded-lg bg-white border border-stone-200 hover:border-stone-300 overflow-hidden flex flex-col justify-between group transition-colors shadow-xs"
              >
                {/* Card Image Banner */}
                <div className="relative h-44 overflow-hidden bg-stone-100">
                  <img
                    src={asset.imageUrl}
                    alt={asset.name}
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />

                  {/* Badges */}
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-900/80 backdrop-blur-xs text-white border border-white/20 uppercase">
                      {asset.type}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getStatusBadge(asset.status)}`}>
                      ● {asset.status}
                    </span>
                  </div>

                  <div className="absolute bottom-2.5 left-3 right-3">
                    <div className="text-[10px] text-slate-200 truncate">
                      {asset.department}
                    </div>
                    <h3 className="font-bold text-sm text-white line-clamp-1 group-hover:text-amber-200 transition-colors">
                      {asset.name}
                    </h3>
                  </div>
                </div>

                {/* Card Content Details */}
                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] text-slate-600 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{asset.location}</span>
                    </p>

                    {/* Dual Scoring Meters: Idle Score vs Utilization Score */}
                    <div className="grid grid-cols-2 gap-2 mt-3 p-2.5 rounded-md bg-stone-50 border border-stone-200 text-xs">
                      <div>
                        <span className="text-slate-500 text-[10px] uppercase font-semibold block">
                          Idle Score
                        </span>
                        <span className="text-base font-extrabold text-emerald-700">
                          {asset.idleScore}%
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] uppercase font-semibold block">
                          Utilization
                        </span>
                        <span className="text-base font-extrabold text-amber-700">
                          {asset.utilizationScore}%
                        </span>
                      </div>
                    </div>

                    {/* Key Highlights */}
                    <div className="mt-3 flex items-center gap-3 text-[11px] text-slate-700">
                      <span className="flex items-center gap-1 font-medium">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        {asset.capacity} Seats
                      </span>
                      {asset.facilities.computers > 0 && (
                        <span className="flex items-center gap-1 text-indigo-700 font-medium">
                          <Cpu className="w-3.5 h-3.5" />
                          {asset.facilities.computers} PCs
                        </span>
                      )}
                      {asset.emergencySuitability.isShelterReady && (
                        <span className="flex items-center gap-1 text-red-700 font-medium">
                          <Shield className="w-3.5 h-3.5" />
                          Shelter
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Action Buttons */}
                  <div className="pt-3 border-t border-stone-200 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectAsset(asset)}
                      className="flex-1 py-1.5 px-2 bg-stone-100 hover:bg-stone-200 text-slate-700 rounded-md text-xs font-semibold flex items-center justify-center gap-1 transition-colors border border-stone-300 cursor-pointer"
                    >
                      <span>Inspect Twin</span>
                      <Maximize2 className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestAllocation(asset)}
                      className="py-1.5 px-3 bg-amber-600 hover:bg-amber-700 text-white rounded-md text-xs font-semibold transition-colors cursor-pointer shadow-xs"
                      title="Request allocation for this asset"
                    >
                      Allocate
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Zero State */}
      {filteredAssets.length === 0 && (
        <div className="p-12 text-center rounded-lg bg-white border border-stone-200 text-slate-500 space-y-2 shadow-xs">
          <p className="text-sm font-semibold text-slate-800">No public infrastructure nodes matched your filter criteria.</p>
          <p className="text-xs">Try clearing some filters or searching for another district or keyword.</p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-3 px-4 py-1.5 rounded-md bg-stone-100 hover:bg-stone-200 text-amber-800 text-xs font-bold border border-stone-300 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};


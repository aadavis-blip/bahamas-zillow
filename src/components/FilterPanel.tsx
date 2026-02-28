'use client';

import { useState } from 'react';
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import { SearchFilters, Island, PropertyType } from '@/types';

interface FilterPanelProps {
  filters: SearchFilters;
  onChange: (filters: SearchFilters) => void;
  total: number;
}

const islandOptions: { value: Island | ''; label: string }[] = [
  { value: '', label: 'All Islands' },
  { value: 'NASSAU', label: 'Nassau' },
  { value: 'PARADISE_ISLAND', label: 'Paradise Island' },
  { value: 'ELEUTHERA', label: 'Eleuthera' },
  { value: 'HARBOUR_ISLAND', label: 'Harbour Island' },
];

const typeOptions: { value: PropertyType | ''; label: string }[] = [
  { value: '', label: 'All Types' },
  { value: 'SINGLE_FAMILY', label: 'Single Family' },
  { value: 'CONDO', label: 'Condo' },
  { value: 'TOWNHOUSE', label: 'Townhouse' },
  { value: 'VILLA', label: 'Villa' },
  { value: 'COTTAGE', label: 'Cottage' },
  { value: 'ESTATE', label: 'Estate' },
  { value: 'LAND', label: 'Land' },
  { value: 'COMMERCIAL', label: 'Commercial' },
];

const priceOptions = [
  { value: '', label: 'Any Price' },
  { value: '200000', label: '$200K' },
  { value: '500000', label: '$500K' },
  { value: '750000', label: '$750K' },
  { value: '1000000', label: '$1M' },
  { value: '2000000', label: '$2M' },
  { value: '5000000', label: '$5M' },
];

const bedOptions = [
  { value: '', label: 'Any' },
  { value: '1', label: '1+' },
  { value: '2', label: '2+' },
  { value: '3', label: '3+' },
  { value: '4', label: '4+' },
  { value: '5', label: '5+' },
];

export default function FilterPanel({ filters, onChange, total }: FilterPanelProps) {
  const [expanded, setExpanded] = useState(false);

  const update = (key: keyof SearchFilters, value: any) => {
    onChange({ ...filters, [key]: value || undefined });
  };

  const hasActiveFilters =
    filters.island || filters.propertyType || filters.minPrice || filters.maxPrice || filters.minBeds ||
    filters.oceanFront || filters.oceanView || filters.hasPool || filters.hasDock;

  const clearAll = () => {
    onChange({ query: filters.query });
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
      {/* Top row */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-gray-500" />
          <span className="font-semibold text-gray-800 text-sm">Filters</span>
          {hasActiveFilters && (
            <span className="bg-ocean-500 text-white text-xs px-2 py-0.5 rounded-full">Active</span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">{total} results</span>
          {hasActiveFilters && (
            <button
              onClick={clearAll}
              className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600 font-medium"
            >
              <X className="w-3 h-3" /> Clear all
            </button>
          )}
        </div>
      </div>

      {/* Primary filters - always visible */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-3">
        {/* Island */}
        <select
          value={filters.island || ''}
          onChange={(e) => update('island', e.target.value as Island)}
          className="input-field text-sm col-span-1"
        >
          {islandOptions.map(({ value, label }) => (
            <option key={label} value={value}>{label}</option>
          ))}
        </select>

        {/* Property Type */}
        <select
          value={filters.propertyType || ''}
          onChange={(e) => update('propertyType', e.target.value as PropertyType)}
          className="input-field text-sm col-span-1"
        >
          {typeOptions.map(({ value, label }) => (
            <option key={label} value={value}>{label}</option>
          ))}
        </select>

        {/* Min Price */}
        <select
          value={filters.minPrice || ''}
          onChange={(e) => update('minPrice', e.target.value ? Number(e.target.value) : undefined)}
          className="input-field text-sm col-span-1"
        >
          <option value="">Min Price</option>
          {priceOptions.slice(1).map(({ value, label }) => (
            <option key={value} value={value}>From {label}</option>
          ))}
        </select>

        {/* Max Price */}
        <select
          value={filters.maxPrice || ''}
          onChange={(e) => update('maxPrice', e.target.value ? Number(e.target.value) : undefined)}
          className="input-field text-sm col-span-1"
        >
          <option value="">Max Price</option>
          {priceOptions.slice(1).map(({ value, label }) => (
            <option key={value} value={value}>Up to {label}</option>
          ))}
        </select>

        {/* Beds */}
        <select
          value={filters.minBeds || ''}
          onChange={(e) => update('minBeds', e.target.value ? Number(e.target.value) : undefined)}
          className="input-field text-sm col-span-1"
        >
          <option value="">Beds</option>
          {bedOptions.slice(1).map(({ value, label }) => (
            <option key={value} value={value}>{label} beds</option>
          ))}
        </select>

        {/* More Filters Toggle */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center justify-center gap-1.5 px-4 py-3 border-2 border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:border-ocean-300 hover:text-ocean-500 transition-colors"
        >
          More <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Expanded filters */}
      {expanded && (
        <div className="border-t border-gray-100 pt-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Features</p>
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'oceanFront', label: '🌊 Ocean Front' },
              { key: 'oceanView', label: '👁️ Ocean View' },
              { key: 'hasPool', label: '🏊 Pool' },
              { key: 'hasDock', label: '⚓ Boat Dock' },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => update(key as keyof SearchFilters, !filters[key as keyof SearchFilters])}
                className={`px-3 py-1.5 rounded-full text-sm font-medium border-2 transition-all ${
                  filters[key as keyof SearchFilters]
                    ? 'bg-ocean-500 border-ocean-500 text-white'
                    : 'border-gray-200 text-gray-600 hover:border-ocean-300 hover:text-ocean-500'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

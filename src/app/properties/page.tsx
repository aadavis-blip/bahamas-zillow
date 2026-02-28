'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { LayoutGrid, Map, List, Search, Loader2 } from 'lucide-react';
import PropertyCard from '@/components/PropertyCard';
import FilterPanel from '@/components/FilterPanel';
import { Property, SearchFilters } from '@/types';

type ViewMode = 'grid' | 'list';

function PropertiesContent() {
  const searchParams = useSearchParams();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [filters, setFilters] = useState<SearchFilters>({
    island: (searchParams.get('island') as any) || undefined,
    propertyType: (searchParams.get('type') as any) || undefined,
    status: (searchParams.get('status') as any) || undefined,
    query: searchParams.get('q') || undefined,
  });
  const [searchInput, setSearchInput] = useState(filters.query || '');

  useEffect(() => {
    const fetchProperties = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (filters.island) params.set('island', filters.island);
        if (filters.propertyType) params.set('type', filters.propertyType);
        if (filters.minPrice) params.set('minPrice', String(filters.minPrice));
        if (filters.maxPrice) params.set('maxPrice', String(filters.maxPrice));
        if (filters.minBeds) params.set('minBeds', String(filters.minBeds));
        if (filters.status) params.set('status', filters.status);
        if (filters.oceanFront) params.set('oceanFront', 'true');
        if (filters.oceanView) params.set('oceanView', 'true');
        if (filters.hasPool) params.set('hasPool', 'true');
        if (filters.hasDock) params.set('hasDock', 'true');
        if (filters.query) params.set('q', filters.query);

        const res = await fetch(`/api/properties?${params.toString()}`);
        const data = await res.json();
        setProperties(data.properties || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, [filters]);

  const handleSearch = () => {
    setFilters((prev) => ({ ...prev, query: searchInput || undefined }));
  };

  const pageTitle =
    filters.island
      ? { NASSAU: 'Nassau', PARADISE_ISLAND: 'Paradise Island', ELEUTHERA: 'Eleuthera', HARBOUR_ISLAND: 'Harbour Island' }[filters.island] || filters.island
      : 'All Bahamas';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <div className="bg-ocean-500 text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold mb-2">
            {pageTitle} Real Estate
          </h1>
          <p className="text-ocean-100">
            {loading ? 'Loading...' : `${properties.length} properties`}
            {filters.status === 'RENTAL' ? ' for rent' : ' for sale'}
          </p>

          {/* Search bar */}
          <div className="mt-6 flex gap-2 max-w-xl">
            <div className="flex-1 flex items-center gap-2 bg-white rounded-xl px-4">
              <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Address, MLS#, or neighborhood..."
                className="flex-1 py-3 text-gray-800 placeholder-gray-400 outline-none text-sm"
              />
            </div>
            <button
              onClick={handleSearch}
              className="bg-sand-500 hover:bg-sand-600 text-white font-semibold px-5 py-3 rounded-xl transition-colors"
            >
              Search
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Filters */}
        <div className="mb-6">
          <FilterPanel
            filters={filters}
            onChange={setFilters}
            total={properties.length}
          />
        </div>

        {/* View Toggle */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-gray-600 text-sm">
            {loading ? 'Searching...' : `Showing ${properties.length} properties`}
          </p>
          <div className="flex items-center gap-1 bg-white rounded-lg border border-gray-200 p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-ocean-500 text-white' : 'text-gray-500 hover:text-gray-700'}`}
              aria-label="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md transition-colors ${viewMode === 'list' ? 'bg-ocean-500 text-white' : 'text-gray-500 hover:text-gray-700'}`}
              aria-label="List view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-ocean-500" />
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🏝️</div>
            <h3 className="font-display text-xl font-bold text-gray-700 mb-2">No properties found</h3>
            <p className="text-gray-500 mb-6">Try adjusting your filters or search terms.</p>
            <button
              onClick={() => setFilters({})}
              className="btn-primary"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
              : 'space-y-4'
          }>
            {properties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                compact={viewMode === 'list'}
              />
            ))}
          </div>
        )}

        {/* Load More */}
        {!loading && properties.length > 0 && (
          <div className="text-center mt-10">
            <p className="text-sm text-gray-500 mb-3">
              Showing all {properties.length} matching properties
            </p>
            <p className="text-xs text-gray-400">
              Connect your MLS feed to access all active Bahamas listings
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-ocean-500" />
      </div>
    }>
      <PropertiesContent />
    </Suspense>
  );
}

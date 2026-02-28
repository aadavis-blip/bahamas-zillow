import { NextRequest, NextResponse } from 'next/server';
import { sampleProperties } from '@/data/properties';
import { SearchFilters } from '@/types';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const filters: SearchFilters = {
    island: searchParams.get('island') as any || undefined,
    propertyType: searchParams.get('type') as any || undefined,
    minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
    maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
    minBeds: searchParams.get('minBeds') ? Number(searchParams.get('minBeds')) : undefined,
    status: searchParams.get('status') as any || undefined,
    oceanFront: searchParams.get('oceanFront') === 'true' ? true : undefined,
    oceanView: searchParams.get('oceanView') === 'true' ? true : undefined,
    hasPool: searchParams.get('hasPool') === 'true' ? true : undefined,
    hasDock: searchParams.get('hasDock') === 'true' ? true : undefined,
    query: searchParams.get('q') || undefined,
  };

  let results = [...sampleProperties];

  if (filters.island) {
    results = results.filter((p) => p.island === filters.island);
  }
  if (filters.propertyType) {
    results = results.filter((p) => p.propertyType === filters.propertyType);
  }
  if (filters.minPrice !== undefined) {
    results = results.filter((p) => p.price >= filters.minPrice!);
  }
  if (filters.maxPrice !== undefined) {
    results = results.filter((p) => p.price <= filters.maxPrice!);
  }
  if (filters.minBeds !== undefined) {
    results = results.filter((p) => p.bedrooms >= filters.minBeds!);
  }
  if (filters.status) {
    results = results.filter((p) => p.status === filters.status);
  }
  if (filters.oceanFront) {
    results = results.filter((p) => p.oceanFront);
  }
  if (filters.oceanView) {
    results = results.filter((p) => p.oceanView);
  }
  if (filters.hasPool) {
    results = results.filter((p) => p.hasPool);
  }
  if (filters.hasDock) {
    results = results.filter((p) => p.hasDock);
  }
  if (filters.query) {
    const q = filters.query.toLowerCase();
    results = results.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.area.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q)
    );
  }

  return NextResponse.json({ properties: results, total: results.length });
}

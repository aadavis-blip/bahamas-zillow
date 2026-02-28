'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Bed, Bath, Square, MapPin, Heart, Eye, Shield, Anchor } from 'lucide-react';
import { Property } from '@/types';

function formatPrice(price: number): string {
  if (price >= 1000000) return `$${(price / 1000000).toFixed(price % 1000000 === 0 ? 0 : 1)}M`;
  if (price >= 1000) return `$${(price / 1000).toFixed(0)}K`;
  return `$${price.toLocaleString()}`;
}

function statusLabel(status: string) {
  const map: Record<string, { label: string; cls: string }> = {
    ACTIVE: { label: 'For Sale', cls: 'bg-emerald-500 text-white' },
    RENTAL: { label: 'For Rent', cls: 'bg-ocean-500 text-white' },
    PENDING: { label: 'Pending', cls: 'bg-amber-500 text-white' },
    SOLD: { label: 'Sold', cls: 'bg-gray-500 text-white' },
  };
  return map[status] || { label: status, cls: 'bg-gray-400 text-white' };
}

function islandLabel(island: string): string {
  const map: Record<string, string> = {
    NASSAU: 'Nassau',
    PARADISE_ISLAND: 'Paradise Island',
    ELEUTHERA: 'Eleuthera',
    HARBOUR_ISLAND: 'Harbour Island',
    GRAND_BAHAMA: 'Grand Bahama',
    EXUMA: 'Exuma',
    ABACO: 'Abaco',
  };
  return map[island] || island;
}

interface PropertyCardProps {
  property: Property;
  compact?: boolean;
}

export default function PropertyCard({ property, compact = false }: PropertyCardProps) {
  const { label: statusText, cls: statusCls } = statusLabel(property.status);

  return (
    <Link href={`/properties/${property.id}`} className="group block card">
      {/* Image */}
      <div className={`property-image-container relative ${compact ? 'h-44' : 'h-56'} bg-gray-100`}>
        {property.images[0] ? (
          <img
            src={property.images[0]}
            alt={property.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-ocean-50">
            <span className="text-ocean-300 text-sm">No photo</span>
          </div>
        )}

        {/* Status Badge */}
        <span className={`absolute top-3 left-3 text-xs font-bold px-2.5 py-1 rounded-full ${statusCls}`}>
          {statusText}
        </span>

        {/* Feature Badges */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 items-end">
          {property.oceanFront && (
            <span className="text-xs font-semibold bg-turquoise-500 text-white px-2 py-0.5 rounded-full">
              Ocean Front
            </span>
          )}
          {property.hasDock && (
            <span className="flex items-center gap-1 text-xs font-semibold bg-white/90 text-ocean-600 px-2 py-0.5 rounded-full">
              <Anchor className="w-3 h-3" /> Dock
            </span>
          )}
        </div>

        {/* Save & Views */}
        <div className="absolute bottom-3 right-3 flex items-center gap-2">
          <button
            className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center shadow hover:bg-red-50 transition-colors"
            onClick={(e) => { e.preventDefault(); }}
            aria-label="Save property"
          >
            <Heart className="w-4 h-4 text-gray-500 hover:text-red-500" />
          </button>
        </div>

        {/* Days on Market */}
        {property.daysOnMarket > 0 && (
          <div className="absolute bottom-3 left-3 flex items-center gap-1 text-xs text-white bg-black/50 px-2 py-0.5 rounded-full">
            <Eye className="w-3 h-3" /> {property.views.toLocaleString()} views
          </div>
        )}
      </div>

      {/* Content */}
      <div className={compact ? 'p-3' : 'p-4'}>
        {/* Price */}
        <div className="flex items-start justify-between gap-2 mb-1">
          <span className={`font-display font-bold text-ocean-500 ${compact ? 'text-xl' : 'text-2xl'}`}>
            {property.propertyType === 'LAND'
              ? formatPrice(property.price)
              : formatPrice(property.price)}
          </span>
          {property.status === 'RENTAL' && (
            <span className="text-sm text-gray-500 mt-1">/mo</span>
          )}
        </div>

        {/* Beds/Baths/Sqft */}
        {property.propertyType !== 'LAND' && (
          <div className="flex items-center gap-3 text-sm text-gray-600 mb-2">
            {property.bedrooms > 0 && (
              <span className="flex items-center gap-1">
                <Bed className="w-3.5 h-3.5 text-gray-400" />
                <strong className="text-gray-800">{property.bedrooms}</strong> bd
              </span>
            )}
            {property.bathrooms > 0 && (
              <span className="flex items-center gap-1">
                <Bath className="w-3.5 h-3.5 text-gray-400" />
                <strong className="text-gray-800">{property.bathrooms}</strong> ba
              </span>
            )}
            {property.sqft > 0 && (
              <span className="flex items-center gap-1">
                <Square className="w-3.5 h-3.5 text-gray-400" />
                <strong className="text-gray-800">{property.sqft.toLocaleString()}</strong> sqft
              </span>
            )}
          </div>
        )}

        {property.propertyType === 'LAND' && property.lotSize && (
          <div className="flex items-center gap-1 text-sm text-gray-600 mb-2">
            <Square className="w-3.5 h-3.5 text-gray-400" />
            <strong className="text-gray-800">{property.lotSize}</strong> acres
          </div>
        )}

        {/* Title */}
        <p className={`font-medium text-gray-800 group-hover:text-ocean-500 transition-colors line-clamp-1 mb-1 ${compact ? 'text-sm' : ''}`}>
          {property.title}
        </p>

        {/* Location */}
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <MapPin className="w-3 h-3 flex-shrink-0" />
          <span className="truncate">{property.area}, {islandLabel(property.island)}</span>
        </div>

        {/* Agent & Trust */}
        {!compact && (
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-2">
              {property.agent.photo && (
                <img
                  src={property.agent.photo}
                  alt={property.agent.name}
                  className="w-6 h-6 rounded-full object-cover"
                />
              )}
              <span className="text-xs text-gray-500 truncate max-w-[120px]">{property.agent.name}</span>
            </div>
            {property.agent.verified && (
              <span className="flex items-center gap-1 text-xs text-ocean-600 font-medium">
                <Shield className="w-3 h-3" /> Verified
              </span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}

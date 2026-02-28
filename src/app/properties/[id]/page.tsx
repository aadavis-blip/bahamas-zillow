import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import Link from 'next/link';
import {
  Bed, Bath, Square, MapPin, Calendar, Eye, Shield, Star,
  Phone, Mail, Heart, Share2, Check, Anchor, Waves, ChevronLeft,
  Home, Building2, DollarSign
} from 'lucide-react';
import { sampleProperties } from '@/data/properties';
import MortgageCalculator from '@/components/MortgageCalculator';
import PropertyCard from '@/components/PropertyCard';

interface PageProps {
  params: { id: string };
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(price);
}

function islandLabel(island: string): string {
  const map: Record<string, string> = {
    NASSAU: 'Nassau', PARADISE_ISLAND: 'Paradise Island', ELEUTHERA: 'Eleuthera',
    HARBOUR_ISLAND: 'Harbour Island', GRAND_BAHAMA: 'Grand Bahama', EXUMA: 'Exuma',
  };
  return map[island] || island;
}

function typeLabel(type: string): string {
  const map: Record<string, string> = {
    SINGLE_FAMILY: 'Single Family Home', CONDO: 'Condominium', TOWNHOUSE: 'Townhouse',
    VILLA: 'Villa', ESTATE: 'Estate', COTTAGE: 'Cottage', LAND: 'Land',
    COMMERCIAL: 'Commercial Property', MULTI_FAMILY: 'Multi-Family',
  };
  return map[type] || type;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const property = sampleProperties.find((p) => p.id === params.id);
  if (!property) return { title: 'Property Not Found' };
  return {
    title: `${property.title} – ${formatPrice(property.price)}`,
    description: property.description.slice(0, 160),
  };
}

export default function PropertyDetailPage({ params }: PageProps) {
  const property = sampleProperties.find((p) => p.id === params.id);
  if (!property) notFound();

  const similar = sampleProperties
    .filter((p) => p.id !== property.id && (p.island === property.island || p.propertyType === property.propertyType))
    .slice(0, 3);

  const highlights = [
    property.oceanFront && { icon: Waves, label: 'Ocean Front' },
    property.oceanView && !property.oceanFront && { icon: Waves, label: 'Ocean View' },
    property.beachAccess && { icon: Waves, label: 'Beach Access' },
    property.hasPool && { icon: Home, label: 'Private Pool' },
    property.hasDock && { icon: Anchor, label: 'Boat Dock' },
    property.gatedCommunity && { icon: Shield, label: 'Gated Community' },
    property.furnished && { icon: Building2, label: 'Furnished' },
  ].filter(Boolean) as { icon: any; label: string }[];

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2 text-sm text-gray-500">
          <Link href="/" className="hover:text-ocean-500 transition-colors">Home</Link>
          <span>/</span>
          <Link href="/properties" className="hover:text-ocean-500 transition-colors">Properties</Link>
          <span>/</span>
          <Link href={`/properties?island=${property.island}`} className="hover:text-ocean-500 transition-colors">
            {islandLabel(property.island)}
          </Link>
          <span>/</span>
          <span className="text-gray-800 truncate max-w-xs">{property.title}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT: Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Photo Gallery */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
              <div className="grid grid-cols-4 grid-rows-2 gap-1.5 h-[420px]">
                {/* Main photo */}
                <div className="col-span-3 row-span-2 relative overflow-hidden">
                  {property.images[0] ? (
                    <img
                      src={property.images[0]}
                      alt={property.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-ocean-50 flex items-center justify-center text-ocean-300">No photo</div>
                  )}
                  {property.oceanFront && (
                    <span className="absolute top-4 left-4 bg-turquoise-500 text-white text-xs font-bold px-3 py-1.5 rounded-full">
                      Ocean Front
                    </span>
                  )}
                </div>
                {/* Thumbnails */}
                {property.images.slice(1, 3).map((img, i) => (
                  <div key={i} className="relative overflow-hidden col-span-1 row-span-1">
                    <img src={img} alt={`Photo ${i + 2}`} className="w-full h-full object-cover" />
                  </div>
                ))}
                {property.images.length < 3 && <div className="bg-gray-100 col-span-1 row-span-1" />}
              </div>
            </div>

            {/* Header Info */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                      {typeLabel(property.propertyType)} · MLS# {property.mlsNumber}
                    </span>
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                    {property.title}
                  </h1>
                  <div className="flex items-center gap-1 text-gray-500 text-sm">
                    <MapPin className="w-4 h-4 text-ocean-400" />
                    <span>{property.address}, {property.area}, {islandLabel(property.island)}</span>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center hover:bg-red-50 hover:border-red-200 transition-colors" aria-label="Save">
                    <Heart className="w-5 h-5 text-gray-400" />
                  </button>
                  <button className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center hover:bg-ocean-50 hover:border-ocean-200 transition-colors" aria-label="Share">
                    <Share2 className="w-5 h-5 text-gray-400" />
                  </button>
                </div>
              </div>

              {/* Price & Key Stats */}
              <div className="flex flex-wrap items-center gap-4 py-4 border-y border-gray-100">
                <div>
                  <span className="font-display text-4xl font-bold text-ocean-500">
                    {formatPrice(property.price)}
                  </span>
                  {property.pricePerSqFt && (
                    <span className="text-gray-400 text-sm ml-2">
                      {formatPrice(property.pricePerSqFt)}/sqft
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-6 text-sm">
                  {property.bedrooms > 0 && (
                    <div className="flex items-center gap-1.5 text-gray-700">
                      <Bed className="w-4 h-4 text-gray-400" />
                      <span><strong>{property.bedrooms}</strong> Bedrooms</span>
                    </div>
                  )}
                  {property.bathrooms > 0 && (
                    <div className="flex items-center gap-1.5 text-gray-700">
                      <Bath className="w-4 h-4 text-gray-400" />
                      <span><strong>{property.bathrooms}</strong> Bathrooms</span>
                    </div>
                  )}
                  {property.sqft > 0 && (
                    <div className="flex items-center gap-1.5 text-gray-700">
                      <Square className="w-4 h-4 text-gray-400" />
                      <span><strong>{property.sqft.toLocaleString()}</strong> sq ft</span>
                    </div>
                  )}
                  {property.lotSize && (
                    <div className="flex items-center gap-1.5 text-gray-700">
                      <Square className="w-4 h-4 text-gray-400" />
                      <span><strong>{property.lotSize}</strong> acres</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick stats */}
              <div className="grid grid-cols-3 gap-4 mt-4 text-center">
                {property.yearBuilt && (
                  <div>
                    <p className="text-gray-400 text-xs mb-0.5">Year Built</p>
                    <p className="font-semibold text-gray-800">{property.yearBuilt}</p>
                  </div>
                )}
                <div>
                  <p className="text-gray-400 text-xs mb-0.5">Days on Market</p>
                  <p className="font-semibold text-gray-800">{property.daysOnMarket}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-xs mb-0.5 flex items-center justify-center gap-1">
                    <Eye className="w-3 h-3" /> Views
                  </p>
                  <p className="font-semibold text-gray-800">{property.views.toLocaleString()}</p>
                </div>
              </div>
            </div>

            {/* Highlights */}
            {highlights.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h2 className="font-display text-xl font-bold text-gray-900 mb-4">Property Highlights</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {highlights.map(({ icon: Icon, label }) => (
                    <div
                      key={label}
                      className="flex flex-col items-center gap-2 p-3 rounded-xl bg-ocean-50 text-center"
                    >
                      <Icon className="w-5 h-5 text-ocean-500" />
                      <span className="text-xs font-semibold text-ocean-700">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="font-display text-xl font-bold text-gray-900 mb-4">About This Property</h2>
              <p className="text-gray-600 leading-relaxed">{property.description}</p>
            </div>

            {/* Features */}
            {property.features.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h2 className="font-display text-xl font-bold text-gray-900 mb-4">Features & Amenities</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-4">
                  {property.features.map((feature) => (
                    <div key={feature} className="flex items-center gap-2 text-sm text-gray-700">
                      <Check className="w-4 h-4 text-ocean-500 flex-shrink-0" />
                      {feature}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Financial Details */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="font-display text-xl font-bold text-gray-900 mb-4">Financial Details</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                <div>
                  <p className="text-gray-400 text-xs mb-1">Listing Price</p>
                  <p className="font-bold text-gray-900">{formatPrice(property.price)}</p>
                </div>
                {property.pricePerSqFt && (
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Price per Sq Ft</p>
                    <p className="font-bold text-gray-900">{formatPrice(property.pricePerSqFt)}</p>
                  </div>
                )}
                {property.hoaFees && (
                  <div>
                    <p className="text-gray-400 text-xs mb-1">HOA / Strata Fees</p>
                    <p className="font-bold text-gray-900">{formatPrice(property.hoaFees)}/mo</p>
                  </div>
                )}
                {property.annualTaxes && (
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Annual Taxes</p>
                    <p className="font-bold text-gray-900">{formatPrice(property.annualTaxes)}/yr</p>
                  </div>
                )}
              </div>
            </div>

            {/* Mortgage Calculator */}
            <div>
              <h2 className="font-display text-xl font-bold text-gray-900 mb-4">Estimate Your Payment</h2>
              <MortgageCalculator />
            </div>

            {/* Similar Properties */}
            {similar.length > 0 && (
              <div>
                <h2 className="font-display text-xl font-bold text-gray-900 mb-4">Similar Properties</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {similar.map((p) => (
                    <PropertyCard key={p.id} property={p} compact />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Contact / Agent sidebar */}
          <div className="space-y-5">
            {/* Sticky Agent Card */}
            <div className="bg-white rounded-2xl shadow-md p-6 sticky top-20">
              <div className="flex items-center gap-3 mb-5">
                {property.agent.photo ? (
                  <img
                    src={property.agent.photo}
                    alt={property.agent.name}
                    className="w-14 h-14 rounded-full object-cover border-2 border-ocean-100"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-ocean-100 flex items-center justify-center">
                    <span className="text-ocean-500 font-bold text-xl">
                      {property.agent.name.charAt(0)}
                    </span>
                  </div>
                )}
                <div>
                  <p className="font-semibold text-gray-900">{property.agent.name}</p>
                  <p className="text-xs text-gray-500">{property.agent.brokerage}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <span className="text-xs font-semibold text-gray-700">{property.agent.rating}</span>
                    <span className="text-xs text-gray-400">({property.agent.reviewCount} reviews)</span>
                    {property.agent.verified && (
                      <span className="flex items-center gap-0.5 text-xs text-ocean-600 font-medium ml-1">
                        <Shield className="w-3 h-3" /> Verified
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Inquiry Form */}
              <form className="space-y-3" onSubmit={(e) => e.preventDefault()}>
                <p className="text-sm font-semibold text-gray-700 mb-1">Contact Agent</p>
                <input
                  type="text"
                  placeholder="Your Name"
                  className="input-field text-sm"
                  required
                />
                <input
                  type="email"
                  placeholder="Email Address"
                  className="input-field text-sm"
                  required
                />
                <input
                  type="tel"
                  placeholder="Phone (optional)"
                  className="input-field text-sm"
                />
                <textarea
                  rows={3}
                  placeholder={`I'm interested in ${property.title}...`}
                  className="input-field text-sm resize-none"
                  defaultValue={`Hello, I'm interested in ${property.title} listed at ${formatPrice(property.price)}. Please contact me with more information.`}
                />
                <button type="submit" className="btn-primary w-full">
                  Request Information
                </button>
                <button type="button" className="btn-outline w-full flex items-center justify-center gap-2 text-sm py-2.5">
                  <Calendar className="w-4 h-4" />
                  Schedule a Viewing
                </button>
              </form>

              {/* Direct contact */}
              <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
                <a
                  href={`tel:${property.agent.phone}`}
                  className="flex items-center gap-2 text-sm text-gray-600 hover:text-ocean-500 transition-colors"
                >
                  <Phone className="w-4 h-4 text-gray-400" />
                  {property.agent.phone}
                </a>
                <a
                  href={`mailto:${property.agent.email}`}
                  className="flex items-center gap-2 text-sm text-gray-600 hover:text-ocean-500 transition-colors"
                >
                  <Mail className="w-4 h-4 text-gray-400" />
                  {property.agent.email}
                </a>
              </div>

              <p className="text-xs text-gray-400 mt-4 text-center">
                🔒 Your information is kept private and secure
              </p>
            </div>

            {/* Trust Notice */}
            <div className="bg-ocean-50 rounded-2xl p-4">
              <div className="flex items-start gap-2">
                <Shield className="w-5 h-5 text-ocean-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-ocean-800 mb-1">Safe & Verified Listing</p>
                  <p className="text-xs text-ocean-600 leading-relaxed">
                    This listing is verified through the Bahamas MLS and represented by a BREA-licensed agent. Always arrange viewings through our platform.
                  </p>
                </div>
              </div>
            </div>

            {/* MLS Info */}
            <div className="bg-white rounded-2xl shadow-sm p-4">
              <p className="text-xs text-gray-400 text-center leading-relaxed">
                MLS# {property.mlsNumber} · Listed {property.daysOnMarket} days ago<br />
                Data provided by Bahamas MLS
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

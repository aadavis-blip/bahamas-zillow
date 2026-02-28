import { Metadata } from 'next';
import Link from 'next/link';
import { Star, Shield, Phone, Mail, MapPin, CheckCircle, Award, TrendingUp } from 'lucide-react';
import { sampleAgents } from '@/data/properties';

export const metadata: Metadata = {
  title: 'Find a Real Estate Agent',
  description: 'Connect with verified, BREA-licensed Bahamas real estate agents specializing in Nassau, Paradise Island, and Eleuthera.',
};

function islandLabel(island: string): string {
  const map: Record<string, string> = {
    NASSAU: 'Nassau', PARADISE_ISLAND: 'Paradise Island', ELEUTHERA: 'Eleuthera',
    HARBOUR_ISLAND: 'Harbour Island', GRAND_BAHAMA: 'Grand Bahama', EXUMA: 'Exuma',
  };
  return map[island] || island;
}

function StarRating({ rating, count }: { rating: number; count: number }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`w-3.5 h-3.5 ${i < Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'}`}
        />
      ))}
      <span className="text-xs font-semibold text-gray-700 ml-1">{rating}</span>
      <span className="text-xs text-gray-400">({count})</span>
    </div>
  );
}

export default function AgentsPage() {
  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Hero */}
      <div className="bg-ocean-500 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl font-bold mb-3">Find Your Perfect Agent</h1>
          <p className="text-ocean-100 text-lg max-w-2xl">
            Every agent on BahamasHomes is BREA-licensed and background-verified. We only work with the best in the business.
          </p>
          <div className="flex flex-wrap gap-4 mt-6">
            {[
              { icon: Shield, text: 'BREA Licensed' },
              { icon: CheckCircle, text: 'Background Verified' },
              { icon: Award, text: 'Performance Rated' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-turquoise-200 text-sm">
                <Icon className="w-4 h-4" />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Agent Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {sampleAgents.map((agent) => (
            <div key={agent.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow">
              {/* Agent header */}
              <div className="relative h-28 bg-gradient-to-br from-ocean-400 to-ocean-600">
                <div className="absolute -bottom-8 left-6">
                  {agent.photo ? (
                    <img
                      src={agent.photo}
                      alt={agent.name}
                      className="w-16 h-16 rounded-full object-cover border-3 border-white shadow-md"
                      style={{ border: '3px solid white' }}
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-white border-3 border-white shadow-md flex items-center justify-center">
                      <span className="text-ocean-500 font-bold text-xl">{agent.name.charAt(0)}</span>
                    </div>
                  )}
                </div>
                <div className="absolute top-3 right-3 flex gap-1.5">
                  {agent.verified && (
                    <span className="flex items-center gap-1 bg-white/20 text-white text-xs px-2 py-1 rounded-full font-medium">
                      <Shield className="w-3 h-3" /> Verified
                    </span>
                  )}
                  {agent.breaMember && (
                    <span className="bg-turquoise-400/30 text-white text-xs px-2 py-1 rounded-full font-medium">
                      BREA
                    </span>
                  )}
                </div>
              </div>

              <div className="pt-10 px-6 pb-6">
                <h3 className="font-display text-xl font-bold text-gray-900 mb-0.5">{agent.name}</h3>
                <p className="text-sm text-gray-500 mb-2">{agent.brokerage}</p>
                <StarRating rating={agent.rating} count={agent.reviewCount} />

                {/* Islands */}
                <div className="flex items-center gap-1 mt-3 flex-wrap">
                  <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                  {agent.island.map((island) => (
                    <span key={island} className="text-xs bg-ocean-50 text-ocean-600 px-2 py-0.5 rounded-full font-medium">
                      {islandLabel(island)}
                    </span>
                  ))}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-3 my-4 py-4 border-y border-gray-100 text-center">
                  <div>
                    <p className="text-lg font-bold text-gray-900">{agent.yearsExperience}</p>
                    <p className="text-xs text-gray-400">Years Exp.</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-gray-900">{agent.totalListings}</p>
                    <p className="text-xs text-gray-400">Listings</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-gray-900">{agent.totalSold}</p>
                    <p className="text-xs text-gray-400">Sold</p>
                  </div>
                </div>

                {/* Specialties */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {agent.specialties.map((spec) => (
                    <span key={spec} className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">
                      {spec}
                    </span>
                  ))}
                </div>

                {/* Bio preview */}
                {agent.bio && (
                  <p className="text-sm text-gray-500 line-clamp-2 mb-4">{agent.bio}</p>
                )}

                {/* Contact Buttons */}
                <div className="flex gap-2">
                  <a
                    href={`tel:${agent.phone}`}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-ocean-500 hover:bg-ocean-600 text-white rounded-xl text-sm font-semibold transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    Call
                  </a>
                  <a
                    href={`mailto:${agent.email}`}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 border-2 border-ocean-500 text-ocean-500 hover:bg-ocean-50 rounded-xl text-sm font-semibold transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    Email
                  </a>
                </div>

                <Link
                  href={`/properties?agent=${agent.id}`}
                  className="mt-2 block text-center text-xs text-gray-400 hover:text-ocean-500 transition-colors"
                >
                  View {agent.totalListings} active listings →
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Are You An Agent CTA */}
        <div className="bg-gradient-to-br from-ocean-500 to-ocean-700 rounded-3xl p-8 md:p-12 text-white">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="font-display text-3xl font-bold mb-3">Join BahamasHomes as an Agent</h2>
              <p className="text-ocean-100 leading-relaxed mb-4">
                List your properties, generate qualified leads, and reach thousands of serious buyers — including international investors searching from the US, Canada, and Europe.
              </p>
              <ul className="space-y-2">
                {[
                  'Free basic listing tier',
                  'Featured "Premier Agent" placement',
                  'Lead management dashboard',
                  'Market analytics & reports',
                  'BREA-verified badge',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-ocean-100">
                    <CheckCircle className="w-4 h-4 text-turquoise-300 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-3">
              <Link
                href="/agents/list-property"
                className="w-full text-center bg-white text-ocean-600 font-bold py-4 px-8 rounded-xl hover:bg-ocean-50 transition-colors text-lg"
              >
                Get Started Free
              </Link>
              <Link
                href="/agents/pricing"
                className="w-full text-center border-2 border-white/40 text-white font-semibold py-3 px-8 rounded-xl hover:bg-white/10 transition-colors"
              >
                View Agent Plans
              </Link>
              <p className="text-center text-xs text-ocean-200">
                Must hold an active BREA license to register as an agent.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

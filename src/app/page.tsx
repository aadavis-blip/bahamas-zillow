import Link from 'next/link';
import { Search, MapPin, TrendingUp, Shield, Zap, Users, ChevronRight, Home, Building2, TreePine, Waves } from 'lucide-react';
import PropertyCard from '@/components/PropertyCard';
import NewsCard from '@/components/NewsCard';
import MortgageCalculator from '@/components/MortgageCalculator';
import { sampleProperties, marketStats } from '@/data/properties';
import { getAllNews } from '@/lib/rss';

export const revalidate = 1800;

const islands = [
  { id: 'NASSAU', label: 'Nassau', emoji: '🏙️', count: 184, img: 'https://images.unsplash.com/photo-1516156008625-3a9d6067fab5?w=600' },
  { id: 'PARADISE_ISLAND', label: 'Paradise Island', emoji: '🌴', count: 47, img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600' },
  { id: 'ELEUTHERA', label: 'Eleuthera', emoji: '🏖️', count: 93, img: 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=600' },
];

const propertyTypes = [
  { type: 'SINGLE_FAMILY', label: 'Houses', icon: Home, color: 'text-ocean-500 bg-ocean-50' },
  { type: 'CONDO', label: 'Condos', icon: Building2, color: 'text-turquoise-600 bg-turquoise-50' },
  { type: 'LAND', label: 'Land', icon: TreePine, color: 'text-emerald-600 bg-emerald-50' },
  { type: 'VILLA', label: 'Villas', icon: Waves, color: 'text-sand-600 bg-sand-50' },
];

const trustPoints = [
  { icon: Shield, title: 'BREA Verified Agents', desc: 'Every agent is licensed and verified through the Bahamas Real Estate Association.' },
  { icon: Zap, title: 'Live MLS Data', desc: 'Listings are synced directly from the Bahamas MLS — accurate and up to date.' },
  { icon: Users, title: 'Trusted by Thousands', desc: 'Buyers, sellers, and agents across Nassau, Eleuthera, and beyond rely on BahamasHomes.' },
];

export default async function HomePage() {
  const featuredProperties = sampleProperties.filter((p) => p.oceanFront || p.price > 1000000).slice(0, 4);
  const news = await getAllNews();
  const latestNews = news.slice(0, 3);

  return (
    <div>
      {/* ── HERO ── */}
      <section className="relative min-h-[580px] flex items-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1600&q=80"
            alt="Bahamas turquoise waters"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ocean-900/85 via-ocean-800/65 to-ocean-700/40" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-4">
              <span className="flex items-center gap-1.5 bg-turquoise-400/20 border border-turquoise-400/40 text-turquoise-200 text-xs font-semibold px-3 py-1.5 rounded-full">
                <span className="w-1.5 h-1.5 bg-turquoise-400 rounded-full animate-pulse" />
                Live MLS Listings
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-4">
              Find Your Perfect
              <br />
              <span className="text-turquoise-300">Bahamas Home</span>
            </h1>
            <p className="text-ocean-100 text-lg mb-8 leading-relaxed">
              Nassau • Paradise Island • Eleuthera<br />
              The Bahamas' most complete real estate platform — trusted by buyers, sellers, and agents.
            </p>

            {/* Search Bar */}
            <div className="bg-white rounded-2xl shadow-2xl p-2 flex flex-col sm:flex-row gap-2">
              <div className="flex-1 flex items-center gap-2 px-3">
                <Search className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search by area, MLS#, or address..."
                  className="flex-1 py-2.5 text-gray-800 placeholder-gray-400 outline-none text-sm"
                />
              </div>
              <div className="flex items-center gap-2 px-3 border-t sm:border-t-0 sm:border-l border-gray-100">
                <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <select className="py-2.5 text-sm text-gray-700 outline-none bg-transparent">
                  <option value="">All Islands</option>
                  <option value="NASSAU">Nassau</option>
                  <option value="PARADISE_ISLAND">Paradise Island</option>
                  <option value="ELEUTHERA">Eleuthera</option>
                </select>
              </div>
              <Link
                href="/properties"
                className="btn-primary flex items-center justify-center gap-2 sm:px-8 py-3 rounded-xl"
              >
                <Search className="w-4 h-4" />
                Search
              </Link>
            </div>

            {/* Quick filters */}
            <div className="flex flex-wrap gap-2 mt-4">
              {['Ocean Front', 'Under $500K', 'Paradise Island', 'Eleuthera'].map((tag) => (
                <Link
                  key={tag}
                  href={`/properties?q=${encodeURIComponent(tag)}`}
                  className="text-xs bg-white/15 hover:bg-white/25 text-white border border-white/25 px-3 py-1.5 rounded-full transition-colors"
                >
                  {tag}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── MARKET STATS BANNER ── */}
      <section className="bg-ocean-500 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { label: 'Active Listings', value: '324', sub: 'Nassau, Eleuthera & More' },
              { label: 'Nassau Median Price', value: '$620K', sub: 'Up 8% year-over-year' },
              { label: 'Avg Days on Market', value: '41', sub: 'Nassau area average' },
              { label: 'Verified Agents', value: '38', sub: 'BREA licensed professionals' },
            ].map(({ label, value, sub }) => (
              <div key={label}>
                <div className="text-2xl md:text-3xl font-display font-bold text-white mb-0.5">{value}</div>
                <div className="text-sm font-semibold text-turquoise-200 mb-0.5">{label}</div>
                <div className="text-xs text-ocean-200">{sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PROPERTY TYPES ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-center justify-between mb-8">
          <h2 className="section-header">Browse by Type</h2>
          <Link href="/properties" className="text-ocean-500 hover:text-ocean-600 text-sm font-semibold flex items-center gap-1">
            View all <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {propertyTypes.map(({ type, label, icon: Icon, color }) => (
            <Link
              key={type}
              href={`/properties?type=${type}`}
              className="group flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-transparent hover:border-ocean-200 bg-gray-50 hover:bg-white transition-all shadow-sm hover:shadow-md"
            >
              <div className={`w-14 h-14 rounded-2xl ${color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                <Icon className="w-7 h-7" />
              </div>
              <span className="font-semibold text-gray-800 group-hover:text-ocean-500 transition-colors">{label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── FEATURED PROPERTIES ── */}
      <section className="bg-gray-50 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="section-header">Featured Properties</h2>
              <p className="text-gray-500 mt-1">Handpicked listings from Nassau, Paradise Island & Eleuthera</p>
            </div>
            <Link href="/properties" className="hidden sm:flex items-center gap-1 text-ocean-500 hover:text-ocean-600 text-sm font-semibold">
              See all listings <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProperties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
          <div className="text-center mt-8">
            <Link href="/properties" className="btn-outline inline-flex items-center gap-2">
              View All {sampleProperties.length} Listings <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── ISLANDS ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="mb-8">
          <h2 className="section-header">Explore by Island</h2>
          <p className="text-gray-500 mt-1">Each island is a distinct market — find your fit</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {islands.map(({ id, label, emoji, count, img }) => {
            const stats = marketStats[id as keyof typeof marketStats];
            return (
              <Link
                key={id}
                href={`/properties?island=${id}`}
                className="group relative overflow-hidden rounded-2xl h-56 block"
              >
                <img
                  src={img}
                  alt={label}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-2xl mb-0.5">{emoji}</p>
                      <h3 className="font-display text-xl font-bold text-white">{label}</h3>
                      <p className="text-white/70 text-sm">{count} listings available</p>
                    </div>
                    {stats && (
                      <div className="text-right">
                        <p className="text-turquoise-300 text-sm font-semibold">Median</p>
                        <p className="text-white font-bold">
                          ${(stats.medianPrice / 1000).toFixed(0)}K
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ── MORTGAGE CALCULATOR ── */}
      <section id="calculator" className="bg-gray-50 py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="section-header">Mortgage Calculator</h2>
            <p className="text-gray-500 mt-2">Estimate your monthly payment with Bahamian bank rates</p>
          </div>
          <MortgageCalculator />
        </div>
      </section>

      {/* ── LATEST NEWS ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="section-header">Bahamas Real Estate News</h2>
            <p className="text-gray-500 mt-1">Live from Tribune 242 · Eyewitness News · OurNews</p>
          </div>
          <Link href="/news" className="text-ocean-500 hover:text-ocean-600 text-sm font-semibold flex items-center gap-1">
            All news <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {latestNews.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      </section>

      {/* ── TRUST SECTION ── */}
      <section className="bg-ocean-500 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl font-bold text-white">Why BahamasHomes?</h2>
            <p className="text-ocean-100 mt-2">Built for the Bahamas. Trusted by its people.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {trustPoints.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="text-center">
                <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-7 h-7 text-turquoise-300" />
                </div>
                <h3 className="font-semibold text-white text-lg mb-2">{title}</h3>
                <p className="text-ocean-100 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── AGENT CTA ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-gradient-to-br from-sand-50 to-sand-100 rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <h2 className="font-display text-3xl font-bold text-gray-900 mb-3">Are You an Agent or Broker?</h2>
            <p className="text-gray-600 max-w-lg">
              List your properties on the Bahamas' fastest-growing real estate platform. Reach international buyers, generate qualified leads, and grow your business.
            </p>
            <ul className="mt-4 space-y-1.5">
              {['Free basic listings', 'Lead generation tools', 'Market analytics dashboard', 'BREA member verified badge'].map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm text-gray-700">
                  <span className="w-5 h-5 rounded-full bg-ocean-500 flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs">✓</span>
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-3 flex-shrink-0">
            <Link href="/agents/list-property" className="btn-primary whitespace-nowrap text-center">
              List Your Property Free
            </Link>
            <Link href="/agents" className="btn-outline whitespace-nowrap text-center">
              Browse Agent Plans
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

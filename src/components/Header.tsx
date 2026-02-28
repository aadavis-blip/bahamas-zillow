'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X, Home, MapPin, Newspaper, Users, Calculator, Phone } from 'lucide-react';

const navLinks = [
  { href: '/properties', label: 'Buy', icon: Home },
  { href: '/properties?status=RENTAL', label: 'Rent', icon: MapPin },
  { href: '/agents', label: 'Agents', icon: Users },
  { href: '/news', label: 'News', icon: Newspaper },
  { href: '/#calculator', label: 'Calculator', icon: Calculator },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-9 h-9 rounded-lg bg-ocean-500 flex items-center justify-center">
              <span className="text-white font-bold text-sm">BH</span>
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-display font-bold text-ocean-500 text-lg leading-none">BahamasHomes</span>
              <span className="text-xs text-sand-500 font-medium tracking-wide">Real Estate</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="px-4 py-2 text-gray-700 hover:text-ocean-500 font-medium text-sm rounded-lg hover:bg-ocean-50 transition-all duration-150"
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/contact"
              className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-ocean-500 font-medium transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>+1 (242) 555-0100</span>
            </Link>
            <Link href="/agents/list-property" className="btn-primary text-sm py-2 px-4">
              List Your Property
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white shadow-lg">
          <nav className="px-4 py-3 space-y-1">
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-3 px-3 py-3 text-gray-700 hover:text-ocean-500 hover:bg-ocean-50 rounded-lg font-medium transition-all"
                onClick={() => setMobileOpen(false)}
              >
                <Icon className="w-5 h-5" />
                {label}
              </Link>
            ))}
            <div className="pt-2 border-t border-gray-100">
              <Link
                href="/agents/list-property"
                className="block w-full text-center btn-primary text-sm"
                onClick={() => setMobileOpen(false)}
              >
                List Your Property
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

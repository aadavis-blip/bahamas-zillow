import Link from 'next/link';
import { MapPin, Phone, Mail, Facebook, Instagram, Linkedin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-ocean-500 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center">
                <span className="text-ocean-500 font-bold text-sm">BH</span>
              </div>
              <div>
                <span className="font-display font-bold text-white text-lg block leading-none">BahamasHomes</span>
                <span className="text-turquoise-300 text-xs font-medium tracking-wide">Real Estate</span>
              </div>
            </div>
            <p className="text-ocean-100 text-sm leading-relaxed mb-4">
              The Bahamas' most trusted real estate platform. Find, buy, sell, and rent properties across Nassau, Paradise Island, and Eleuthera.
            </p>
            <div className="flex items-center gap-1 text-sm text-ocean-100 mb-2">
              <MapPin className="w-4 h-4 flex-shrink-0 text-turquoise-300" />
              <span>Charlotte Street, Nassau, Bahamas</span>
            </div>
            <div className="flex items-center gap-1 text-sm text-ocean-100 mb-2">
              <Phone className="w-4 h-4 flex-shrink-0 text-turquoise-300" />
              <span>+1 (242) 555-0100</span>
            </div>
            <div className="flex items-center gap-1 text-sm text-ocean-100">
              <Mail className="w-4 h-4 flex-shrink-0 text-turquoise-300" />
              <span>hello@bahamashomes.bs</span>
            </div>
          </div>

          {/* Properties */}
          <div>
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Properties</h3>
            <ul className="space-y-2.5">
              {[
                { href: '/properties?island=NASSAU', label: 'Nassau Homes' },
                { href: '/properties?island=PARADISE_ISLAND', label: 'Paradise Island' },
                { href: '/properties?island=ELEUTHERA', label: 'Eleuthera' },
                { href: '/properties?status=RENTAL', label: 'Rentals' },
                { href: '/properties?type=LAND', label: 'Land for Sale' },
                { href: '/properties?type=COMMERCIAL', label: 'Commercial' },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-ocean-100 hover:text-turquoise-300 text-sm transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Resources</h3>
            <ul className="space-y-2.5">
              {[
                { href: '/agents', label: 'Find an Agent' },
                { href: '/agents/list-property', label: 'List Your Property' },
                { href: '/news', label: 'Bahamas Real Estate News' },
                { href: '/#calculator', label: 'Mortgage Calculator' },
                { href: '/guides/nassau', label: 'Nassau Area Guide' },
                { href: '/guides/eleuthera', label: 'Eleuthera Area Guide' },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-ocean-100 hover:text-turquoise-300 text-sm transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Trust & Legal */}
          <div>
            <h3 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Trust & Safety</h3>
            <ul className="space-y-2.5">
              {[
                { href: '/about', label: 'About BahamasHomes' },
                { href: '/privacy', label: 'Privacy Policy' },
                { href: '/terms', label: 'Terms of Service' },
                { href: '/fair-housing', label: 'Fair Housing Notice' },
                { href: '/contact', label: 'Contact Us' },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-ocean-100 hover:text-turquoise-300 text-sm transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
            {/* Social */}
            <div className="mt-6">
              <p className="text-sm font-semibold text-white mb-3">Follow Us</p>
              <div className="flex gap-3">
                {[
                  { icon: Facebook, href: '#', label: 'Facebook' },
                  { icon: Instagram, href: '#', label: 'Instagram' },
                  { icon: Linkedin, href: '#', label: 'LinkedIn' },
                ].map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    className="w-9 h-9 rounded-lg bg-ocean-400 hover:bg-turquoise-500 flex items-center justify-center transition-colors"
                  >
                    <Icon className="w-4 h-4 text-white" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-ocean-400 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-ocean-100 text-sm text-center sm:text-left">
            © {new Date().getFullYear()} BahamasHomes. All rights reserved. Licensed with the Bahamas Real Estate Association (BREA).
          </p>
          <div className="flex items-center gap-4">
            <span className="text-xs text-ocean-200 bg-ocean-400 px-3 py-1 rounded-full">BREA Member</span>
            <span className="text-xs text-ocean-200 bg-ocean-400 px-3 py-1 rounded-full">Verified Listings</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

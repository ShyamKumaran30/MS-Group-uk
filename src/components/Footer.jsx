import React from 'react';
import { Link } from 'react-router-dom';
import MSLogo from './MSLogo';

export default function Footer() {
  return (
    <footer className="border-t border-blush-200 bg-gradient-to-b from-blush-50 to-flame-50 text-plum-700">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="space-y-4">
          <MSLogo size="md" />
          <p className="text-sm leading-relaxed text-plum-700">
            West Midlands’ premier multi-brand culinary house, global catering collective,
            and A-to-Z luxury event management group.
          </p>
        </div>

        <div>
          <h4 className="font-serif text-flame-600 text-base font-bold mb-3">Our Brands</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/venues?city=Dudley" className="hover:text-flame-600">Dosa Corner — Dudley</Link></li>
            <li><Link to="/venues?city=Birmingham" className="hover:text-flame-600">Birmingham Chicken Shops</Link></li>
            <li><Link to="/events" className="hover:text-flame-600">The Sovereign Ballroom</Link></li>
            <li><Link to="/events" className="hover:text-flame-600">Midland Sapphire Pavilion</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-flame-600 text-base font-bold mb-3">Global Cuisines</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/catering" className="hover:text-flame-600">British Heritage & Carvery</Link></li>
            <li><Link to="/catering" className="hover:text-flame-600">Indian Royal & South Indian</Link></li>
            <li><Link to="/catering" className="hover:text-flame-600">West & East African</Link></li>
            <li><Link to="/catering" className="hover:text-flame-600">Cantonese & Turkish Ocakbasi</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-flame-600 text-base font-bold mb-3">West Midlands Concierge</h4>
          <p className="text-sm text-plum-700">
            42 Castle Street, Dudley, DY1 1LA<br />
            15 Pershore Street, Birmingham, B5 4RU
          </p>
          <p className="mt-3 text-sm text-blush-600 font-semibold">
            +44 (0) 1384 550 900<br />
            concierge@msgroupuk.co.uk
          </p>
        </div>
      </div>

      <div className="border-t border-blush-200 bg-white/70 py-5 px-4 text-center text-xs text-plum-500">
        &copy; {new Date().getFullYear()} MS Group UK Ltd. All rights reserved. Powered by a 15-node stateless hospitality cluster.
      </div>
    </footer>
  );
}

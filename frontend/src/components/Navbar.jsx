import React, { useState, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, Server } from 'lucide-react';
import MSLogo from './MSLogo';
import { fetchClusterHealth } from '../api/client';

const NAV_LINKS = [
  { to: '/', label: 'Our Story' },
  { to: '/venues', label: 'Venues & Dining' },
  { to: '/catering', label: 'Global Catering' },
  { to: '/events', label: 'Party Halls & A-to-Z' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [nodeId, setNodeId] = useState(null);

  useEffect(() => {
    let mounted = true;
    fetchClusterHealth()
      .then((res) => {
        if (mounted && res?.node?.nodeId) {
          setNodeId(res.node.nodeId);
        }
      })
      .catch(() => {
        if (mounted) setNodeId('preview-mode');
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-blush-200 bg-white/90 backdrop-blur-xl shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <Link to="/" onClick={() => setMobileOpen(false)}>
          <MSLogo size="md" />
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `text-sm tracking-wide transition-colors ${
                  isActive
                    ? 'text-flame-600 font-bold'
                    : 'text-plum-700 hover:text-blush-600 font-medium'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {nodeId && (
            <span
              title="Active 15-Server Cluster Worker"
              className="inline-flex items-center gap-1.5 rounded-full border border-blush-300 bg-blush-50 px-3 py-1 text-[11px] font-semibold text-blush-600"
            >
              <Server className="w-3 h-3 text-flame-600" />
              {nodeId}
            </span>
          )}
          <Link
            to="/events"
            className="rounded-full bg-gradient-to-r from-rose-600 via-pink-500 to-flame-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-md shadow-rose-500/25 hover:brightness-105 transition"
          >
            Book Event
          </Link>
        </div>

        <button
          type="button"
          className="md:hidden p-2 rounded-lg border border-rose-300 bg-rose-100 text-rose-700"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle Navigation"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-blush-200 bg-white px-6 py-5 space-y-4">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block text-base ${isActive ? 'text-flame-600 font-bold' : 'text-plum-700 font-medium'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <Link
            to="/events"
            onClick={() => setMobileOpen(false)}
            className="block text-center rounded-full bg-gradient-to-r from-flame-600 to-blush-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
          >
            Plan Your Event
          </Link>
        </div>
      )}
    </header>
  );
}

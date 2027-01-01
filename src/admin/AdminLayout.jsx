import React, { useState } from 'react';
import { Navigate, NavLink, Outlet, useLocation, Link } from 'react-router-dom';
import { LayoutDashboard, BookOpen, MessageSquare, Users, Mail, Settings as SettingsIcon, LogOut, Menu, X, ExternalLink, Gavel } from 'lucide-react';
import { useAdminAuth } from './AdminAuth';
import { Spinner } from './ui';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/submissions', label: 'Submissions', icon: BookOpen },
  { to: '/admin/messages', label: 'Messages', icon: MessageSquare },
  { to: '/admin/judges', label: 'Judges', icon: Gavel },
  { to: '/admin/subscribers', label: 'Subscribers', icon: Users },
  { to: '/admin/emails', label: 'Email log', icon: Mail },
  { to: '/admin/settings', label: 'Settings & prices', icon: SettingsIcon },
];

export default function AdminLayout() {
  const { admin, logout } = useAdminAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  if (admin === undefined) return <Spinner label="Checking your session…" />;
  if (!admin) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link to="/admin" className="flex items-center gap-3 px-6 h-20 border-b border-white/10">
        <img src="/images/logo/logo-192.webp" alt="Nexus Book Awards" width="80" height="80" className="w-11 h-11 shrink-0" />
        <div>
          <p className="font-serif text-xl font-bold text-white leading-none">NEXUS</p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E2BE53] mt-1">Admin</p>
        </div>
      </Link>
      <nav className="flex-1 px-3 py-5 space-y-1">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'bg-[#C59B27] text-[#0B1C2D]' : 'text-white/75 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <Icon className="w-4 h-4" /> {label}
          </NavLink>
        ))}
        <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/50 hover:text-white">
          <ExternalLink className="w-4 h-4" /> View website
        </a>
      </nav>
      <div className="p-4 border-t border-white/10">
        <p className="text-sm font-semibold text-white truncate">{admin.name}</p>
        <p className="text-xs text-white/50 truncate">{admin.email}</p>
        <button onClick={logout} className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#E2BE53] hover:text-white">
          <LogOut className="w-3.5 h-3.5" /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF8F4] lg:pl-64">
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 bg-[#0B1C2D]">{sidebar}</aside>

      {/* Mobile top bar + drawer */}
      <div className="lg:hidden sticky top-0 z-30 flex items-center justify-between h-14 px-4 bg-[#0B1C2D] text-white">
        <span className="font-serif text-lg font-bold">Nexus Admin</span>
        <button onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="w-6 h-6" /></button>
      </div>
      {open && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-[#0B1C2D] hero-in" style={{ animationDuration: '0.3s' }}>
            <button onClick={() => setOpen(false)} className="absolute right-3 top-3 text-white/70" aria-label="Close menu"><X className="w-5 h-5" /></button>
            {sidebar}
          </aside>
        </div>
      )}

      <main className="px-4 sm:px-8 py-8 max-w-7xl">
        <Outlet />
      </main>
    </div>
  );
}

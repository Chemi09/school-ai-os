'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard, Users, GraduationCap, BookOpen, School,
  DollarSign, Bell, Settings, Brain, ChevronLeft, ChevronRight,
  LogOut, Shield, Menu,
} from 'lucide-react';

interface NavItem {
  href: string;
  labelKey: string;
  icon: React.ReactNode;
  roles?: string[];
}

const navItems: NavItem[] = [
  { href: '/dashboard', labelKey: 'nav.dashboard', icon: <LayoutDashboard size={20} /> },
  { href: '/dashboard/schools', labelKey: 'nav.schools', icon: <School size={20} />, roles: ['super_admin'] },
  { href: '/dashboard/users', labelKey: 'nav.users', icon: <Users size={20} />, roles: ['super_admin', 'school_admin'] },
  { href: '/dashboard/academic', labelKey: 'nav.academic', icon: <BookOpen size={20} /> },
  { href: '/dashboard/finance', labelKey: 'nav.finance', icon: <DollarSign size={20} />, roles: ['super_admin', 'school_admin', 'accountant'] },
  { href: '/dashboard/notifications', labelKey: 'nav.notifications', icon: <Bell size={20} /> },
  { href: '/dashboard/ai', labelKey: 'nav.ai', icon: <Brain size={20} /> },
  { href: '/dashboard/settings', labelKey: 'nav.settings', icon: <Settings size={20} /> },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { user, locale, logout } = useAuth();

  const filteredItems = navItems.filter(
    (item) => !item.roles || (user && item.roles.includes(user.role))
  );

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
          <GraduationCap size={22} className="text-white" />
        </div>
        {!collapsed && (
          <div className="flex flex-col">
            <span className="text-sm font-bold text-white tracking-wide">AI School OS</span>
            <span className="text-[10px] text-white/50 uppercase tracking-widest">Enterprise</span>
          </div>
        )}
      </div>

      {/* User */}
      {!collapsed && user && (
        <div className="px-4 py-3 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">
              {user.first_name[0]}{user.last_name[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white truncate">{user.first_name} {user.last_name}</p>
              <p className="text-[10px] text-white/40 flex items-center gap-1">
                <Shield size={10} />
                {t(`role.${user.role}` as keyof typeof import('@/lib/i18n').translations.fr, locale)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {filteredItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200',
                isActive
                  ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-white shadow-lg border border-blue-500/30'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              )}
            >
              <span className={cn(isActive && 'text-blue-400')}>{item.icon}</span>
              {!collapsed && (
                <span className="font-medium">
                  {t(item.labelKey as keyof typeof import('@/lib/i18n').translations.fr, locale)}
                </span>
              )}
              {isActive && !collapsed && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-2 border-t border-white/10">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/60 hover:text-red-400 hover:bg-red-500/10 w-full transition-all"
        >
          <LogOut size={20} />
          {!collapsed && <span>{t('nav.logout', locale)}</span>}
        </button>
      </div>

      {/* Collapse */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="hidden lg:flex items-center justify-center py-3 border-t border-white/10 text-white/40 hover:text-white transition-colors"
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-xl bg-gray-900/90 text-white backdrop-blur-sm border border-white/10"
      >
        <Menu size={20} />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:relative z-40 h-screen bg-gray-900/95 backdrop-blur-xl border-r border-white/10 transition-all duration-300 flex-shrink-0',
          collapsed ? 'w-[72px]' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {sidebarContent}
      </aside>
    </>
  );
}

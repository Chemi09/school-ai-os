'use client';

import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { t } from '@/lib/i18n';
import { Bell, Sun, Moon, Globe, Search } from 'lucide-react';

export default function TopBar() {
  const { user, locale, theme, setLocale, setTheme } = useAuth();

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-gray-200 dark:border-white/10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl">
      <div className="flex items-center justify-between h-full px-4 lg:px-6">
        {/* Search */}
        <div className="flex-1 max-w-md ml-12 lg:ml-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-white/30" size={16} />
            <input
              type="text"
              placeholder={t('common.search', locale)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Language */}
          <button
            onClick={() => setLocale(locale === 'fr' ? 'en' : 'fr')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm text-gray-600 dark:text-white/60 hover:bg-gray-100 dark:hover:bg-white/5 transition-all"
          >
            <Globe size={16} />
            <span className="hidden sm:inline font-medium uppercase">{locale}</span>
          </button>

          {/* Theme */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-xl text-gray-600 dark:text-white/60 hover:bg-gray-100 dark:hover:bg-white/5 transition-all"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* Notifications */}
          <button className="relative p-2 rounded-xl text-gray-600 dark:text-white/60 hover:bg-gray-100 dark:hover:bg-white/5 transition-all">
            <Bell size={16} />
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-gray-900" />
          </button>

          {/* User */}
          {user && (
            <div className="flex items-center gap-2 pl-2 ml-2 border-l border-gray-200 dark:border-white/10">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                {user.first_name[0]}{user.last_name[0]}
              </div>
              <div className="hidden md:block">
                <p className="text-xs font-medium text-gray-900 dark:text-white">{user.first_name} {user.last_name}</p>
                <p className="text-[10px] text-gray-500 dark:text-white/40">
                  {t(`role.${user.role}` as keyof typeof import('@/lib/i18n').translations.fr, locale)}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

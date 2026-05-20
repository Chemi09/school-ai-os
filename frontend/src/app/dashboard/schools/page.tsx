'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { t } from '@/lib/i18n';
import { apiFetch } from '@/lib/api';
import { School, Search, Plus, MapPin, Phone, ChevronRight } from 'lucide-react';

interface SchoolItem {
  id: string;
  name: string;
  code: string;
  address: string;
  city: string;
  province: string;
  phone: string;
  email: string;
  type: string;
  is_active: boolean;
}

export default function SchoolsPage() {
  const { locale } = useAuth();
  const [schools, setSchools] = useState<SchoolItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function doFetch() {
      try {
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        const response = await apiFetch<{ success: boolean; data: { schools: SchoolItem[] } }>(`/schools?${params}`);
        if (response.success) setSchools(response.data.schools);
      } catch {
        setSchools([]);
      } finally {
        setLoading(false);
      }
    }
    doFetch();
  }, [search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <School size={24} className="text-blue-500" />
          {t('schools.title', locale)}
        </h1>
        <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-medium transition-all shadow-lg shadow-blue-500/20">
          <Plus size={16} />
          {t('schools.addSchool', locale)}
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-white/30" size={16} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('schools.search', locale)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full text-center py-12 text-gray-400 dark:text-white/30">{t('common.loading', locale)}</div>
        ) : schools.length === 0 ? (
          <div className="col-span-full rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-12 text-center">
            <School size={48} className="mx-auto mb-4 text-gray-300 dark:text-white/20" />
            <p className="text-gray-500 dark:text-white/40">{t('common.noData', locale)}</p>
          </div>
        ) : (
          schools.map((school) => (
            <div key={school.id} className="group rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-5 hover:border-blue-500/30 transition-all cursor-pointer hover:shadow-lg hover:shadow-blue-500/5">
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                  <School size={22} className="text-blue-500" />
                </div>
                <ChevronRight size={16} className="text-gray-400 dark:text-white/20 group-hover:text-blue-500 transition-colors" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mt-4">{school.name}</h3>
              <p className="text-xs text-gray-500 dark:text-white/40 mt-1 font-mono">{school.code}</p>
              <div className="mt-4 space-y-2">
                {school.city && (
                  <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-white/40">
                    <MapPin size={12} />
                    {school.city}, {school.province}
                  </div>
                )}
                {school.phone && (
                  <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-white/40">
                    <Phone size={12} />
                    {school.phone}
                  </div>
                )}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 dark:border-white/5">
                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium ${
                  school.is_active ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
                }`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${school.is_active ? 'bg-emerald-500' : 'bg-red-500'}`} />
                  {school.is_active ? (locale === 'fr' ? 'Active' : 'Active') : (locale === 'fr' ? 'Inactive' : 'Inactive')}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

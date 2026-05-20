'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { t } from '@/lib/i18n';
import { apiFetch } from '@/lib/api';
import { Users, Search, Plus, Shield, Mail, MoreVertical } from 'lucide-react';

interface UserItem {
  id: string;
  username: string;
  email: string;
  role: string;
  first_name: string;
  last_name: string;
  phone: string;
  is_active: boolean;
  school_name: string;
  last_login: string;
  created_at: string;
}

const ROLE_COLORS: Record<string, string> = {
  super_admin: 'bg-red-500/10 text-red-500 border-red-500/20',
  school_admin: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  teacher: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  student: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  parent: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  accountant: 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20',
};

export default function UsersPage() {
  const { locale } = useAuth();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  useEffect(() => {
    async function doFetch() {
      try {
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (roleFilter) params.set('role', roleFilter);
        params.set('limit', '50');
        const response = await apiFetch<{ success: boolean; data: { users: UserItem[] } }>(`/users?${params}`);
        if (response.success) setUsers(response.data.users);
      } catch {
        setUsers([]);
      } finally {
        setLoading(false);
      }
    }
    doFetch();
  }, [search, roleFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Users size={24} className="text-blue-500" />
            {t('users.title', locale)}
          </h1>
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-medium hover:from-blue-500 hover:to-purple-500 transition-all shadow-lg shadow-blue-500/20">
          <Plus size={16} />
          {t('users.addUser', locale)}
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-white/30" size={16} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('users.search', locale)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
        >
          <option value="">{t('common.all', locale)}</option>
          <option value="student">{t('role.student', locale)}</option>
          <option value="teacher">{t('role.teacher', locale)}</option>
          <option value="parent">{t('role.parent', locale)}</option>
          <option value="school_admin">{t('role.school_admin', locale)}</option>
          <option value="accountant">{t('role.accountant', locale)}</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-white/10">
                <th className="text-left px-6 py-4 text-xs font-medium text-gray-500 dark:text-white/40 uppercase tracking-wide">{t('common.name', locale)}</th>
                <th className="text-left px-6 py-4 text-xs font-medium text-gray-500 dark:text-white/40 uppercase tracking-wide">{t('common.email', locale)}</th>
                <th className="text-left px-6 py-4 text-xs font-medium text-gray-500 dark:text-white/40 uppercase tracking-wide">{t('auth.role', locale)}</th>
                <th className="text-left px-6 py-4 text-xs font-medium text-gray-500 dark:text-white/40 uppercase tracking-wide">{t('common.status', locale)}</th>
                <th className="text-right px-6 py-4 text-xs font-medium text-gray-500 dark:text-white/40 uppercase tracking-wide">{t('common.actions', locale)}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400 dark:text-white/30">
                    {t('common.loading', locale)}
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400 dark:text-white/30">
                    {t('common.noData', locale)}
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                          {user.first_name[0]}{user.last_name[0]}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{user.first_name} {user.last_name}</p>
                          <p className="text-xs text-gray-500 dark:text-white/40">@{user.username}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-white/60">
                        <Mail size={14} />
                        {user.email}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border ${ROLE_COLORS[user.role] || ''}`}>
                        <Shield size={12} />
                        {t(`role.${user.role}` as keyof typeof import('@/lib/i18n').translations.fr, locale)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium ${
                        user.is_active ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
                      }`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${user.is_active ? 'bg-emerald-500' : 'bg-red-500'}`} />
                        {user.is_active ? t('users.active', locale) : t('users.inactive', locale)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 text-gray-400 dark:text-white/40 transition-colors">
                        <MoreVertical size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

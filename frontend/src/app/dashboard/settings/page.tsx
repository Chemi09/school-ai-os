'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { t } from '@/lib/i18n';
import {
  Settings, User, Globe, Palette, Lock, Bell,
  Save, Camera, Sun, Moon, Check, Shield,
} from 'lucide-react';

export default function SettingsPage() {
  const { user, locale, theme, setLocale, setTheme, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone: user?.phone || '',
  });
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await updateProfile(form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {}
    setSaving(false);
  };

  const tabs = [
    { id: 'profile', icon: <User size={16} />, label: t('settings.profile', locale) },
    { id: 'appearance', icon: <Palette size={16} />, label: locale === 'fr' ? 'Apparence' : 'Appearance' },
    { id: 'security', icon: <Lock size={16} />, label: t('settings.security', locale) },
    { id: 'notifications', icon: <Bell size={16} />, label: t('notifications.title', locale) },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
        <Settings size={24} className="text-blue-500" />
        {t('settings.title', locale)}
      </h1>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Tabs */}
        <div className="lg:w-56 flex lg:flex-col gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-600 dark:text-blue-400'
                  : 'text-gray-500 dark:text-white/50 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1">
          {activeTab === 'profile' && (
            <div className="rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">{t('settings.profile', locale)}</h3>

              {/* Avatar */}
              <div className="flex items-center gap-4 mb-8">
                <div className="relative">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                    {user?.first_name[0]}{user?.last_name[0]}
                  </div>
                  <button className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center shadow-lg">
                    <Camera size={14} />
                  </button>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{user?.first_name} {user?.last_name}</p>
                  <p className="text-xs text-gray-500 dark:text-white/40 flex items-center gap-1 mt-1">
                    <Shield size={12} />
                    {t(`role.${user?.role}` as keyof typeof import('@/lib/i18n').translations.fr, locale)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-white/60 mb-1.5">{t('auth.firstName', locale)}</label>
                  <input
                    value={form.first_name}
                    onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-white/60 mb-1.5">{t('auth.lastName', locale)}</label>
                  <input
                    value={form.last_name}
                    onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-white/60 mb-1.5">{t('auth.email', locale)}</label>
                  <input
                    value={user?.email}
                    disabled
                    className="w-full px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-500 dark:text-white/40 text-sm cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-white/60 mb-1.5">{t('auth.phone', locale)}</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
              </div>

              <div className="flex justify-end mt-6">
                <button
                  onClick={handleSaveProfile}
                  disabled={saving}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-medium disabled:opacity-50 transition-all"
                >
                  {saved ? <Check size={16} /> : <Save size={16} />}
                  {saved ? (locale === 'fr' ? 'Enregistré !' : 'Saved!') : t('common.save', locale)}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-6 space-y-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {locale === 'fr' ? 'Apparence' : 'Appearance'}
              </h3>

              {/* Theme */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-white/60 mb-3">{t('settings.theme', locale)}</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setTheme('light')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      theme === 'light' ? 'border-blue-500 bg-blue-500/5' : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20'
                    }`}
                  >
                    <Sun size={24} className="mx-auto mb-2 text-amber-500" />
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{t('settings.lightMode', locale)}</p>
                  </button>
                  <button
                    onClick={() => setTheme('dark')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      theme === 'dark' ? 'border-blue-500 bg-blue-500/5' : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20'
                    }`}
                  >
                    <Moon size={24} className="mx-auto mb-2 text-blue-500" />
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{t('settings.darkMode', locale)}</p>
                  </button>
                </div>
              </div>

              {/* Language */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-white/60 mb-3">{t('settings.language', locale)}</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setLocale('fr')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      locale === 'fr' ? 'border-blue-500 bg-blue-500/5' : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20'
                    }`}
                  >
                    <Globe size={24} className="mx-auto mb-2 text-blue-500" />
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Français</p>
                  </button>
                  <button
                    onClick={() => setLocale('en')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      locale === 'en' ? 'border-blue-500 bg-blue-500/5' : 'border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20'
                    }`}
                  >
                    <Globe size={24} className="mx-auto mb-2 text-purple-500" />
                    <p className="text-sm font-medium text-gray-900 dark:text-white">English</p>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">{t('settings.changePassword', locale)}</h3>
              <div className="space-y-4 max-w-md">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-white/60 mb-1.5">
                    {locale === 'fr' ? 'Mot de passe actuel' : 'Current Password'}
                  </label>
                  <input
                    type="password"
                    value={passwordForm.current_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-white/60 mb-1.5">
                    {locale === 'fr' ? 'Nouveau mot de passe' : 'New Password'}
                  </label>
                  <input
                    type="password"
                    value={passwordForm.new_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-white/60 mb-1.5">
                    {locale === 'fr' ? 'Confirmer le mot de passe' : 'Confirm Password'}
                  </label>
                  <input
                    type="password"
                    value={passwordForm.confirm_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
                <button className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-medium transition-all">
                  <Lock size={16} />
                  {t('settings.changePassword', locale)}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                {locale === 'fr' ? 'Préférences de notification' : 'Notification Preferences'}
              </h3>
              <div className="space-y-4">
                {[
                  { label: locale === 'fr' ? 'Notifications par e-mail' : 'Email Notifications', checked: true },
                  { label: locale === 'fr' ? 'Notifications SMS' : 'SMS Notifications', checked: false },
                  { label: locale === 'fr' ? 'Alertes de paiement' : 'Payment Alerts', checked: true },
                  { label: locale === 'fr' ? 'Alertes d\'absence' : 'Absence Alerts', checked: true },
                  { label: locale === 'fr' ? 'Publication des notes' : 'Grade Publication', checked: true },
                  { label: locale === 'fr' ? 'Annonces urgentes' : 'Urgent Announcements', checked: true },
                ].map((pref, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5">
                    <span className="text-sm text-gray-700 dark:text-white/70">{pref.label}</span>
                    <button className={`relative w-11 h-6 rounded-full transition-colors ${pref.checked ? 'bg-blue-500' : 'bg-gray-300 dark:bg-white/20'}`}>
                      <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${pref.checked ? 'left-[22px]' : 'left-0.5'}`} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

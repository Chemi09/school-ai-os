'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { t } from '@/lib/i18n';
import { GraduationCap, Mail, Lock, User, Phone, Globe, Loader2, Eye, EyeOff } from 'lucide-react';

const ALLOWED_ROLES = [
  { value: 'student', labelKey: 'role.student' },
  { value: 'teacher', labelKey: 'role.teacher' },
  { value: 'parent', labelKey: 'role.parent' },
  { value: 'accountant', labelKey: 'role.accountant' },
] as const;

export default function RegisterPage() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    role: 'student',
    first_name: '',
    last_name: '',
    phone: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register, locale, setLocale } = useAuth();
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 relative overflow-hidden p-4">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-600/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px]" />
      </div>

      <button
        onClick={() => setLocale(locale === 'fr' ? 'en' : 'fr')}
        className="absolute top-6 right-6 z-10 flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10 transition-all backdrop-blur-sm"
      >
        <Globe size={16} />
        <span className="text-sm font-medium uppercase">{locale}</span>
      </button>

      <div className="w-full max-w-lg relative">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
            <GraduationCap size={24} className="text-white" />
          </div>
          <span className="text-xl font-bold text-white">AI School OS</span>
        </div>

        <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-8 shadow-2xl">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white">{t('auth.registerTitle', locale)}</h2>
            <p className="text-sm text-white/50 mt-1">
              {locale === 'fr' ? 'Rejoignez la plateforme de gestion scolaire' : 'Join the school management platform'}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-white/70 mb-1.5">{t('auth.firstName', locale)}</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={16} />
                  <input name="first_name" value={form.first_name} onChange={handleChange} required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-white/70 mb-1.5">{t('auth.lastName', locale)}</label>
                <input name="last_name" value={form.last_name} onChange={handleChange} required
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">{t('auth.username', locale)}</label>
              <input name="username" value={form.username} onChange={handleChange} required
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm" />
            </div>

            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">{t('auth.email', locale)}</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={16} />
                <input name="email" type="email" value={form.email} onChange={handleChange} required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">{t('auth.password', locale)}</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={16} />
                <input name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={handleChange} required minLength={8}
                  className="w-full pl-10 pr-12 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm" />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">{t('auth.phone', locale)}</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={16} />
                <input name="phone" value={form.phone} onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">{t('auth.role', locale)}</label>
              <select name="role" value={form.role} onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm appearance-none">
                {ALLOWED_ROLES.map((role) => (
                  <option key={role.value} value={role.value} className="bg-gray-900">
                    {t(role.labelKey as keyof typeof import('@/lib/i18n').translations.fr, locale)}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold hover:from-blue-500 hover:to-purple-500 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 mt-2">
              {loading && <Loader2 size={18} className="animate-spin" />}
              {t('auth.registerButton', locale)}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-white/40">
            {t('auth.hasAccount', locale)}{' '}
            <Link href="/login" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
              {t('auth.loginButton', locale)}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

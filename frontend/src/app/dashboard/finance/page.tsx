'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { t } from '@/lib/i18n';
import { apiFetch } from '@/lib/api';
import {
  DollarSign, TrendingUp, AlertTriangle, CheckCircle,
  CreditCard, Plus, Download,
  Clock,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

interface FinanceStats {
  total_revenue: number;
  pending_fees: number;
  paid_count: number;
  overdue_count: number;
}

const revenueData = [
  { month: 'Jan', amount: 3200 },
  { month: 'Feb', amount: 4100 },
  { month: 'Mar', amount: 3800 },
  { month: 'Apr', amount: 5500 },
  { month: 'May', amount: 4900 },
  { month: 'Jun', amount: 6200 },
];

export default function FinancePage() {
  const { locale } = useAuth();
  const [stats, setStats] = useState<FinanceStats | null>(null);
  const [, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await apiFetch<{ success: boolean; data: FinanceStats }>('/finance/stats');
        if (response.success) setStats(response.data);
      } catch {
        setStats({ total_revenue: 0, pending_fees: 0, paid_count: 0, overdue_count: 0 });
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const cards = [
    {
      title: t('finance.totalRevenue', locale),
      value: `$${(stats?.total_revenue ?? 0).toLocaleString()}`,
      icon: <TrendingUp size={20} />,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
    },
    {
      title: t('finance.pendingFees', locale),
      value: `$${(stats?.pending_fees ?? 0).toLocaleString()}`,
      icon: <Clock size={20} />,
      color: 'text-amber-500',
      bg: 'bg-amber-500/10',
    },
    {
      title: t('finance.paidCount', locale),
      value: stats?.paid_count ?? 0,
      icon: <CheckCircle size={20} />,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
    },
    {
      title: t('finance.overdueCount', locale),
      value: stats?.overdue_count ?? 0,
      icon: <AlertTriangle size={20} />,
      color: 'text-red-500',
      bg: 'bg-red-500/10',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <DollarSign size={24} className="text-emerald-500" />
          {t('finance.title', locale)}
        </h1>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-sm font-medium text-gray-700 dark:text-white/70 hover:bg-gray-50 dark:hover:bg-white/10 transition-all">
            <Download size={16} />
            {t('common.export', locale)}
          </button>
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 text-white text-sm font-medium transition-all shadow-lg shadow-emerald-500/20">
            <Plus size={16} />
            {t('finance.addPayment', locale)}
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div key={card.title} className="rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-gray-500 dark:text-white/40 uppercase tracking-wide">{card.title}</p>
              <div className={`p-2 rounded-xl ${card.bg}`}>
                <span className={card.color}>{card.icon}</span>
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-3">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Revenue Chart */}
      <div className="rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
          <TrendingUp size={18} className="text-emerald-500" />
          {locale === 'fr' ? 'Évolution des Revenus' : 'Revenue Trend'}
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={revenueData}>
            <defs>
              <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={12} />
            <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
            <Tooltip contentStyle={{ backgroundColor: 'rgba(17,24,39,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: 'white' }} />
            <Area type="monotone" dataKey="amount" stroke="#10B981" fillOpacity={1} fill="url(#colorAmount)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Payments */}
      <div className="rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <CreditCard size={18} className="text-blue-500" />
          {locale === 'fr' ? 'Paiements Récents' : 'Recent Payments'}
        </h3>
        <div className="space-y-3">
          {[
            { student: 'Jean Mulamba', amount: '$150', method: 'M-Pesa', date: '2026-05-20', status: 'confirmed' },
            { student: 'Marie Kabongo', amount: '$200', method: 'Cash', date: '2026-05-19', status: 'confirmed' },
            { student: 'Patrick Tshilombo', amount: '$75', method: 'Airtel Money', date: '2026-05-18', status: 'pending' },
            { student: 'Sarah Lumumba', amount: '$300', method: 'Orange Money', date: '2026-05-17', status: 'confirmed' },
          ].map((payment, i) => (
            <div key={i} className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                  {payment.student.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{payment.student}</p>
                  <p className="text-xs text-gray-500 dark:text-white/40">{payment.method} • {payment.date}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">{payment.amount}</p>
                <span className={`text-xs ${payment.status === 'confirmed' ? 'text-emerald-500' : 'text-amber-500'}`}>
                  {payment.status === 'confirmed'
                    ? locale === 'fr' ? 'Confirmé' : 'Confirmed'
                    : locale === 'fr' ? 'En attente' : 'Pending'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

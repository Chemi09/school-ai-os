'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { t } from '@/lib/i18n';
import { apiFetch } from '@/lib/api';
import {
  Users, GraduationCap, DollarSign, UserCheck, School, BookOpen,
  TrendingUp, AlertTriangle, Activity, ArrowUpRight, ArrowDownRight,
  Clock, CalendarDays, Brain,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell,
} from 'recharts';

interface DashboardStats {
  total_students: number;
  total_teachers: number;
  total_parents: number;
  total_revenue: number;
  unpaid_fees: number;
  total_schools_or_classes: number;
  attendance_rate: number;
  recent_activity: Array<{
    id: string;
    action: string;
    entity_type: string;
    first_name?: string;
    last_name?: string;
    created_at: string;
  }>;
}

const CHART_COLORS = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#06B6D4'];

const mockChartData = [
  { month: 'Jan', revenue: 4500, students: 120 },
  { month: 'Feb', revenue: 5200, students: 135 },
  { month: 'Mar', revenue: 4800, students: 142 },
  { month: 'Apr', revenue: 6100, students: 158 },
  { month: 'May', revenue: 5800, students: 165 },
  { month: 'Jun', revenue: 7200, students: 178 },
];

const pieData = [
  { name: 'Maternelle', value: 25 },
  { name: 'Primaire', value: 35 },
  { name: 'Secondaire', value: 30 },
  { name: 'Humanites', value: 10 },
];

export default function DashboardPage() {
  const { user, locale } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await apiFetch<{ success: boolean; data: DashboardStats }>('/dashboard/stats');
        if (response.success) {
          setStats(response.data);
        }
      } catch {
        // Use fallback data if API is not connected
        setStats({
          total_students: 0,
          total_teachers: 0,
          total_parents: 0,
          total_revenue: 0,
          unpaid_fees: 0,
          total_schools_or_classes: 0,
          attendance_rate: 0,
          recent_activity: [],
        });
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const isSuperAdmin = user?.role === 'super_admin';

  const statCards = [
    {
      title: t('dashboard.totalStudents', locale),
      value: stats?.total_students ?? 0,
      icon: <GraduationCap size={22} />,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-500/10',
      textColor: 'text-blue-500',
      change: '+12%',
      up: true,
    },
    {
      title: t('dashboard.totalTeachers', locale),
      value: stats?.total_teachers ?? 0,
      icon: <Users size={22} />,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-500/10',
      textColor: 'text-purple-500',
      change: '+5%',
      up: true,
    },
    {
      title: t('dashboard.totalRevenue', locale),
      value: `$${(stats?.total_revenue ?? 0).toLocaleString()}`,
      icon: <DollarSign size={22} />,
      color: 'from-emerald-500 to-emerald-600',
      bgColor: 'bg-emerald-500/10',
      textColor: 'text-emerald-500',
      change: '+18%',
      up: true,
    },
    {
      title: t('dashboard.unpaidFees', locale),
      value: `$${(stats?.unpaid_fees ?? 0).toLocaleString()}`,
      icon: <AlertTriangle size={22} />,
      color: 'from-amber-500 to-amber-600',
      bgColor: 'bg-amber-500/10',
      textColor: 'text-amber-500',
      change: '-8%',
      up: false,
    },
    {
      title: t('dashboard.attendanceRate', locale),
      value: `${(stats?.attendance_rate ?? 0).toFixed(1)}%`,
      icon: <UserCheck size={22} />,
      color: 'from-cyan-500 to-cyan-600',
      bgColor: 'bg-cyan-500/10',
      textColor: 'text-cyan-500',
      change: '+3%',
      up: true,
    },
    {
      title: isSuperAdmin ? t('dashboard.totalSchools', locale) : t('dashboard.totalClasses', locale),
      value: stats?.total_schools_or_classes ?? 0,
      icon: isSuperAdmin ? <School size={22} /> : <BookOpen size={22} />,
      color: 'from-rose-500 to-rose-600',
      bgColor: 'bg-rose-500/10',
      textColor: 'text-rose-500',
      change: '+2',
      up: true,
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
            {t('dashboard.welcome', locale)}, {user?.first_name} 👋
          </h1>
          <p className="text-sm text-gray-500 dark:text-white/50 mt-1">
            {locale === 'fr' ? "Voici un aperçu de votre plateforme" : "Here's an overview of your platform"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="px-4 py-2 rounded-xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-sm text-gray-600 dark:text-white/60 flex items-center gap-2">
            <CalendarDays size={14} />
            {new Date().toLocaleDateString(locale === 'fr' ? 'fr-FR' : 'en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card) => (
          <div
            key={card.title}
            className="group relative overflow-hidden rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-5 hover:border-blue-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/5"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-white/40 uppercase tracking-wide">{card.title}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{card.value}</p>
                <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${card.up ? 'text-emerald-500' : 'text-red-500'}`}>
                  {card.up ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                  {card.change}
                  <span className="text-gray-400 dark:text-white/30 ml-1">
                    {locale === 'fr' ? 'ce mois' : 'this month'}
                  </span>
                </div>
              </div>
              <div className={`p-3 rounded-xl ${card.bgColor}`}>
                <span className={card.textColor}>{card.icon}</span>
              </div>
            </div>
            <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${card.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <TrendingUp size={18} className="text-emerald-500" />
                {locale === 'fr' ? 'Revenus Mensuels' : 'Monthly Revenue'}
              </h3>
              <p className="text-xs text-gray-500 dark:text-white/40 mt-1">
                {locale === 'fr' ? 'Évolution des revenus' : 'Revenue trends'}
              </p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={mockChartData}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={12} />
              <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(17,24,39,0.9)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  color: 'white',
                }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#3B82F6" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Students by Level */}
        <div className="rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <GraduationCap size={18} className="text-purple-500" />
                {locale === 'fr' ? 'Répartition par Niveau' : 'Distribution by Level'}
              </h3>
              <p className="text-xs text-gray-500 dark:text-white/40 mt-1">
                {locale === 'fr' ? 'Étudiants par section' : 'Students by section'}
              </p>
            </div>
          </div>
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value">
                  {pieData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(17,24,39,0.9)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    color: 'white',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 mt-2">
            {pieData.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: CHART_COLORS[index] }} />
                <span className="text-xs text-gray-500 dark:text-white/50">{entry.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
            <Activity size={18} className="text-blue-500" />
            {t('dashboard.recentActivity', locale)}
          </h3>
          {stats?.recent_activity && stats.recent_activity.length > 0 ? (
            <div className="space-y-3">
              {stats.recent_activity.map((activity) => (
                <div key={activity.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                    <Activity size={14} className="text-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 dark:text-white">
                      <span className="font-medium">{activity.first_name} {activity.last_name}</span>{' '}
                      <span className="text-gray-500 dark:text-white/50">{activity.action}</span>{' '}
                      <span className="text-gray-700 dark:text-white/70">{activity.entity_type}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-400 dark:text-white/30">
                    <Clock size={12} />
                    {new Date(activity.created_at).toLocaleTimeString(locale === 'fr' ? 'fr-FR' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400 dark:text-white/30">
              <Activity size={40} className="mx-auto mb-3 opacity-30" />
              <p>{t('common.noData', locale)}</p>
            </div>
          )}
        </div>

        {/* Quick Actions / AI Insights */}
        <div className="rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
            <Brain size={18} className="text-purple-500" />
            {locale === 'fr' ? 'IA Insights' : 'AI Insights'}
          </h3>
          <div className="space-y-3">
            {[
              {
                text: locale === 'fr' ? 'Taux de présence en hausse de 5% cette semaine' : 'Attendance rate up 5% this week',
                type: 'success',
              },
              {
                text: locale === 'fr' ? '12 étudiants ont des frais impayés depuis 30+ jours' : '12 students have unpaid fees for 30+ days',
                type: 'warning',
              },
              {
                text: locale === 'fr' ? 'Performance moyenne en mathématiques: 14.5/20' : 'Average math performance: 14.5/20',
                type: 'info',
              },
              {
                text: locale === 'fr' ? '3 enseignants sans cours assignés' : '3 teachers without assigned courses',
                type: 'alert',
              },
            ].map((insight, i) => (
              <div
                key={i}
                className={`p-3 rounded-xl border ${
                  insight.type === 'success'
                    ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                    : insight.type === 'warning'
                    ? 'bg-amber-500/5 border-amber-500/20 text-amber-600 dark:text-amber-400'
                    : insight.type === 'alert'
                    ? 'bg-red-500/5 border-red-500/20 text-red-600 dark:text-red-400'
                    : 'bg-blue-500/5 border-blue-500/20 text-blue-600 dark:text-blue-400'
                }`}
              >
                <p className="text-xs font-medium">{insight.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Monthly Students Chart */}
      <div className="rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
          <Activity size={18} className="text-cyan-500" />
          {locale === 'fr' ? 'Inscriptions Mensuelles' : 'Monthly Enrollments'}
        </h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={mockChartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={12} />
            <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(17,24,39,0.9)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                color: 'white',
              }}
            />
            <Bar dataKey="students" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}



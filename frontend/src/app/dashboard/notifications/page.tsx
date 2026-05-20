'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { t } from '@/lib/i18n';
import { apiFetch } from '@/lib/api';
import {
  Bell, BellOff, CheckCheck, Info, AlertTriangle,
  CheckCircle, XCircle, AlertCircle, Clock,
} from 'lucide-react';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error' | 'alert';
  is_read: boolean;
  created_at: string;
}

const TYPE_CONFIG = {
  info: { icon: <Info size={16} />, color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
  warning: { icon: <AlertTriangle size={16} />, color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
  success: { icon: <CheckCircle size={16} />, color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  error: { icon: <XCircle size={16} />, color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20' },
  alert: { icon: <AlertCircle size={16} />, color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
};

export default function NotificationsPage() {
  const { locale } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchNotifications();
  }, []);

  async function fetchNotifications() {
    try {
      const response = await apiFetch<{ success: boolean; data: { notifications: NotificationItem[]; unread_count: number } }>('/notifications');
      if (response.success) {
        setNotifications(response.data.notifications);
        setUnreadCount(response.data.unread_count);
      }
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }

  async function markAllRead() {
    try {
      await apiFetch('/notifications/read-all', { method: 'PUT' });
      setNotifications(notifications.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch {}
  }

  async function markRead(id: string) {
    try {
      await apiFetch(`/notifications/${id}/read`, { method: 'PUT' });
      setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
      setUnreadCount(Math.max(0, unreadCount - 1));
    } catch {}
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Bell size={24} className="text-blue-500" />
            {t('notifications.title', locale)}
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-red-500 text-white text-xs font-bold">{unreadCount}</span>
            )}
          </h1>
        </div>
        {notifications.length > 0 && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-sm font-medium text-gray-700 dark:text-white/70 hover:bg-gray-50 dark:hover:bg-white/10 transition-all"
          >
            <CheckCheck size={16} />
            {t('notifications.markAllRead', locale)}
          </button>
        )}
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-12 text-gray-400 dark:text-white/30">{t('common.loading', locale)}</div>
        ) : notifications.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-12 text-center">
            <BellOff size={48} className="mx-auto mb-4 text-gray-300 dark:text-white/20" />
            <p className="text-gray-500 dark:text-white/40">{t('notifications.noNotifications', locale)}</p>
          </div>
        ) : (
          notifications.map((notification) => {
            const config = TYPE_CONFIG[notification.type];
            return (
              <div
                key={notification.id}
                onClick={() => !notification.is_read && markRead(notification.id)}
                className={`rounded-2xl bg-white dark:bg-white/5 border ${
                  notification.is_read ? 'border-gray-200 dark:border-white/5' : `border-gray-300 dark:${config.border}`
                } p-5 cursor-pointer hover:shadow-md transition-all ${!notification.is_read ? 'ring-1 ring-blue-500/20' : ''}`}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-2.5 rounded-xl ${config.bg} flex-shrink-0`}>
                    <span className={config.color}>{config.icon}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className={`text-sm font-semibold ${notification.is_read ? 'text-gray-600 dark:text-white/60' : 'text-gray-900 dark:text-white'}`}>
                        {notification.title}
                      </h3>
                      <div className="flex items-center gap-1 text-xs text-gray-400 dark:text-white/30 whitespace-nowrap">
                        <Clock size={12} />
                        {new Date(notification.created_at).toLocaleDateString(locale === 'fr' ? 'fr-FR' : 'en-US')}
                      </div>
                    </div>
                    <p className={`text-sm mt-1 ${notification.is_read ? 'text-gray-400 dark:text-white/30' : 'text-gray-600 dark:text-white/50'}`}>
                      {notification.message}
                    </p>
                  </div>
                  {!notification.is_read && (
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-500 flex-shrink-0 mt-1.5" />
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

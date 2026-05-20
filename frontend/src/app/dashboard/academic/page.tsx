'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { t } from '@/lib/i18n';
import {
  BookOpen, GraduationCap, Calendar, ClipboardList,
  Clock, FileText, Plus, ChevronRight,
} from 'lucide-react';

const TABS = [
  { id: 'classes', icon: <BookOpen size={16} />, labelKey: 'academic.classes' },
  { id: 'courses', icon: <ClipboardList size={16} />, labelKey: 'academic.courses' },
  { id: 'grades', icon: <FileText size={16} />, labelKey: 'academic.grades' },
  { id: 'attendance', icon: <Calendar size={16} />, labelKey: 'academic.attendance' },
  { id: 'schedules', icon: <Clock size={16} />, labelKey: 'academic.schedules' },
] as const;

export default function AcademicPage() {
  const { locale } = useAuth();
  const [activeTab, setActiveTab] = useState('classes');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <GraduationCap size={24} className="text-purple-500" />
            {t('academic.title', locale)}
          </h1>
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm font-medium hover:from-purple-500 hover:to-blue-500 transition-all shadow-lg shadow-purple-500/20">
          <Plus size={16} />
          {t('common.add', locale)}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-gray-500 dark:text-white/50 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5'
            }`}
          >
            {tab.icon}
            {t(tab.labelKey as keyof typeof import('@/lib/i18n').translations.fr, locale)}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === 'classes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { name: '6ème A', level: 'Secondaire', students: 45, option: 'Scientifique' },
            { name: '5ème B', level: 'Secondaire', students: 38, option: 'Littéraire' },
            { name: '4ème A', level: 'Secondaire', students: 42, option: 'Commerciale' },
            { name: '3ème A', level: 'Secondaire', students: 40, option: 'Informatique' },
            { name: '2ème B', level: 'Secondaire', students: 35, option: 'Pédagogie' },
            { name: '1ère A', level: 'Secondaire', students: 30, option: 'Scientifique' },
          ].map((cls, i) => (
            <div
              key={i}
              className="group rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-5 hover:border-purple-500/30 transition-all cursor-pointer hover:shadow-lg hover:shadow-purple-500/5"
            >
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center">
                  <BookOpen size={20} className="text-purple-500" />
                </div>
                <ChevronRight size={16} className="text-gray-400 dark:text-white/20 group-hover:text-purple-500 transition-colors" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mt-4">{cls.name}</h3>
              <p className="text-xs text-gray-500 dark:text-white/40 mt-1">{cls.level} - {cls.option}</p>
              <div className="flex items-center gap-2 mt-4">
                <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-white/40">
                  <GraduationCap size={14} />
                  {cls.students} {locale === 'fr' ? 'élèves' : 'students'}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'courses' && (
        <div className="rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-white/10">
                <th className="text-left px-6 py-4 text-xs font-medium text-gray-500 dark:text-white/40 uppercase">
                  {locale === 'fr' ? 'Matière' : 'Subject'}
                </th>
                <th className="text-left px-6 py-4 text-xs font-medium text-gray-500 dark:text-white/40 uppercase">Code</th>
                <th className="text-left px-6 py-4 text-xs font-medium text-gray-500 dark:text-white/40 uppercase">Coefficient</th>
                <th className="text-left px-6 py-4 text-xs font-medium text-gray-500 dark:text-white/40 uppercase">
                  {locale === 'fr' ? 'Enseignant' : 'Teacher'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5">
              {[
                { name: locale === 'fr' ? 'Mathématiques' : 'Mathematics', code: 'MATH', coeff: 4, teacher: 'Prof. Kabila' },
                { name: locale === 'fr' ? 'Français' : 'French', code: 'FR', coeff: 3, teacher: 'Prof. Tshisekedi' },
                { name: locale === 'fr' ? 'Physique' : 'Physics', code: 'PHYS', coeff: 3, teacher: 'Prof. Lukaku' },
                { name: locale === 'fr' ? 'Chimie' : 'Chemistry', code: 'CHIM', coeff: 2, teacher: 'Prof. Mbuyi' },
                { name: locale === 'fr' ? 'Informatique' : 'Computer Science', code: 'INFO', coeff: 2, teacher: 'Prof. Lumumba' },
                { name: locale === 'fr' ? 'Anglais' : 'English', code: 'ENG', coeff: 2, teacher: 'Prof. Kasongo' },
              ].map((course, i) => (
                <tr key={i} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">{course.name}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded-lg bg-blue-500/10 text-blue-500 text-xs font-mono">{course.code}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 dark:text-white/60">{course.coeff}</td>
                  <td className="px-6 py-4 text-sm text-gray-600 dark:text-white/60">{course.teacher}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'grades' && (
        <div className="rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-8 text-center">
          <FileText size={48} className="mx-auto mb-4 text-gray-300 dark:text-white/20" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {locale === 'fr' ? 'Gestion des Notes' : 'Grade Management'}
          </h3>
          <p className="text-sm text-gray-500 dark:text-white/40 mt-2">
            {locale === 'fr'
              ? 'Sélectionnez une classe et une période pour gérer les notes des élèves.'
              : 'Select a class and period to manage student grades.'}
          </p>
          <button className="mt-4 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-medium">
            {t('academic.addGrade', locale)}
          </button>
        </div>
      )}

      {activeTab === 'attendance' && (
        <div className="rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-8 text-center">
          <Calendar size={48} className="mx-auto mb-4 text-gray-300 dark:text-white/20" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {locale === 'fr' ? 'Suivi des Présences' : 'Attendance Tracking'}
          </h3>
          <p className="text-sm text-gray-500 dark:text-white/40 mt-2">
            {locale === 'fr'
              ? 'Enregistrez et suivez les présences des élèves en temps réel.'
              : 'Record and track student attendance in real-time.'}
          </p>
        </div>
      )}

      {activeTab === 'schedules' && (
        <div className="rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-8 text-center">
          <Clock size={48} className="mx-auto mb-4 text-gray-300 dark:text-white/20" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {locale === 'fr' ? 'Emploi du Temps' : 'Class Schedule'}
          </h3>
          <p className="text-sm text-gray-500 dark:text-white/40 mt-2">
            {locale === 'fr'
              ? 'Consultez et gérez les emplois du temps des classes.'
              : 'View and manage class schedules.'}
          </p>
        </div>
      )}
    </div>
  );
}

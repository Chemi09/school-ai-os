'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { t } from '@/lib/i18n';
import { Brain, Send, Bot, User, Sparkles, BookOpen, BarChart3, FileText } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const SUGGESTIONS = {
  fr: [
    { icon: <BarChart3 size={16} />, text: 'Analyser les performances des élèves ce trimestre' },
    { icon: <BookOpen size={16} />, text: 'Générer un rapport de fréquentation' },
    { icon: <FileText size={16} />, text: 'Résumer les frais impayés par classe' },
    { icon: <Sparkles size={16} />, text: 'Recommandations pour améliorer les résultats' },
  ],
  en: [
    { icon: <BarChart3 size={16} />, text: 'Analyze student performance this term' },
    { icon: <BookOpen size={16} />, text: 'Generate attendance report' },
    { icon: <FileText size={16} />, text: 'Summarize unpaid fees by class' },
    { icon: <Sparkles size={16} />, text: 'Recommendations to improve results' },
  ],
};

export default function AIPage() {
  const { locale } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = async (text?: string) => {
    const messageText = text || input;
    if (!messageText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: messageText,
      timestamp: new Date(),
    };

    setMessages([...messages, userMessage]);
    setInput('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: locale === 'fr'
          ? `Merci pour votre question. En tant qu'assistant IA de l'école, je peux vous aider avec l'analyse des données scolaires, la génération de rapports et des recommandations personnalisées.\n\nPour une réponse complète basée sur vos données réelles, veuillez configurer votre clé API OpenAI dans les paramètres du système.\n\nEn attendant, voici ce que je peux observer :\n- Les données de performance sont disponibles dans le module académique\n- Les rapports financiers peuvent être exportés depuis le module finances\n- Les statistiques de présence sont mises à jour en temps réel`
          : `Thank you for your question. As the school's AI assistant, I can help you with school data analysis, report generation, and personalized recommendations.\n\nFor a complete response based on your actual data, please configure your OpenAI API key in the system settings.\n\nIn the meantime, here's what I can observe:\n- Performance data is available in the academic module\n- Financial reports can be exported from the finance module\n- Attendance statistics are updated in real-time`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
          <Brain size={24} className="text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">{t('ai.title', locale)}</h1>
          <p className="text-xs text-gray-500 dark:text-white/40">{t('ai.subtitle', locale)}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center mb-6">
              <Sparkles size={32} className="text-purple-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              {locale === 'fr' ? 'Comment puis-je vous aider ?' : 'How can I help you?'}
            </h2>
            <p className="text-sm text-gray-500 dark:text-white/40 mb-8 text-center max-w-md">
              {locale === 'fr'
                ? 'Posez-moi des questions sur vos données scolaires, demandez des analyses ou des recommandations.'
                : 'Ask me questions about your school data, request analyses or recommendations.'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
              {SUGGESTIONS[locale].map((suggestion, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(suggestion.text)}
                  className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-left text-sm text-gray-700 dark:text-white/60 hover:bg-gray-100 dark:hover:bg-white/10 hover:border-purple-500/30 transition-all"
                >
                  <span className="text-purple-500">{suggestion.icon}</span>
                  {suggestion.text}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <div key={message.id} className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                {message.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center flex-shrink-0">
                    <Bot size={16} className="text-white" />
                  </div>
                )}
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  message.role === 'user'
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                    : 'bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white'
                }`}>
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  <p className={`text-[10px] mt-2 ${message.role === 'user' ? 'text-white/50' : 'text-gray-400 dark:text-white/30'}`}>
                    {message.timestamp.toLocaleTimeString(locale === 'fr' ? 'fr-FR' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                {message.role === 'user' && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                    <User size={16} className="text-white" />
                  </div>
                )}
              </div>
            ))}
            {isTyping && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center">
                  <Bot size={16} className="text-white" />
                </div>
                <div className="bg-gray-100 dark:bg-white/10 rounded-2xl px-4 py-3">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Input */}
      <div className="mt-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={t('ai.placeholder', locale)}
            className="flex-1 px-4 py-3 rounded-xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim()}
            className="px-4 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white disabled:opacity-50 transition-all hover:from-purple-500 hover:to-blue-500 shadow-lg shadow-purple-500/20"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

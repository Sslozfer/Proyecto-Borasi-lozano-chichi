'use client';

import React, { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import { useAuthStore } from '@/store/auth.store';
import { usersApi, type OwnProfile } from '@/lib/api';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<OwnProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    usersApi.getMe()
      .then(setProfile)
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, []);

  const scoreCards = profile
    ? [
        { name: 'Score Global', value: Math.round(profile.performance_score), color: 'text-blue-600' },
        { name: 'Confianza', value: Math.round(profile.global_trust_score * 100), color: 'text-green-600' },
        { name: 'Categorías', value: profile.category_scores.length, color: 'text-purple-600' },
        { name: 'Empleos', value: profile.employments.length, color: 'text-yellow-600' },
      ]
    : [
        { name: 'Skill Score', value: 85, color: 'text-blue-600' },
        { name: 'Consistency', value: 78, color: 'text-green-600' },
        { name: 'Reliability', value: 82, color: 'text-purple-600' },
        { name: 'Growth', value: 75, color: 'text-yellow-600' },
      ];

  const chartData = profile?.category_scores.map(s => ({
    name: s.category,
    value: Math.round(s.score),
  })) ?? [
    { name: 'React', value: 85 },
    { name: 'TypeScript', value: 78 },
    { name: 'Node.js', value: 82 },
    { name: 'AWS', value: 75 },
  ];

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Bienvenido{user ? `, ${user.name}` : ''}
          </h1>
          <p className="text-gray-600 mt-1">Visión general de tu perfil y desempeño</p>
        </div>

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <Card key={i}><CardContent className="pt-6 h-24 animate-pulse bg-gray-50 rounded-xl" /></Card>
            ))}
          </div>
        )}

        {!loading && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {scoreCards.map((score) => (
                <Card key={score.name}>
                  <CardContent className="pt-6">
                    <p className="text-sm text-gray-600">{score.name}</p>
                    <p className={`text-3xl font-bold mt-2 ${score.color}`}>{score.value}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {chartData.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <h2 className="text-xl font-bold">Scores por Categoría</h2>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <h2 className="text-xl font-bold">Historial de Score Global</h2>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={280}>
                      <LineChart data={[
                        { name: 'Ene', score: 65 },
                        { name: 'Feb', score: 72 },
                        { name: 'Mar', score: 78 },
                        { name: 'Abr', score: 82 },
                        { name: 'May', score: 85 },
                        { name: 'Jun', score: Math.round(profile?.performance_score ?? 88) },
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Line type="monotone" dataKey="score" stroke="#3B82F6" strokeWidth={2} dot={{ fill: '#3B82F6' }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            )}

            {profile && profile.employments.length > 0 && (
              <Card>
                <CardHeader>
                  <h2 className="text-xl font-bold">Experiencia Verificada</h2>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {profile.employments.map((emp, i) => (
                      <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                        <div>
                          <p className="font-medium text-gray-900">{emp.role}</p>
                          <p className="text-sm text-gray-500">{emp.company_name}</p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full ${emp.verification_level >= 2 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {emp.verification_level >= 2 ? '✓ Verificado' : '⏳ Pendiente'}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </MainLayout>
  );
}

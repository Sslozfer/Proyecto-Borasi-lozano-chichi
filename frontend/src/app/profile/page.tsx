'use client';

import React, { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Avatar } from '@/components/common/Avatar';
import { Badge } from '@/components/common/Badge';
import { useAuthStore } from '@/store/auth.store';
import { usersApi, type OwnProfile } from '@/lib/api';
import { Edit2, Shield, Briefcase, Star } from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<OwnProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    usersApi.getMe()
      .then(setProfile)
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Mi Perfil</h1>
            <p className="text-gray-600 mt-1">Información y estadísticas de tu cuenta</p>
          </div>
          <Button variant="outline">
            <Edit2 className="w-4 h-4 mr-2" />
            Editar
          </Button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card><CardContent className="pt-6 h-48 animate-pulse bg-gray-50 rounded-xl" /></Card>
            <div className="lg:col-span-2 space-y-4">
              <Card><CardContent className="h-32 animate-pulse bg-gray-50 rounded-xl" /></Card>
              <Card><CardContent className="h-32 animate-pulse bg-gray-50 rounded-xl" /></Card>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left column */}
            <div className="space-y-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <Avatar
                      initials={profile?.name?.slice(0, 2) ?? user?.name?.slice(0, 2) ?? 'U'}
                      size="xl"
                      className="mx-auto"
                    />
                    <h2 className="text-2xl font-bold text-gray-900 mt-4">
                      {profile?.name ?? user?.name}
                    </h2>
                    <p className="text-gray-500 text-sm mt-1">{profile?.email ?? user?.email}</p>
                    <div className="flex justify-center gap-2 mt-3">
                      {profile?.identity_verified && (
                        <Badge variant="success"><Shield className="w-3 h-3 mr-1" />Verificado</Badge>
                      )}
                      <Badge variant="info">{profile?.role ?? user?.role ?? 'user'}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><h3 className="font-bold text-gray-900 flex items-center gap-2"><Star className="w-4 h-4 text-yellow-500" />Score Global</h3></CardHeader>
                <CardContent>
                  <p className="text-5xl font-bold text-blue-600 text-center">
                    {Math.round(profile?.performance_score ?? 0)}
                  </p>
                  <p className="text-center text-sm text-gray-500 mt-1">
                    Confianza: {Math.round((profile?.global_trust_score ?? 1) * 100)}%
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Right column */}
            <div className="lg:col-span-2 space-y-4">
              {/* Category scores */}
              {profile && profile.category_scores.length > 0 && (
                <Card>
                  <CardHeader><h3 className="text-xl font-bold">Scores por Categoría</h3></CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {profile.category_scores.map((cs) => (
                        <div key={cs.category} className="flex items-center justify-between">
                          <span className="font-medium text-gray-900 w-32">{cs.category}</span>
                          <div className="flex-1 mx-4">
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full transition-all"
                                style={{ width: `${cs.score}%` }}
                              />
                            </div>
                          </div>
                          <div className="text-right w-20">
                            <span className="font-bold text-gray-900">{Math.round(cs.score)}</span>
                            <span className="text-xs text-gray-400 ml-1">({cs.vote_count}v)</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Employments */}
              <Card>
                <CardHeader>
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-gray-500" />
                    Experiencia Laboral
                  </h3>
                </CardHeader>
                <CardContent>
                  {profile && profile.employments.length > 0 ? (
                    <div className="space-y-4">
                      {profile.employments.map((emp, i) => (
                        <div key={i} className="pb-4 border-b border-gray-100 last:border-0">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-bold text-gray-900">{emp.role}</h4>
                              <p className="text-sm text-gray-600">{emp.company_name}</p>
                              <p className="text-xs text-gray-400 mt-1">
                                {emp.start_date} — {emp.end_date ?? 'Presente'}
                              </p>
                            </div>
                            <Badge variant={emp.verification_level >= 2 ? 'success' : 'warning'}>
                              {emp.verification_level >= 2 ? '✓ Verificado' : '⏳ Pendiente'}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm text-center py-6">
                      No hay experiencia laboral registrada aún.
                    </p>
                  )}
                  <Button variant="outline" className="w-full mt-4">
                    + Agregar Experiencia
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}

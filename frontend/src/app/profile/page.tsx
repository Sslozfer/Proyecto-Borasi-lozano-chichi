'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Avatar } from '@/components/common/Avatar';
import { Badge } from '@/components/common/Badge';
import { useAuthStore } from '@/store/auth.store';
import { usersApi, companiesApi, employmentsApi, type OwnProfile, type Company } from '@/lib/api';
import { Edit2, Shield, Briefcase, Star, X } from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<OwnProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [form, setForm] = useState({ company_id: '', role: '', start_date: '', end_date: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = () => {
    setLoading(true);
    usersApi.getMe()
      .then(setProfile)
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadProfile(); }, []);

  useEffect(() => {
    if (showModal && companies.length === 0) {
      companiesApi.getAll().then(setCompanies).catch(() => setCompanies([]));
    }
  }, [showModal, companies.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await employmentsApi.create({
        company_id: Number(form.company_id),
        role: form.role || undefined,
        start_date: form.start_date || undefined,
        end_date: form.end_date || undefined,
      });
      setShowModal(false);
      setForm({ company_id: '', role: '', start_date: '', end_date: '' });
      loadProfile();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al agregar experiencia');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Mi Perfil</h1>
            <p className="text-gray-600 mt-1">Información y estadísticas de tu cuenta</p>
          </div>
          <Link href="/settings">
            <Button variant="outline">
              <Edit2 className="w-4 h-4 mr-2" />
              Editar
            </Button>
          </Link>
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
                  <Button variant="outline" className="w-full mt-4" onClick={() => setShowModal(true)}>
                    + Agregar Experiencia
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Agregar Experiencia Laboral</h2>
                <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-gray-100">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Empresa</label>
                  <select
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={form.company_id}
                    onChange={(e) => setForm(f => ({ ...f, company_id: e.target.value }))}
                    required
                  >
                    <option value="">Seleccionar...</option>
                    {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Puesto</label>
                  <Input
                    placeholder="Ej: Senior React Developer"
                    value={form.role}
                    onChange={(e) => setForm(f => ({ ...f, role: e.target.value }))}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Inicio</label>
                    <Input
                      type="date"
                      value={form.start_date}
                      onChange={(e) => setForm(f => ({ ...f, start_date: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fin (opcional)</label>
                    <Input
                      type="date"
                      value={form.end_date}
                      onChange={(e) => setForm(f => ({ ...f, end_date: e.target.value }))}
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" isLoading={submitting}>
                  Guardar
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </MainLayout>
  );
}

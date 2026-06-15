'use client';

import React, { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Avatar } from '@/components/common/Avatar';
import { Input } from '@/components/common/Input';
import { Search } from 'lucide-react';
import Link from 'next/link';
import { usersApi, categoriesApi, type RankingEntry, type JobType } from '@/lib/api';

export default function ProfessionalsPage() {
  const [professionals, setProfessionals] = useState<RankingEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  const [jobTypes, setJobTypes] = useState<JobType[]>([]);
  const [jobTypeId, setJobTypeId] = useState<number | ''>('');

  useEffect(() => {
    categoriesApi.getJobTypes(true).then(setJobTypes).catch(() => setJobTypes([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    usersApi.getRanking(jobTypeId || undefined)
      .then(setProfessionals)
      .catch(() => setProfessionals([]))
      .finally(() => setLoading(false));
  }, [jobTypeId]);

  const filtered = professionals.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Profesionales</h1>
          <p className="text-gray-600 mt-2">
            Explora profesionales verificados
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Buscar por nombre..."
              className="pl-10"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 sm:w-64"
            value={jobTypeId}
            onChange={(e) => setJobTypeId(e.target.value ? Number(e.target.value) : '')}
          >
            <option value="">Todos los rubros</option>
            {jobTypes.map(jt => <option key={jt.id} value={jt.id}>{jt.name}</option>)}
          </select>
        </div>

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Card key={i}><CardContent className="pt-6 h-40 animate-pulse bg-gray-50 rounded-xl" /></Card>
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <p className="text-center text-gray-500 py-8">
            {professionals.length === 0
              ? 'Todavía no hay profesionales con score registrado en este rubro.'
              : 'No se encontraron profesionales con ese nombre.'}
          </p>
        )}

        {!loading && filtered.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((professional) => (
              <Card key={professional.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Avatar alt={professional.name} size="lg" initials={professional.name.slice(0, 2)} />
                      <div>
                        <h3 className="font-bold text-gray-900">
                          {professional.name}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">
                        {jobTypeId ? 'Score en este rubro' : 'Score Global'}
                      </span>
                      <span className="text-2xl font-bold text-blue-600">
                        {Math.round(professional.performance_score)}
                      </span>
                    </div>
                  </div>

                  <Link href={`/professionals/${professional.id}`}>
                    <Button className="w-full">Ver Perfil</Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}

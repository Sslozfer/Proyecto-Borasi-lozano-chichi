'use client';

import React, { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import { Avatar } from '@/components/common/Avatar';
import { usersApi, type RankingEntry } from '@/lib/api';
import { Trophy, Medal } from 'lucide-react';
import Link from 'next/link';

export default function RankingsPage() {
  const [ranking, setRanking] = useState<RankingEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    usersApi.getRanking()
      .then(setRanking)
      .catch(() => setRanking([]))
      .finally(() => setLoading(false));
  }, []);

  const medalColor = (i: number) => {
    if (i === 0) return 'text-yellow-500';
    if (i === 1) return 'text-gray-400';
    if (i === 2) return 'text-amber-600';
    return 'text-gray-300';
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Trophy className="w-8 h-8 text-yellow-500" />
            Rankings
          </h1>
          <p className="text-gray-600 mt-1">Top profesionales por score de desempeño</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/rankings/skills" className="block">
            <Card className="hover:shadow-md transition-shadow cursor-pointer border-blue-100 hover:border-blue-300">
              <CardContent className="pt-6 text-center">
                <p className="text-2xl mb-2">🧠</p>
                <h3 className="font-bold text-gray-900">Por Skill</h3>
                <p className="text-sm text-gray-500 mt-1">Ranking por habilidad específica</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/rankings/companies" className="block">
            <Card className="hover:shadow-md transition-shadow cursor-pointer border-green-100 hover:border-green-300">
              <CardContent className="pt-6 text-center">
                <p className="text-2xl mb-2">🏢</p>
                <h3 className="font-bold text-gray-900">Por Empresa</h3>
                <p className="text-sm text-gray-500 mt-1">Empresas con mejor talento</p>
              </CardContent>
            </Card>
          </Link>
          <Card className="border-purple-100">
            <CardContent className="pt-6 text-center">
              <p className="text-2xl mb-2">🌍</p>
              <h3 className="font-bold text-gray-900">Global</h3>
              <p className="text-sm text-gray-500 mt-1">Top 10 profesionales</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <h2 className="text-xl font-bold">Top Profesionales — Score Global</h2>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-14 animate-pulse bg-gray-100 rounded-lg" />
                ))}
              </div>
            ) : ranking.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No hay datos de ranking aún.</p>
            ) : (
              <div className="space-y-2">
                {ranking.map((entry, i) => (
                  <Link href={`/professionals?id=${entry.id}`} key={entry.id}>
                    <div className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="w-8 text-center">
                        {i < 3 ? (
                          <Medal className={`w-6 h-6 mx-auto ${medalColor(i)}`} />
                        ) : (
                          <span className="text-sm font-bold text-gray-400">#{i + 1}</span>
                        )}
                      </div>
                      <Avatar initials={entry.name.slice(0, 2)} size="md" />
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{entry.name}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-blue-600">
                          {Math.round(entry.performance_score)}
                        </p>
                        <p className="text-xs text-gray-400">score</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}

'use client';

import React, { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Avatar } from '@/components/common/Avatar';
import { Input } from '@/components/common/Input';
import { Search } from 'lucide-react';
import Link from 'next/link';

const mockResults = {
  professionals: [
    {
      id: '1',
      name: 'Juan García',
      title: 'Senior React Developer',
      score: 95,
      skills: ['React', 'TypeScript', 'Node.js'],
      verified: true,
    },
    {
      id: '2',
      name: 'María López',
      title: 'Data Scientist',
      score: 92,
      skills: ['Python', 'Machine Learning', 'TensorFlow'],
      verified: true,
    },
  ],
  companies: [
    {
      id: '1',
      name: 'TechCorp',
      quality: 87,
      employees: 245,
      verified: true,
    },
    {
      id: '2',
      name: 'InnovaLabs',
      quality: 92,
      employees: 89,
      verified: true,
    },
  ],
};

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'professionals' | 'companies'>('all');

  const q = query.trim().toLowerCase();

  const professionals = mockResults.professionals.filter((p) =>
    q === '' ||
    p.name.toLowerCase().includes(q) ||
    p.title.toLowerCase().includes(q) ||
    p.skills.some((s) => s.toLowerCase().includes(q))
  );

  const companies = mockResults.companies.filter((c) =>
    q === '' || c.name.toLowerCase().includes(q)
  );

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Búsqueda Global</h1>
          <p className="text-gray-600 mt-2">
            Encuentra profesionales y empresas en la plataforma
          </p>
        </div>

        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Buscar profesionales, empresas, skills..."
              className="pl-10"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex gap-2 border-b border-gray-200">
          {(['all', 'professionals', 'companies'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-medium transition-colors ${
                activeTab === tab
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab === 'all' && 'Todos'}
              {tab === 'professionals' && 'Profesionales'}
              {tab === 'companies' && 'Empresas'}
            </button>
          ))}
        </div>

        {(activeTab === 'all' || activeTab === 'professionals') && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Profesionales ({professionals.length})
            </h2>
            {professionals.length === 0 ? (
              <p className="text-gray-500">No se encontraron profesionales para "{query}".</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {professionals.map((prof) => (
                  <Card key={prof.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <Avatar alt={prof.name} size="lg" initials={prof.name.slice(0, 2)} />
                          <div>
                            <h3 className="font-bold text-gray-900">{prof.name}</h3>
                            <p className="text-sm text-gray-600">{prof.title}</p>
                          </div>
                        </div>
                        {prof.verified && <Badge variant="success">✓ Verificado</Badge>}
                      </div>
                      <div className="mb-4">
                        <span className="text-2xl font-bold text-blue-600">{prof.score}</span>
                        <span className="text-gray-600 ml-2">/ 100</span>
                      </div>
                      <div className="mb-4 flex flex-wrap gap-2">
                        {prof.skills.map((skill) => (
                          <Badge key={skill} variant="info">{skill}</Badge>
                        ))}
                      </div>
                      <Link href={`/professionals/${prof.id}`}>
                        <Button className="w-full">Ver Perfil</Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {(activeTab === 'all' || activeTab === 'companies') && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Empresas ({companies.length})
            </h2>
            {companies.length === 0 ? (
              <p className="text-gray-500">No se encontraron empresas para "{query}".</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {companies.map((company) => (
                  <Card key={company.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-gray-900 text-lg">{company.name}</h3>
                        {company.verified && <Badge variant="success">✓ Verificada</Badge>}
                      </div>
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-600">Calidad</p>
                          <p className="text-2xl font-bold text-blue-600">{company.quality}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Empleados</p>
                          <p className="text-2xl font-bold text-gray-900">{company.employees}</p>
                        </div>
                      </div>
                      <Link href={`/companies/${company.id}`}>
                        <Button className="w-full">Ver Empresa</Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </MainLayout>
  );
}

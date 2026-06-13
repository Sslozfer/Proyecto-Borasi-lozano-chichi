'use client';

import React from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Avatar } from '@/components/common/Avatar';
import { Input } from '@/components/common/Input';
import { Search } from 'lucide-react';

const mockCandidates = [
  {
    id: '1',
    name: 'María López',
    title: 'Senior Data Scientist',
    score: 94,
    skills: ['Python', 'Machine Learning', 'TensorFlow'],
    compatibility: 95,
    verified: true,
  },
  {
    id: '2',
    name: 'Juan García',
    title: 'Full Stack Developer',
    score: 91,
    skills: ['React', 'Node.js', 'PostgreSQL'],
    compatibility: 88,
    verified: true,
  },
  {
    id: '3',
    name: 'Carlos Rodríguez',
    title: 'DevOps Engineer',
    score: 87,
    skills: ['Docker', 'Kubernetes', 'AWS'],
    compatibility: 82,
    verified: false,
  },
];

export default function CandidatesPage() {
  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Búsqueda de Candidatos</h1>
          <p className="text-gray-600 mt-2">
            Encuentra los mejores candidatos para tu empresa
          </p>
        </div>

        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <Input placeholder="Buscar candidatos..." className="pl-10" />
          </div>
          <Button>Filtrar</Button>
        </div>

        <div className="space-y-4">
          {mockCandidates.map((candidate) => (
            <Card key={candidate.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4">
                    <Avatar
                      alt={candidate.name}
                      size="lg"
                      initials={candidate.name.slice(0, 2)}
                    />
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        {candidate.name}
                      </h3>
                      <p className="text-gray-600">{candidate.title}</p>
                      <div className="flex items-center gap-2 mt-2">
                        {candidate.verified && (
                          <Badge variant="success">✓ Verificado</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-600">
                      {candidate.score}
                    </p>
                    <p className="text-sm text-gray-600">score</p>
                    <p className="text-lg font-bold text-green-600 mt-2">
                      {candidate.compatibility}%
                    </p>
                    <p className="text-xs text-gray-600">compatibilidad</p>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Habilidades</p>
                  <div className="flex flex-wrap gap-2">
                    {candidate.skills.map((skill) => (
                      <Badge key={skill} variant="info">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button className="flex-1">Ver Perfil</Button>
                  <Button variant="secondary" className="flex-1">
                    Contactar
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </MainLayout>
  );
}

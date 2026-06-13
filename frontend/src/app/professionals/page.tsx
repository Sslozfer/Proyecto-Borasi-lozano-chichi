'use client';

import React from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Avatar } from '@/components/common/Avatar';
import { Input } from '@/components/common/Input';
import { Search } from 'lucide-react';

const mockProfessionals = [
  {
    id: '1',
    name: 'Juan García',
    email: 'juan@example.com',
    globalScore: 85,
    skills: ['React', 'TypeScript', 'Node.js'],
    verified: true,
  },
  {
    id: '2',
    name: 'María López',
    email: 'maria@example.com',
    globalScore: 92,
    skills: ['Python', 'Data Science', 'ML'],
    verified: true,
  },
  {
    id: '3',
    name: 'Carlos Rodríguez',
    email: 'carlos@example.com',
    globalScore: 78,
    skills: ['Java', 'Spring Boot', 'Kubernetes'],
    verified: false,
  },
];

export default function ProfessionalsPage() {
  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Profesionales</h1>
          <p className="text-gray-600 mt-2">
            Explora profesionales verificados
          </p>
        </div>

        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <Input placeholder="Buscar..." className="pl-10" />
          </div>
          <Button>Filtrar</Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mockProfessionals.map((professional) => (
            <Card key={professional.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Avatar alt={professional.name} size="lg" initials={professional.name.slice(0, 2)} />
                    <div>
                      <h3 className="font-bold text-gray-900">
                        {professional.name}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {professional.email}
                      </p>
                    </div>
                  </div>
                  {professional.verified && (
                    <Badge variant="success">✓ Verificado</Badge>
                  )}
                </div>

                <div className="mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">
                      Score Global
                    </span>
                    <span className="text-2xl font-bold text-blue-600">
                      {professional.globalScore}
                    </span>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    Habilidades
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {professional.skills.map((skill) => (
                      <Badge key={skill} variant="info">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Button className="w-full">Ver Perfil</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </MainLayout>
  );
}

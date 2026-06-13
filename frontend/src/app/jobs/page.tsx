'use client';

import React from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Search } from 'lucide-react';

const mockJobs = [
  {
    id: '1',
    title: 'Senior React Developer',
    company: 'TechCorp',
    location: 'Madrid',
    salary: '45k - 55k€',
    skills: ['React', 'TypeScript', 'Node.js'],
    type: 'Full-time',
  },
  {
    id: '2',
    title: 'Data Scientist',
    company: 'InnovaLabs',
    location: 'Barcelona',
    salary: '40k - 50k€',
    skills: ['Python', 'Machine Learning', 'SQL'],
    type: 'Full-time',
  },
  {
    id: '3',
    title: 'DevOps Engineer',
    company: 'CloudWorks',
    location: 'Remote',
    salary: '35k - 45k€',
    skills: ['Docker', 'Kubernetes', 'AWS'],
    type: 'Full-time',
  },
];

export default function JobsPage() {
  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Búsqueda de Empleos</h1>
          <p className="text-gray-600 mt-2">
            Encuentra oportunidades laborales que se adaptan a tu perfil
          </p>
        </div>

        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <Input placeholder="Buscar empleos..." className="pl-10" />
          </div>
          <Button>Filtrar</Button>
        </div>

        <div className="space-y-4">
          {mockJobs.map((job) => (
            <Card key={job.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
                    <p className="text-gray-600">{job.company}</p>
                    <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                      <span>📍 {job.location}</span>
                      <span>•</span>
                      <Badge variant="info">{job.type}</Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-blue-600">{job.salary}</p>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Skills Requeridos</p>
                  <div className="flex flex-wrap gap-2">
                    {job.skills.map((skill) => (
                      <Badge key={skill} variant="info">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Button className="w-full">Ver Detalles y Aplicar</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </MainLayout>
  );
}

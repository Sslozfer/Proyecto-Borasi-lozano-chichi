'use client';

import React from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';

const mockApplications = [
  {
    id: '1',
    position: 'Senior React Developer',
    company: 'TechCorp',
    status: 'pending',
    appliedDate: '2024-01-15',
    compatibility: 92,
  },
  {
    id: '2',
    position: 'Full Stack Developer',
    company: 'InnovaLabs',
    status: 'accepted',
    appliedDate: '2024-01-10',
    compatibility: 88,
  },
  {
    id: '3',
    position: 'Frontend Developer',
    company: 'StartupXYZ',
    status: 'rejected',
    appliedDate: '2024-01-05',
    compatibility: 75,
  },
];

const statusLabels = {
  pending: { label: 'Pendiente', variant: 'warning' as const },
  accepted: { label: 'Aceptada', variant: 'success' as const },
  rejected: { label: 'Rechazada', variant: 'danger' as const },
};

export default function ApplicationsPage() {
  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mis Solicitudes</h1>
          <p className="text-gray-600 mt-2">
            Rastrear tus solicitudes de empleo
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-gray-600">Total de Solicitudes</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">
                {mockApplications.length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-gray-600">Pendientes</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">
                {mockApplications.filter((a) => a.status === 'pending').length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-gray-600">Aceptadas</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {mockApplications.filter((a) => a.status === 'accepted').length}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          {mockApplications.map((app) => (
            <Card key={app.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">
                      {app.position}
                    </h3>
                    <p className="text-gray-600">{app.company}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Aplicación: {app.appliedDate}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant={statusLabels[app.status].variant}
                      className="mb-2"
                    >
                      {statusLabels[app.status].label}
                    </Badge>
                    <p className="text-lg font-bold text-blue-600">
                      {app.compatibility}%
                    </p>
                    <p className="text-xs text-gray-600">compatibilidad</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1">
                    Ver Detalles
                  </Button>
                  {app.status === 'pending' && (
                    <Button variant="danger" className="flex-1">
                      Cancelar
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </MainLayout>
  );
}

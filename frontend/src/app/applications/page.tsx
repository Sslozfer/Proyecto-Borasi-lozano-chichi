'use client';

import React, { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { RoleGuard } from '@/components/common/RoleGuard';
import { Card, CardContent } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { jobsApi, type JobApplication } from '@/lib/api';

const statusLabels: Record<string, { label: string; variant: 'warning' | 'success' | 'danger' | 'default' }> = {
  pending:               { label: 'Pendiente',          variant: 'warning' },
  auto_accepted:         { label: 'Aceptada (auto)',    variant: 'success' },
  accepted:              { label: 'Aceptada',           variant: 'success' },
  rejected_by_candidate: { label: 'Rechazada por ti',   variant: 'default' },
  rejected_by_company:   { label: 'Rechazada',          variant: 'danger'  },
  withdrawn:             { label: 'Retirada',           variant: 'default' },
};

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [withdrawingId, setWithdrawingId] = useState<number | null>(null);

  const load = () => {
    setLoading(true);
    jobsApi.getMyApplications()
      .then(setApplications)
      .catch((err) => setError(err instanceof Error ? err.message : 'Error al cargar solicitudes'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleWithdraw = async (id: number) => {
    if (!confirm('¿Seguro que querés retirar esta solicitud?')) return;
    setWithdrawingId(id);
    try {
      await jobsApi.withdraw(id);
      load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al retirar la solicitud');
    } finally {
      setWithdrawingId(null);
    }
  };

  const pendingCount = applications.filter((a) => a.status === 'pending').length;
  const acceptedCount = applications.filter((a) => a.status === 'accepted' || a.status === 'auto_accepted').length;

  return (
    <RoleGuard allow={['user', 'admin']}>
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mis Solicitudes</h1>
          <p className="text-gray-600 mt-2">
            Rastrear tus solicitudes de empleo
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-gray-600">Total de Solicitudes</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">
                {applications.length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-gray-600">Pendientes</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">{pendingCount}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-gray-600">Aceptadas</p>
              <p className="text-3xl font-bold text-green-600 mt-2">{acceptedCount}</p>
            </CardContent>
          </Card>
        </div>

        {loading && (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i}><CardContent className="pt-6 h-28 animate-pulse bg-gray-50 rounded-xl" /></Card>
            ))}
          </div>
        )}

        {!loading && applications.length === 0 && (
          <p className="text-center text-gray-500 py-8">
            Todavía no aplicaste a ninguna publicación. Buscá oportunidades en{' '}
            <a href="/jobs" className="text-blue-600 hover:underline">Empleos</a>.
          </p>
        )}

        <div className="space-y-4">
          {applications.map((app) => {
            const status = statusLabels[app.status] ?? { label: app.status, variant: 'default' as const };
            return (
              <Card key={app.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        Publicación #{app.job_post_id}
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">
                        Aplicación: {new Date(app.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge variant={status.variant} className="mb-2">
                        {status.label}
                      </Badge>
                      {app.compatibility_score != null && (
                        <>
                          <p className="text-lg font-bold text-blue-600">
                            {Math.round(app.compatibility_score)}%
                          </p>
                          <p className="text-xs text-gray-600">compatibilidad</p>
                        </>
                      )}
                    </div>
                  </div>

                  {expandedId === app.id && (
                    <div className="mb-4 p-3 bg-gray-50 rounded-lg text-sm text-gray-700 space-y-1">
                      <p><span className="font-medium">Modo:</span> {app.conditions_snapshot ? JSON.stringify(app.conditions_snapshot) : '—'}</p>
                      {app.rejection_reason && (
                        <p><span className="font-medium">Motivo de rechazo:</span> {app.rejection_reason}</p>
                      )}
                      {app.auto_offer_expires_at && (
                        <p><span className="font-medium">Oferta expira:</span> {new Date(app.auto_offer_expires_at as unknown as string).toLocaleString()}</p>
                      )}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => setExpandedId(expandedId === app.id ? null : app.id)}
                    >
                      {expandedId === app.id ? 'Ocultar Detalles' : 'Ver Detalles'}
                    </Button>
                    {app.status === 'pending' && (
                      <Button
                        variant="danger"
                        className="flex-1"
                        isLoading={withdrawingId === app.id}
                        onClick={() => handleWithdraw(app.id)}
                      >
                        Cancelar
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </MainLayout>
    </RoleGuard>
  );
}

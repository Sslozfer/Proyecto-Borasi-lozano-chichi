'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Building2, Mail } from 'lucide-react';
import { companiesApi, type Company } from '@/lib/api';

export default function CompanyDetailPage() {
  const params = useParams();
  const id = Number(params?.id);

  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    companiesApi.getOne(id)
      .then(setCompany)
      .catch((err) => setError(err instanceof Error ? err.message : 'Error al cargar la empresa'))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <MainLayout>
      <div className="space-y-6">
        {loading && (
          <Card><CardContent className="pt-6 h-48 animate-pulse bg-gray-50 rounded-xl" /></Card>
        )}

        {!loading && error && (
          <Card>
            <CardContent className="py-10 text-center text-gray-500">
              No se pudo cargar esta empresa. {error}
            </CardContent>
          </Card>
        )}

        {!loading && company && (
          <>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-blue-100 rounded-lg">
                      <Building2 className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h1 className="text-2xl font-bold text-gray-900">{company.name}</h1>
                      {company.domain && <p className="text-sm text-gray-500">{company.domain}</p>}
                    </div>
                  </div>
                  {company.verified && <Badge variant="success">✓ Verificada</Badge>}
                </div>

                {company.contact_email && (
                  <a
                    href={`mailto:${company.contact_email}`}
                    className="inline-flex items-center gap-2 text-blue-600 hover:underline mt-3 text-sm"
                  >
                    <Mail className="w-4 h-4" />
                    {company.contact_email}
                  </a>
                )}
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader><h3 className="font-bold text-gray-900 text-sm">Score General</h3></CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold text-blue-600 text-center">
                    {Math.round(company.company_score)}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><h3 className="font-bold text-gray-900 text-sm">Reputación Interna</h3></CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold text-green-600 text-center">
                    {Math.round(company.internal_reputation)}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><h3 className="font-bold text-gray-900 text-sm">Percepción Externa</h3></CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold text-purple-600 text-center">
                    {Math.round(company.external_perception)}
                  </p>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </MainLayout>
  );
}

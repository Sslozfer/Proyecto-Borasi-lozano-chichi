'use client';

import React from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Search, Building2 } from 'lucide-react';

const mockCompanies = [
  {
    id: '1',
    name: 'TechCorp',
    domain: 'techcorp.com',
    verified: true,
    employeeQuality: 87,
    employees: 245,
  },
  {
    id: '2',
    name: 'InnovaLabs',
    domain: 'innovalabs.io',
    verified: true,
    employeeQuality: 92,
    employees: 89,
  },
  {
    id: '3',
    name: 'DataSolutions',
    domain: 'datasolutions.io',
    verified: false,
    employeeQuality: 78,
    employees: 56,
  },
];

export default function CompaniesPage() {
  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Empresas</h1>
          <p className="text-gray-600 mt-2">
            Descubre empresas y su reputación de talento
          </p>
        </div>

        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <Input placeholder="Buscar empresas..." className="pl-10" />
          </div>
          <Button>Filtrar</Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mockCompanies.map((company) => (
            <Card key={company.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-blue-100 rounded-lg">
                      <Building2 className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">
                        {company.name}
                      </h3>
                      <p className="text-sm text-gray-500">{company.domain}</p>
                    </div>
                  </div>
                  {company.verified && (
                    <Badge variant="success">✓ Verificada</Badge>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Calidad</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {company.employeeQuality}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Empleados</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {company.employees}
                    </p>
                  </div>
                </div>

                <Button className="w-full">Ver Empresa</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </MainLayout>
  );
}

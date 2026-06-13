'use client';

import React from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { useAuthStore } from '@/store/auth.store';

export default function SettingsPage() {
  const { user } = useAuthStore();

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Configuración</h1>
          <p className="text-gray-600 mt-2">
            Gestiona tu perfil y preferencias
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <h2 className="text-xl font-bold">Información de Perfil</h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nombre
                  </label>
                  <Input defaultValue={user?.name} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <Input type="email" defaultValue={user?.email} />
                </div>
                <Button>Guardar Cambios</Button>
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <h2 className="text-xl font-bold">Privacidad</h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <label className="flex items-center gap-2">
                  <input type="checkbox" defaultChecked />
                  <span className="text-sm text-gray-700">
                    Mostrar puntuación global
                  </span>
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" defaultChecked />
                  <span className="text-sm text-gray-700">
                    Permitir evaluaciones anónimas
                  </span>
                </label>
                <Button>Guardar</Button>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <h2 className="text-xl font-bold">Verificación</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="text-sm font-medium text-green-600 mt-1">
                  ✓ Verificado
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Identidad</p>
                <p className="text-sm font-medium text-yellow-600 mt-1">
                  ⏳ Pendiente
                </p>
              </div>
              <Button className="w-full">Verificar</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}

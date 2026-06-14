'use client';

import React, { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { useAuthStore } from '@/store/auth.store';
import { usersApi } from '@/lib/api';

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await usersApi.updateMe({ name, email });
      setMessage({ type: 'ok', text: 'Cambios guardados correctamente.' });
    } catch (err: unknown) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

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
                {message && (
                  <div className={`p-3 rounded-lg text-sm border ${
                    message.type === 'ok'
                      ? 'bg-green-50 border-green-200 text-green-700'
                      : 'bg-red-50 border-red-200 text-red-700'
                  }`}>
                    {message.text}
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nombre
                  </label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <Button onClick={handleSave} isLoading={saving}>Guardar Cambios</Button>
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
                <p className="text-xs text-gray-400">
                  Estas preferencias todavía no se guardan: el backend no tiene un endpoint
                  para persistirlas.
                </p>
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
              <p className="text-xs text-gray-400">
                La verificación de identidad todavía no tiene un flujo implementado
                en el backend.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}

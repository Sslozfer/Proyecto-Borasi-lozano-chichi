'use client';

import React, { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Badge } from '@/components/common/Badge';
import { useAuthStore } from '@/store/auth.store';
import { ratingsApi, categoriesApi, type Category } from '@/lib/api';
import { X } from 'lucide-react';

const mockReceived = [
  { id: '1', from: 'Carlos Rodríguez', skill: 'React', score: 95, context: 'Jefe', date: '2024-01-15', comment: 'Excelente trabajo en el proyecto frontend' },
  { id: '2', from: 'Ana Martínez', skill: 'TypeScript', score: 92, context: 'Par', date: '2024-01-10', comment: 'Gran dominio del sistema de tipos' },
];
const mockGiven = [
  { id: '3', to: 'María López', skill: 'Data Science', score: 94, context: 'Colega', date: '2024-01-12' },
];

export default function MyEvaluationsPage() {
  const [activeTab, setActiveTab] = useState<'received' | 'given'>('received');
  const [showModal, setShowModal] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({ to_user_id: '', evaluation_category_id: '', score: '80', source_type: 'peer' as const });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (showModal && categories.length === 0) {
      categoriesApi.getAll().then(setCategories).catch(() => setCategories([]));
    }
  }, [showModal, categories.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await ratingsApi.create({
        to_user_id: Number(form.to_user_id),
        evaluation_category_id: Number(form.evaluation_category_id),
        score: Number(form.score),
        source_type: form.source_type,
      });
      setSuccess(true);
      setTimeout(() => { setShowModal(false); setSuccess(false); }, 1500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al enviar evaluación');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mis Evaluaciones</h1>
          <p className="text-gray-600 mt-1">Evaluaciones recibidas y dadas</p>
        </div>

        <div className="flex items-center justify-between border-b border-gray-200 pb-2">
          <div className="flex gap-2">
            {(['received', 'given'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 font-medium transition-colors rounded-t-lg ${
                  activeTab === tab ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab === 'received' ? `Recibidas (${mockReceived.length})` : `Dadas (${mockGiven.length})`}
              </button>
            ))}
          </div>
          <Button onClick={() => setShowModal(true)}>+ Nueva Evaluación</Button>
        </div>

        {activeTab === 'received' && (
          <div className="space-y-4">
            {mockReceived.map((ev) => (
              <Card key={ev.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-gray-900">{ev.from} te evaluó en <span className="text-blue-600">{ev.skill}</span></h3>
                      <p className="text-sm text-gray-500 mt-1">{ev.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-bold text-blue-600">{ev.score}</p>
                      <Badge variant="info">{ev.context}</Badge>
                    </div>
                  </div>
                  {ev.comment && (
                    <p className="text-gray-700 p-3 bg-gray-50 rounded-lg italic text-sm">"{ev.comment}"</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {activeTab === 'given' && (
          <div className="space-y-4">
            {mockGiven.map((ev) => (
              <Card key={ev.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-gray-900">Evaluaste a <span className="text-blue-600">{ev.to}</span> en {ev.skill}</h3>
                      <p className="text-sm text-gray-500 mt-1">{ev.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-bold text-blue-600">{ev.score}</p>
                      <Badge variant="info">{ev.context}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Nueva Evaluación</h2>
                <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-gray-100">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </CardHeader>
            <CardContent>
              {success ? (
                <div className="text-center py-6">
                  <p className="text-5xl mb-3">✅</p>
                  <p className="font-bold text-green-700">Evaluación enviada</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">ID del usuario a evaluar</label>
                    <Input
                      type="number"
                      placeholder="Ej: 42"
                      value={form.to_user_id}
                      onChange={(e) => setForm(f => ({ ...f, to_user_id: e.target.value }))}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
                    <select
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={form.evaluation_category_id}
                      onChange={(e) => setForm(f => ({ ...f, evaluation_category_id: e.target.value }))}
                      required
                    >
                      <option value="">Seleccionar...</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Score (1-100): <strong>{form.score}</strong></label>
                    <input
                      type="range" min="1" max="100"
                      value={form.score}
                      onChange={(e) => setForm(f => ({ ...f, score: e.target.value }))}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Relación</label>
                    <select
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={form.source_type}
                      onChange={(e) => setForm(f => ({ ...f, source_type: e.target.value as 'employer' | 'peer' | 'client' }))}
                    >
                      <option value="employer">Empleador/Jefe</option>
                      <option value="peer">Par/Colega</option>
                      <option value="client">Cliente</option>
                    </select>
                  </div>

                  <Button type="submit" className="w-full" isLoading={submitting}>
                    Enviar Evaluación
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </MainLayout>
  );
}

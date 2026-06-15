'use client';

import React, { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Badge } from '@/components/common/Badge';
import { ratingsApi, categoriesApi, type Category, type RatingEntry, type JobType } from '@/lib/api';
import { X } from 'lucide-react';

const sourceTypeLabels: Record<string, string> = {
  employer: 'Empleador/Jefe',
  peer: 'Par/Colega',
  client: 'Cliente',
};

export default function MyEvaluationsPage() {
  const [activeTab, setActiveTab] = useState<'received' | 'given'>('received');
  const [received, setReceived] = useState<RatingEntry[]>([]);
  const [given, setGiven] = useState<RatingEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [jobTypes, setJobTypes] = useState<JobType[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({
    to_user_id: '',
    job_type_id: '',
    evaluation_category_id: '',
    score: '80',
    source_type: 'peer' as 'employer' | 'peer' | 'client',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Categorías del rubro elegido que la fuente seleccionada puede evaluar
  // (ej: un "peer" solo ve subáreas con peer_weight > 0)
  const weightKey = `${form.source_type}_weight` as 'employer_weight' | 'peer_weight' | 'client_weight';
  const availableCategories = categories.filter((c) => c[weightKey] > 0);

  const loadEvaluations = () => {
    setLoading(true);
    Promise.all([
      ratingsApi.getReceived().catch(() => []),
      ratingsApi.getGiven().catch(() => []),
    ]).then(([r, g]) => {
      setReceived(r);
      setGiven(g);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { loadEvaluations(); }, []);

  useEffect(() => {
    if (showModal && jobTypes.length === 0) {
      categoriesApi.getJobTypes(true).then(setJobTypes).catch(() => setJobTypes([]));
    }
  }, [showModal, jobTypes.length]);

  useEffect(() => {
    if (!form.job_type_id) { setCategories([]); return; }
    categoriesApi.getByJobType(Number(form.job_type_id)).then(setCategories).catch(() => setCategories([]));
  }, [form.job_type_id]);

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
      loadEvaluations();
      setTimeout(() => {
        setShowModal(false);
        setSuccess(false);
        setForm({ to_user_id: '', job_type_id: '', evaluation_category_id: '', score: '80', source_type: 'peer' });
      }, 1500);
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
                {tab === 'received' ? `Recibidas (${received.length})` : `Dadas (${given.length})`}
              </button>
            ))}
          </div>
          <Button onClick={() => setShowModal(true)}>+ Nueva Evaluación</Button>
        </div>

        {loading && (
          <div className="space-y-4">
            {[...Array(2)].map((_, i) => (
              <Card key={i}><CardContent className="pt-6 h-24 animate-pulse bg-gray-50 rounded-xl" /></Card>
            ))}
          </div>
        )}

        {!loading && activeTab === 'received' && (
          received.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Todavía no recibiste evaluaciones.</p>
          ) : (
            <div className="space-y-4">
              {received.map((ev) => (
                <Card key={ev.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-gray-900">
                          {ev.from_name ?? 'Alguien'} te evaluó en <span className="text-blue-600">{ev.category}</span>
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">{new Date(ev.created_at).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-bold text-blue-600">{ev.score}</p>
                        <Badge variant="info">{sourceTypeLabels[ev.source_type] ?? ev.source_type}</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )
        )}

        {!loading && activeTab === 'given' && (
          given.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Todavía no diste evaluaciones.</p>
          ) : (
            <div className="space-y-4">
              {given.map((ev) => (
                <Card key={ev.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-gray-900">
                          Evaluaste a <span className="text-blue-600">{ev.to_name}</span> en {ev.category}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">{new Date(ev.created_at).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-bold text-blue-600">{ev.score}</p>
                        <Badge variant="info">{sourceTypeLabels[ev.source_type] ?? ev.source_type}</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tu relación con esa persona</label>
                    <select
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={form.source_type}
                      onChange={(e) => setForm(f => ({ ...f, source_type: e.target.value as 'employer' | 'peer' | 'client', evaluation_category_id: '' }))}
                    >
                      <option value="employer">Soy/fui su Empleador o Jefe</option>
                      <option value="peer">Soy/fui su Par o Colega</option>
                      <option value="client">Soy/fui su Cliente</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Rubro</label>
                    <select
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={form.job_type_id}
                      onChange={(e) => setForm(f => ({ ...f, job_type_id: e.target.value, evaluation_category_id: '' }))}
                      required
                    >
                      <option value="">Seleccionar...</option>
                      {jobTypes.map(jt => <option key={jt.id} value={jt.id}>{jt.name}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Subárea a evaluar</label>
                    <select
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={form.evaluation_category_id}
                      onChange={(e) => setForm(f => ({ ...f, evaluation_category_id: e.target.value }))}
                      required
                      disabled={!form.job_type_id}
                    >
                      <option value="">Seleccionar...</option>
                      {availableCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    {form.job_type_id && availableCategories.length === 0 && (
                      <p className="text-xs text-gray-400 mt-1">
                        No hay subáreas que un &quot;{sourceTypeLabels[form.source_type]}&quot; pueda evaluar en este rubro.
                      </p>
                    )}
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

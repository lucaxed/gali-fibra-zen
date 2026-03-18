import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { ClipboardList, Clock, CheckCircle, AlertTriangle, AlertOctagon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import type { Parte } from '@/types/work';

export default function GestionDashboard() {
  const [partes, setPartes] = useState<Parte[]>([]);
  const [filter, setFilter] = useState<'hoy' | 'semana' | 'todos'>('hoy');

  const fetchPartes = async () => {
    let query = supabase.from('partes').select('*');
    const today = new Date().toISOString().split('T')[0];

    if (filter === 'hoy') {
      query = query.eq('scheduled_date', today);
    } else if (filter === 'semana') {
      const endOfWeek = new Date();
      endOfWeek.setDate(endOfWeek.getDate() + 7);
      query = query.gte('scheduled_date', today).lte('scheduled_date', endOfWeek.toISOString().split('T')[0]);
    }

    const { data } = await query.order('scheduled_date', { ascending: true });
    setPartes((data as unknown as Parte[]) || []);
  };

  useEffect(() => { fetchPartes(); }, [filter]);

  const total = partes.length;
  const pendientes = partes.filter(p => p.status === 'pendiente').length;
  const completados = partes.filter(p => p.status === 'completado').length;
  const urgentes = partes.filter(p => p.priority === 'urgente').length;
  const incidencias = partes.filter(p => p.status === 'incidencia').length;

  const kpis = [
    { label: 'Total partes', value: total, icon: ClipboardList, color: 'text-slate-600 bg-slate-100' },
    { label: 'Pendientes', value: pendientes, icon: Clock, color: 'text-amber-600 bg-amber-50' },
    { label: 'Completados', value: completados, icon: CheckCircle, color: 'text-green-600 bg-green-50' },
    { label: 'Urgentes', value: urgentes, icon: AlertTriangle, color: 'text-red-600 bg-red-50' },
    { label: 'Incidencias', value: incidencias, icon: AlertOctagon, color: 'text-red-600 bg-red-50' },
  ];

  const filters = [
    { key: 'hoy' as const, label: 'Hoy' },
    { key: 'semana' as const, label: 'Esta semana' },
    { key: 'todos' as const, label: 'Todos' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
        <div className="flex gap-2">
          {filters.map(f => (
            <Button
              key={f.key}
              variant={filter === f.key ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter(f.key)}
              className={filter === f.key ? 'bg-slate-900 hover:bg-slate-800' : ''}
            >
              {f.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map(kpi => (
          <Card key={kpi.label} className="border-slate-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${kpi.color}`}>
                  <kpi.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{kpi.value}</p>
                  <p className="text-xs text-slate-500">{kpi.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex gap-3">
        <Link to="/gestion/partes/nuevo">
          <Button className="bg-slate-900 hover:bg-slate-800">+ Nuevo parte</Button>
        </Link>
        <Link to="/gestion/partes">
          <Button variant="outline">Ver todos los partes</Button>
        </Link>
      </div>
    </div>
  );
}

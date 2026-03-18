import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { MapPin, GripVertical, ArrowUp, ArrowDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Parte, Profile } from '@/types/work';
import { TYPE_LABELS, STATUS_LABELS, STATUS_COLORS } from '@/types/work';

export default function GestionPlanificador() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [workers, setWorkers] = useState<Profile[]>([]);
  const [partes, setPartes] = useState<Parte[]>([]);
  const { toast } = useToast();

  const fetchData = async () => {
    const [{ data: w }, { data: p }] = await Promise.all([
      supabase.from('profiles').select('*').eq('role', 'trabajador' as any).eq('is_active', true),
      supabase.from('partes').select('*').eq('scheduled_date', date).order('visit_order', { ascending: true }).order('scheduled_time', { ascending: true }),
    ]);
    setWorkers((w as unknown as Profile[]) || []);
    setPartes((p as unknown as Parte[]) || []);
  };

  useEffect(() => { fetchData(); }, [date]);

  const unassigned = partes.filter(p => !p.assigned_to);

  const workerPartes = (workerId: string) =>
    partes.filter(p => p.assigned_to === workerId).sort((a, b) => (a.visit_order ?? 99) - (b.visit_order ?? 99));

  const assignToWorker = async (parteId: string, workerId: string) => {
    const wPartes = workerPartes(workerId);
    await supabase.from('partes').update({
      assigned_to: workerId,
      status: 'programado' as any,
      visit_order: wPartes.length + 1,
    }).eq('id', parteId);
    toast({ title: 'Parte asignado' });
    fetchData();
  };

  const moveOrder = async (parteId: string, workerId: string, direction: 'up' | 'down') => {
    const wp = workerPartes(workerId);
    const idx = wp.findIndex(p => p.id === parteId);
    if ((direction === 'up' && idx === 0) || (direction === 'down' && idx === wp.length - 1)) return;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    await Promise.all([
      supabase.from('partes').update({ visit_order: idx + 1 }).eq('id', wp[swapIdx].id),
      supabase.from('partes').update({ visit_order: swapIdx + 1 }).eq('id', wp[idx].id),
    ]);
    fetchData();
  };

  const openRoute = (workerId: string) => {
    const wp = workerPartes(workerId);
    if (!wp.length) return;
    const addresses = wp.map(p => encodeURIComponent(p.address)).join('/');
    window.open(`https://www.google.com/maps/dir/${addresses}`, '_blank');
  };

  const ParteCard = ({ p, showAssign }: { p: Parte; showAssign?: boolean }) => (
    <div className="p-3 bg-white rounded-lg border border-slate-200 shadow-sm space-y-1">
      <div className="flex items-center gap-2">
        <Badge variant="outline" className={`text-[10px] ${p.type === 'averia' ? 'border-red-300 text-red-700' : 'border-blue-300 text-blue-700'}`}>
          {TYPE_LABELS[p.type]}
        </Badge>
        <span className={`inline-flex px-1.5 py-0.5 rounded-full text-[10px] font-medium border ${STATUS_COLORS[p.status]}`}>
          {STATUS_LABELS[p.status]}
        </span>
        {p.priority === 'urgente' && <Badge className="bg-red-500 text-white text-[10px] px-1">!</Badge>}
      </div>
      <p className="text-sm font-medium text-slate-900">{p.client_name}</p>
      <p className="text-xs text-slate-500 truncate">{p.address}</p>
      {p.scheduled_time && <p className="text-xs text-slate-400">{p.scheduled_time.slice(0, 5)}</p>}
      {showAssign && (
        <div className="flex gap-1 pt-1">
          {workers.map(w => (
            <button
              key={w.id}
              onClick={() => assignToWorker(p.id, w.id)}
              className="text-[10px] px-2 py-1 rounded text-white font-medium"
              style={{ backgroundColor: w.color || '#64748b' }}
            >
              {w.full_name.slice(0, 3)}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-2xl font-bold text-slate-900">Planificador</h2>
        <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-auto" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Unassigned */}
        <div className="bg-slate-100 rounded-xl p-3 space-y-2">
          <h3 className="text-sm font-bold text-slate-600 mb-2">Sin asignar ({unassigned.length})</h3>
          {unassigned.map(p => <ParteCard key={p.id} p={p} showAssign />)}
          {unassigned.length === 0 && <p className="text-xs text-slate-400 text-center py-4">Todo asignado ✓</p>}
        </div>

        {/* Worker columns */}
        {workers.map(w => {
          const wp = workerPartes(w.id);
          return (
            <div key={w.id} className="rounded-xl p-3 space-y-2" style={{ backgroundColor: `${w.color}10`, borderTop: `3px solid ${w.color}` }}>
              <h3 className="text-sm font-bold" style={{ color: w.color || '#64748b' }}>{w.full_name} ({wp.length})</h3>
              {wp.map((p, idx) => (
                <div key={p.id} className="relative">
                  <div className="absolute -left-1 top-1/2 -translate-y-1/2 flex flex-col gap-0.5">
                    <button onClick={() => moveOrder(p.id, w.id, 'up')} disabled={idx === 0} className="text-slate-400 hover:text-slate-600 disabled:opacity-20">
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button onClick={() => moveOrder(p.id, w.id, 'down')} disabled={idx === wp.length - 1} className="text-slate-400 hover:text-slate-600 disabled:opacity-20">
                      <ArrowDown className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="ml-4">
                    <ParteCard p={p} />
                  </div>
                </div>
              ))}
              {wp.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full text-xs mt-2"
                  onClick={() => openRoute(w.id)}
                >
                  <MapPin className="h-3 w-3 mr-1" />Abrir ruta en Maps
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

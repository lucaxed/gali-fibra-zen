import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { MapPin, Phone, Pencil, Trash2, UserPlus, Plus, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Parte, Profile, ParteStatus, ParteType } from '@/types/work';
import { STATUS_COLORS, STATUS_LABELS, TYPE_LABELS, PRIORITY_LABELS } from '@/types/work';
import AssignmentSheet from '@/components/work/AssignmentSheet';

export default function GestionPartes() {
  const [partes, setPartes] = useState<(Parte & { worker?: Profile })[]>([]);
  const [workers, setWorkers] = useState<Profile[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ParteStatus | ''>('');
  const [typeFilter, setTypeFilter] = useState<ParteType | ''>('');
  const [workerFilter, setWorkerFilter] = useState('');
  const [assignParte, setAssignParte] = useState<Parte | null>(null);
  const { toast } = useToast();

  const fetchData = async () => {
    const [{ data: p }, { data: w }] = await Promise.all([
      supabase.from('partes').select('*').order('scheduled_date', { ascending: false }).order('scheduled_time', { ascending: true }),
      supabase.from('profiles').select('*').eq('role', 'trabajador' as any).eq('is_active', true),
    ]);
    const workersList = (w as unknown as Profile[]) || [];
    setWorkers(workersList);
    const workerMap = Object.fromEntries(workersList.map(w => [w.id, w]));
    setPartes(((p as unknown as Parte[]) || []).map(parte => ({
      ...parte,
      worker: parte.assigned_to ? workerMap[parte.assigned_to] : undefined,
    })));
  };

  useEffect(() => { fetchData(); }, []);

  const deleteParte = async (id: string) => {
    if (!confirm('¿Eliminar este parte?')) return;
    await supabase.from('partes').delete().eq('id', id);
    toast({ title: 'Parte eliminado' });
    fetchData();
  };

  const filtered = partes.filter(p => {
    if (search && !p.client_name.toLowerCase().includes(search.toLowerCase()) && !p.address.toLowerCase().includes(search.toLowerCase())) return false;
    if (statusFilter && p.status !== statusFilter) return false;
    if (typeFilter && p.type !== typeFilter) return false;
    if (workerFilter && p.assigned_to !== workerFilter) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-2xl font-bold text-slate-900">Partes</h2>
        <Link to="/gestion/partes/nuevo">
          <Button className="bg-slate-900 hover:bg-slate-800"><Plus className="h-4 w-4 mr-1" />Nuevo</Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input placeholder="Buscar cliente o dirección..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <select className="border rounded-md px-3 py-2 text-sm bg-white" value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)}>
          <option value="">Todos los estados</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select className="border rounded-md px-3 py-2 text-sm bg-white" value={typeFilter} onChange={e => setTypeFilter(e.target.value as any)}>
          <option value="">Todos los tipos</option>
          {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select className="border rounded-md px-3 py-2 text-sm bg-white" value={workerFilter} onChange={e => setWorkerFilter(e.target.value)}>
          <option value="">Todos los trabajadores</option>
          {workers.map(w => <option key={w.id} value={w.id}>{w.full_name}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-slate-50">
              <th className="text-left p-3 font-medium text-slate-600">Tipo</th>
              <th className="text-left p-3 font-medium text-slate-600">Cliente</th>
              <th className="text-left p-3 font-medium text-slate-600 hidden md:table-cell">Dirección</th>
              <th className="text-left p-3 font-medium text-slate-600">Trabajador</th>
              <th className="text-left p-3 font-medium text-slate-600 hidden sm:table-cell">Fecha/Hora</th>
              <th className="text-left p-3 font-medium text-slate-600">Estado</th>
              <th className="text-left p-3 font-medium text-slate-600">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.id} className="border-b last:border-0 hover:bg-slate-50">
                <td className="p-3">
                  <Badge variant="outline" className={p.type === 'averia' ? 'border-red-300 text-red-700' : 'border-blue-300 text-blue-700'}>
                    {TYPE_LABELS[p.type]}
                  </Badge>
                  {p.priority === 'urgente' && (
                    <Badge className="ml-1 bg-red-500 text-white text-[10px]">Urgente</Badge>
                  )}
                </td>
                <td className="p-3">
                  <Link to={`/gestion/partes/${p.id}`} className="font-medium text-slate-900 hover:underline">{p.client_name}</Link>
                  {p.distribuidor_ref && <p className="text-xs text-slate-400">{p.distribuidor_ref}</p>}
                </td>
                <td className="p-3 hidden md:table-cell text-slate-600 max-w-[200px] truncate">{p.address}</td>
                <td className="p-3">
                  {p.worker ? (
                    <button
                      onClick={() => setAssignParte(p)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium text-white"
                      style={{ backgroundColor: p.worker.color || '#64748b' }}
                    >
                      {p.worker.full_name}
                    </button>
                  ) : (
                    <Button size="sm" variant="outline" className="text-xs h-7 border-dashed" onClick={() => setAssignParte(p)}>
                      <UserPlus className="h-3 w-3 mr-1" />Asignar
                    </Button>
                  )}
                </td>
                <td className="p-3 hidden sm:table-cell text-slate-600 text-xs">
                  {p.scheduled_date}<br />{p.scheduled_time?.slice(0, 5) || '-'}
                </td>
                <td className="p-3">
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium border ${STATUS_COLORS[p.status]}`}>
                    {STATUS_LABELS[p.status]}
                  </span>
                </td>
                <td className="p-3">
                  <div className="flex gap-1">
                    <a href={`https://maps.google.com/?q=${encodeURIComponent(p.address)}`} target="_blank" rel="noopener" className="p-1.5 rounded hover:bg-slate-100" title="Google Maps">
                      <MapPin className="h-4 w-4 text-slate-500" />
                    </a>
                    {p.client_phone && (
                      <a href={`tel:${p.client_phone}`} className="p-1.5 rounded hover:bg-slate-100" title="Llamar">
                        <Phone className="h-4 w-4 text-slate-500" />
                      </a>
                    )}
                    <Link to={`/gestion/partes/${p.id}/editar`} className="p-1.5 rounded hover:bg-slate-100" title="Editar">
                      <Pencil className="h-4 w-4 text-slate-500" />
                    </Link>
                    <button onClick={() => deleteParte(p.id)} className="p-1.5 rounded hover:bg-red-50" title="Eliminar">
                      <Trash2 className="h-4 w-4 text-red-400" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="p-8 text-center text-slate-400">No hay partes</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {assignParte && (
        <AssignmentSheet
          parte={assignParte}
          workers={workers}
          onClose={() => { setAssignParte(null); fetchData(); }}
        />
      )}
    </div>
  );
}

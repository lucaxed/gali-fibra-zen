import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Phone, Navigation, Play, CheckCircle, AlertTriangle, Loader2 } from 'lucide-react';
import type { Parte } from '@/types/work';
import { TYPE_LABELS, STATUS_LABELS, STATUS_COLORS } from '@/types/work';
import EjecutadoModal from '@/components/work/EjecutadoModal';
import IncidenciaModal from '@/components/work/IncidenciaModal';

export default function WorkerHome() {
  const { profile } = useAuth();
  const [tab, setTab] = useState<'hoy' | 'manana'>('hoy');
  const [partes, setPartes] = useState<Parte[]>([]);
  const [loading, setLoading] = useState(true);
  const [ejecutadoParte, setEjecutadoParte] = useState<Parte | null>(null);
  const [incidenciaParte, setIncidenciaParte] = useState<Parte | null>(null);

  const getDate = (offset: number) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toISOString().split('T')[0];
  };

  const fetchPartes = async () => {
    setLoading(true);
    const targetDate = tab === 'hoy' ? getDate(0) : getDate(1);
    const { data } = await supabase
      .from('partes')
      .select('*')
      .eq('assigned_to', profile!.id)
      .eq('scheduled_date', targetDate)
      .order('visit_order', { ascending: true })
      .order('scheduled_time', { ascending: true });
    setPartes((data as unknown as Parte[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchPartes(); }, [tab]);

  const updateStatus = async (parteId: string, status: string) => {
    await supabase.from('partes').update({ status } as any).eq('id', parteId);
    fetchPartes();
  };

  return (
    <div className="p-4 space-y-4 pb-20">
      {/* Tabs */}
      <div className="flex bg-slate-200 rounded-lg p-1">
        <button
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${tab === 'hoy' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
          onClick={() => setTab('hoy')}
        >
          Hoy
        </button>
        <button
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${tab === 'manana' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
          onClick={() => setTab('manana')}
        >
          Mañana
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-slate-400" /></div>
      ) : partes.length === 0 ? (
        <div className="text-center py-12 text-slate-400">
          <p className="text-lg">Sin partes para {tab === 'hoy' ? 'hoy' : 'mañana'}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {partes.map(p => (
            <div key={p.id} className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-sm">
              {/* Header badges */}
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline" className={`text-xs ${p.type === 'averia' ? 'border-red-300 text-red-700' : 'border-blue-300 text-blue-700'}`}>
                  {TYPE_LABELS[p.type]}
                </Badge>
                <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium border ${STATUS_COLORS[p.status]}`}>
                  {STATUS_LABELS[p.status]}
                </span>
                {p.priority === 'urgente' && <Badge className="bg-red-500 text-white text-xs">Urgente</Badge>}
                {p.scheduled_time && <span className="text-xs text-slate-400 ml-auto">{p.scheduled_time.slice(0, 5)}</span>}
              </div>

              {/* Client info */}
              <div>
                <p className="font-semibold text-slate-900">{p.client_name}</p>
                <p className="text-sm text-slate-500">{p.address}</p>
                {p.distribuidor_ref && <p className="text-xs text-slate-400 mt-1">Ref: {p.distribuidor_ref}</p>}
              </div>

              {/* Action buttons */}
              <div className="flex gap-2">
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(p.address)}`}
                  target="_blank"
                  rel="noopener"
                  className="flex-1"
                >
                  <Button variant="outline" size="sm" className="w-full text-xs">
                    <Navigation className="h-3 w-3 mr-1" />Navegar
                  </Button>
                </a>
                {p.client_phone && (
                  <a href={`tel:${p.client_phone}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full text-xs">
                      <Phone className="h-3 w-3 mr-1" />Llamar
                    </Button>
                  </a>
                )}
              </div>

              {/* Status actions */}
              <div className="flex gap-2">
                {p.status === 'programado' && (
                  <Button size="sm" className="w-full bg-orange-500 hover:bg-orange-600 text-white" onClick={() => updateStatus(p.id, 'en_curso')}>
                    <Play className="h-3 w-3 mr-1" />En Camino
                  </Button>
                )}
                {p.status === 'en_curso' && (
                  <>
                    <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700 text-white" onClick={() => setEjecutadoParte(p)}>
                      <CheckCircle className="h-3 w-3 mr-1" />Ejecutado
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1 border-red-300 text-red-600 hover:bg-red-50" onClick={() => setIncidenciaParte(p)}>
                      <AlertTriangle className="h-3 w-3 mr-1" />Incidencia
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {ejecutadoParte && (
        <EjecutadoModal parte={ejecutadoParte} onClose={() => { setEjecutadoParte(null); fetchPartes(); }} />
      )}
      {incidenciaParte && (
        <IncidenciaModal parte={incidenciaParte} onClose={() => { setIncidenciaParte(null); fetchPartes(); }} />
      )}
    </div>
  );
}

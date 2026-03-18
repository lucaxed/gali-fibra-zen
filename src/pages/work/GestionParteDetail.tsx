import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, MapPin, Phone, Pencil, Loader2, Send, Download, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import type { Parte, Profile, ContactLogEntry } from '@/types/work';
import { STATUS_COLORS, STATUS_LABELS, TYPE_LABELS } from '@/types/work';

export default function GestionParteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { toast } = useToast();
  const [parte, setParte] = useState<Parte | null>(null);
  const [worker, setWorker] = useState<Profile | null>(null);
  const [logs, setLogs] = useState<(ContactLogEntry & { author?: Profile })[]>([]);
  const [newNote, setNewNote] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    const { data: p } = await supabase.from('partes').select('*').eq('id', id).single();
    if (!p) { navigate('/gestion/partes'); return; }
    const parte = p as unknown as Parte;
    setParte(parte);

    if (parte.assigned_to) {
      const { data: w } = await supabase.from('profiles').select('*').eq('id', parte.assigned_to).single();
      setWorker(w as unknown as Profile);
    }

    const { data: logData } = await supabase
      .from('contact_log')
      .select('*')
      .eq('parte_id', id)
      .order('created_at', { ascending: false });

    if (logData) {
      const authorIds = [...new Set((logData as any[]).map(l => l.created_by).filter(Boolean))];
      let authors: Profile[] = [];
      if (authorIds.length) {
        const { data: a } = await supabase.from('profiles').select('*').in('id', authorIds);
        authors = (a as unknown as Profile[]) || [];
      }
      const authorMap = Object.fromEntries(authors.map(a => [a.id, a]));
      setLogs((logData as unknown as ContactLogEntry[]).map(l => ({ ...l, author: l.created_by ? authorMap[l.created_by] : undefined })));
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [id]);

  const addNote = async () => {
    if (!newNote.trim()) return;
    await supabase.from('contact_log').insert({
      parte_id: id,
      note: newNote.trim(),
      created_by: profile?.id,
    });
    setNewNote('');
    toast({ title: 'Nota añadida' });
    fetchData();
  };

  if (loading || !parte) {
    return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-slate-400" /></div>;
  }

  const photoUrl = (path: string | null) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    const { data } = supabase.storage.from('parte-photos').getPublicUrl(path);
    return data.publicUrl;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4 mr-1" />Volver
        </Button>
        <Link to={`/gestion/partes/${id}/editar`}>
          <Button variant="outline" size="sm"><Pencil className="h-4 w-4 mr-1" />Editar</Button>
        </Link>
      </div>

      <Card className="border-slate-200">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className={parte.type === 'averia' ? 'border-red-300 text-red-700' : 'border-blue-300 text-blue-700'}>
              {TYPE_LABELS[parte.type]}
            </Badge>
            <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium border ${STATUS_COLORS[parte.status]}`}>
              {STATUS_LABELS[parte.status]}
            </span>
            {parte.priority === 'urgente' && <Badge className="bg-red-500 text-white">Urgente</Badge>}
          </div>
          <CardTitle className="mt-2">{parte.client_name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <span className="text-slate-500">Dirección:</span>
              <p className="font-medium">{parte.address}</p>
              <a href={`https://maps.google.com/?q=${encodeURIComponent(parte.address)}`} target="_blank" className="text-blue-600 text-xs inline-flex items-center gap-1 mt-1">
                <MapPin className="h-3 w-3" />Abrir en Maps
              </a>
            </div>
            {parte.client_phone && (
              <div>
                <span className="text-slate-500">Teléfono:</span>
                <p className="font-medium">
                  <a href={`tel:${parte.client_phone}`} className="inline-flex items-center gap-1 text-blue-600">
                    <Phone className="h-3 w-3" />{parte.client_phone}
                  </a>
                </p>
              </div>
            )}
            {parte.distribuidor_ref && (
              <div><span className="text-slate-500">Ref. distribuidor:</span><p className="font-medium">{parte.distribuidor_ref}</p></div>
            )}
            {worker && (
              <div>
                <span className="text-slate-500">Trabajador:</span>
                <p className="inline-flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: worker.color || '#64748b' }} />
                  <span className="font-medium">{worker.full_name}</span>
                </p>
              </div>
            )}
            <div><span className="text-slate-500">Fecha:</span><p className="font-medium">{parte.scheduled_date} {parte.scheduled_time?.slice(0, 5)}</p></div>
          </div>
          {parte.notes && (
            <div className="pt-2 border-t">
              <span className="text-slate-500">Notas:</span>
              <p className="mt-1 text-slate-700">{parte.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Closing photo */}
      {parte.status === 'completado' && parte.closing_photo && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-4">
            <p className="text-sm font-medium text-green-800 mb-2">📸 Foto de cierre</p>
            <img src={photoUrl(parte.closing_photo)!} alt="Cierre" className="rounded-lg max-h-64 object-cover cursor-pointer" onClick={() => window.open(photoUrl(parte.closing_photo)!, '_blank')} />
            <a href={photoUrl(parte.closing_photo)!} download className="inline-flex items-center gap-1 text-xs text-green-700 mt-2">
              <Download className="h-3 w-3" />Descargar
            </a>
          </CardContent>
        </Card>
      )}

      {/* Incident */}
      {parte.status === 'incidencia' && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <p className="text-sm font-medium text-red-800 mb-2 flex items-center gap-1"><AlertTriangle className="h-4 w-4" />Incidencia</p>
            {parte.incident_description && <p className="text-sm text-red-700 mb-2">{parte.incident_description}</p>}
            {parte.incident_photo && (
              <img src={photoUrl(parte.incident_photo)!} alt="Incidencia" className="rounded-lg max-h-64 object-cover cursor-pointer" onClick={() => window.open(photoUrl(parte.incident_photo)!, '_blank')} />
            )}
          </CardContent>
        </Card>
      )}

      {/* Contact log */}
      <Card className="border-slate-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Registro de contacto</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Input placeholder="Añadir nota..." value={newNote} onChange={e => setNewNote(e.target.value)} onKeyDown={e => e.key === 'Enter' && addNote()} />
            <Button size="sm" onClick={addNote} className="bg-slate-900 hover:bg-slate-800"><Send className="h-4 w-4" /></Button>
          </div>
          <div className="space-y-2 max-h-64 overflow-auto">
            {logs.map(log => (
              <div key={log.id} className="flex gap-2 text-sm p-2 bg-slate-50 rounded">
                <div className="flex-1">
                  <p className="text-slate-700">{log.note}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {log.author?.full_name || 'Sistema'} · {new Date(log.created_at).toLocaleString('es-ES')}
                  </p>
                </div>
              </div>
            ))}
            {logs.length === 0 && <p className="text-sm text-slate-400 text-center py-4">Sin notas</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

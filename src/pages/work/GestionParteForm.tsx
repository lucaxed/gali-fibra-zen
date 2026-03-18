import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2 } from 'lucide-react';
import type { Profile, ParteType, PartePriority } from '@/types/work';

export default function GestionParteForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [workers, setWorkers] = useState<Profile[]>([]);

  const [form, setForm] = useState({
    type: 'instalacion' as ParteType,
    client_name: '',
    client_phone: '',
    address: '',
    distribuidor_ref: '',
    priority: 'normal' as PartePriority,
    assigned_to: '',
    scheduled_date: new Date().toISOString().split('T')[0],
    scheduled_time: '',
    notes: '',
  });

  useEffect(() => {
    supabase.from('profiles').select('*').eq('role', 'trabajador' as any).eq('is_active', true)
      .then(({ data }) => setWorkers((data as unknown as Profile[]) || []));

    if (isEdit) {
      supabase.from('partes').select('*').eq('id', id).single()
        .then(({ data }) => {
          if (data) {
            const d = data as any;
            setForm({
              type: d.type,
              client_name: d.client_name,
              client_phone: d.client_phone || '',
              address: d.address,
              distribuidor_ref: d.distribuidor_ref || '',
              priority: d.priority,
              assigned_to: d.assigned_to || '',
              scheduled_date: d.scheduled_date,
              scheduled_time: d.scheduled_time?.slice(0, 5) || '',
              notes: d.notes || '',
            });
          }
          setLoading(false);
        });
    }
  }, [id, isEdit]);

  const update = (key: string, val: string) => setForm(prev => ({ ...prev, [key]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload: any = {
      type: form.type,
      client_name: form.client_name,
      client_phone: form.client_phone || null,
      address: form.address,
      distribuidor_ref: form.distribuidor_ref || null,
      priority: form.priority,
      assigned_to: form.assigned_to || null,
      scheduled_date: form.scheduled_date,
      scheduled_time: form.scheduled_time || null,
      notes: form.notes || null,
    };

    let error;
    if (isEdit) {
      ({ error } = await supabase.from('partes').update(payload).eq('id', id));
    } else {
      if (payload.assigned_to) payload.status = 'programado';
      ({ error } = await supabase.from('partes').insert(payload));
    }

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: isEdit ? 'Parte actualizado' : 'Parte creado' });
      navigate('/gestion/partes');
    }
    setSaving(false);
  };

  if (loading) {
    return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-slate-400" /></div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
        <ArrowLeft className="h-4 w-4 mr-1" />Volver
      </Button>

      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle>{isEdit ? 'Editar parte' : 'Nuevo parte'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-slate-700">Tipo</label>
                <select className="w-full border rounded-md px-3 py-2 text-sm mt-1 bg-white" value={form.type} onChange={e => update('type', e.target.value)}>
                  <option value="instalacion">Instalación</option>
                  <option value="averia">Avería</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">Prioridad</label>
                <select className="w-full border rounded-md px-3 py-2 text-sm mt-1 bg-white" value={form.priority} onChange={e => update('priority', e.target.value)}>
                  <option value="normal">Normal</option>
                  <option value="urgente">Urgente</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">Nombre del cliente *</label>
              <Input value={form.client_name} onChange={e => update('client_name', e.target.value)} required className="mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Teléfono del cliente</label>
              <Input value={form.client_phone} onChange={e => update('client_phone', e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Dirección completa *</label>
              <Input value={form.address} onChange={e => update('address', e.target.value)} required className="mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Referencia distribuidor</label>
              <Input value={form.distribuidor_ref} onChange={e => update('distribuidor_ref', e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Asignar trabajador</label>
              <select className="w-full border rounded-md px-3 py-2 text-sm mt-1 bg-white" value={form.assigned_to} onChange={e => update('assigned_to', e.target.value)}>
                <option value="">Sin asignar</option>
                {workers.map(w => <option key={w.id} value={w.id}>{w.full_name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-slate-700">Fecha *</label>
                <Input type="date" value={form.scheduled_date} onChange={e => update('scheduled_date', e.target.value)} required className="mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">Hora</label>
                <Input type="time" value={form.scheduled_time} onChange={e => update('scheduled_time', e.target.value)} className="mt-1" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Notas internas</label>
              <textarea
                className="w-full border rounded-md px-3 py-2 text-sm mt-1 min-h-[80px] bg-white"
                value={form.notes}
                onChange={e => update('notes', e.target.value)}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={saving} className="bg-slate-900 hover:bg-slate-800">
                {saving ? 'Guardando...' : (isEdit ? 'Guardar cambios' : 'Crear parte')}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancelar</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

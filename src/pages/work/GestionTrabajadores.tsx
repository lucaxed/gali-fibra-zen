import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { UserPlus, Loader2 } from 'lucide-react';
import type { Profile } from '@/types/work';

export default function GestionTrabajadores() {
  const [workers, setWorkers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const [form, setForm] = useState({ full_name: '', email: '', password: '', phone: '' });

  const fetchWorkers = async () => {
    const { data } = await supabase.from('profiles').select('*').eq('role', 'trabajador' as any).order('full_name');
    setWorkers((data as unknown as Profile[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchWorkers(); }, []);

  const toggleActive = async (worker: Profile) => {
    await supabase.from('profiles').update({ is_active: !worker.is_active } as any).eq('id', worker.id);
    toast({ title: worker.is_active ? 'Trabajador desactivado' : 'Trabajador activado' });
    fetchWorkers();
  };

  const createWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    // We need to use edge function to create auth user
    const { data, error } = await supabase.functions.invoke('seed-workers', {
      body: {
        workers: [{
          email: form.email,
          password: form.password,
          full_name: form.full_name,
          phone: form.phone,
          color: '#64748b',
          role: 'trabajador',
        }],
      },
    });

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Trabajador creado' });
      setForm({ full_name: '', email: '', password: '', phone: '' });
      setShowForm(false);
      fetchWorkers();
    }
    setSaving(false);
  };

  if (loading) {
    return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-slate-400" /></div>;
  }

  return (
    <div className="space-y-4 max-w-2xl">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Trabajadores</h2>
        <Button onClick={() => setShowForm(!showForm)} className="bg-slate-900 hover:bg-slate-800">
          <UserPlus className="h-4 w-4 mr-1" />Nuevo
        </Button>
      </div>

      {showForm && (
        <Card className="border-slate-200">
          <CardHeader><CardTitle className="text-base">Nuevo trabajador</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={createWorker} className="space-y-3">
              <Input placeholder="Nombre completo" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} required />
              <Input type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
              <Input type="password" placeholder="Contraseña" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
              <Input placeholder="Teléfono" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              <div className="flex gap-2">
                <Button type="submit" disabled={saving} className="bg-slate-900 hover:bg-slate-800">
                  {saving ? 'Creando...' : 'Crear'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-2">
        {workers.map(w => (
          <Card key={w.id} className="border-slate-200">
            <CardContent className="p-4 flex items-center gap-4">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: w.color || '#64748b' }}
              >
                {w.full_name.charAt(0)}
              </div>
              <div className="flex-1">
                <p className="font-medium text-slate-900">{w.full_name}</p>
                <p className="text-sm text-slate-500">{w.phone || 'Sin teléfono'}</p>
              </div>
              <Badge variant={w.is_active ? 'default' : 'secondary'} className={w.is_active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}>
                {w.is_active ? 'Activo' : 'Inactivo'}
              </Badge>
              <Button variant="outline" size="sm" onClick={() => toggleActive(w)}>
                {w.is_active ? 'Desactivar' : 'Activar'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

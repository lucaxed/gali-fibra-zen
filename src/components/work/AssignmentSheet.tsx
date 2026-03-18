import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Parte, Profile } from '@/types/work';

interface Props {
  parte: Parte;
  workers: Profile[];
  onClose: () => void;
}

export default function AssignmentSheet({ parte, workers, onClose }: Props) {
  const [selectedWorker, setSelectedWorker] = useState(parte.assigned_to || '');
  const [date, setDate] = useState(parte.scheduled_date);
  const [time, setTime] = useState(parte.scheduled_time?.slice(0, 5) || '');
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const confirm = async () => {
    setSaving(true);
    const update: any = {
      assigned_to: selectedWorker || null,
      scheduled_date: date,
      scheduled_time: time || null,
    };
    if (selectedWorker && parte.status === 'pendiente') {
      update.status = 'programado';
    }
    const { error } = await supabase.from('partes').update(update).eq('id', parte.id);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Asignación actualizada' });
    }
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-md p-6 space-y-5 shadow-xl z-10">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Asignar trabajador</h3>
          <button onClick={onClose}><X className="h-5 w-5 text-slate-400" /></button>
        </div>

        <p className="text-sm text-slate-500">{parte.client_name} — {parte.address}</p>

        <div className="grid grid-cols-3 gap-3">
          {workers.map(w => (
            <button
              key={w.id}
              onClick={() => setSelectedWorker(w.id)}
              className={`p-4 rounded-xl border-2 transition-all text-center ${
                selectedWorker === w.id
                  ? 'border-slate-900 bg-slate-50 shadow-md'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div
                className="w-10 h-10 rounded-full mx-auto mb-2 flex items-center justify-center text-white font-bold text-sm"
                style={{ backgroundColor: w.color || '#64748b' }}
              >
                {w.full_name.charAt(0)}
              </div>
              <span className="text-sm font-medium text-slate-700">{w.full_name}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-slate-500">Fecha</label>
            <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="mt-1" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500">Hora</label>
            <Input type="time" value={time} onChange={e => setTime(e.target.value)} className="mt-1" />
          </div>
        </div>

        <Button onClick={confirm} disabled={saving || !selectedWorker} className="w-full bg-slate-900 hover:bg-slate-800">
          {saving ? 'Guardando...' : 'Confirmar'}
        </Button>
      </div>
    </div>
  );
}

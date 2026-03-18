import { useState, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { X, Camera, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import type { Parte } from '@/types/work';

interface Props {
  parte: Parte;
  onClose: () => void;
}

export default function EjecutadoModal({ parte, onClose }: Props) {
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { profile } = useAuth();

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhoto(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const submit = async () => {
    if (!photo) {
      toast({ title: 'Foto requerida', description: 'Debes subir una foto del router instalado', variant: 'destructive' });
      return;
    }
    setSaving(true);
    const path = `${parte.id}/closing.jpg`;
    const { error: uploadError } = await supabase.storage.from('parte-photos').upload(path, photo, { upsert: true });
    if (uploadError) {
      toast({ title: 'Error subiendo foto', description: uploadError.message, variant: 'destructive' });
      setSaving(false);
      return;
    }

    const { data: urlData } = supabase.storage.from('parte-photos').getPublicUrl(path);

    await supabase.from('partes').update({
      status: 'completado' as any,
      closing_photo: urlData.publicUrl,
    }).eq('id', parte.id);

    if (note.trim()) {
      await supabase.from('contact_log').insert({
        parte_id: parte.id,
        note: `✅ Trabajo ejecutado. ${note.trim()}`,
        created_by: profile?.id,
      });
    } else {
      await supabase.from('contact_log').insert({
        parte_id: parte.id,
        note: '✅ Trabajo ejecutado.',
        created_by: profile?.id,
      });
    }

    toast({ title: 'Parte completado' });
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-t-2xl w-full max-w-md p-6 space-y-4 shadow-xl z-10 max-h-[90vh] overflow-auto">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Trabajo Ejecutado</h3>
          <button onClick={onClose}><X className="h-5 w-5 text-slate-400" /></button>
        </div>

        <div>
          <label className="text-sm font-medium text-slate-700 block mb-2">Foto del router instalado *</label>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFile}
            className="hidden"
          />
          {preview ? (
            <div className="relative">
              <img src={preview} alt="Preview" className="w-full h-48 object-cover rounded-lg" />
              <button onClick={() => { setPhoto(null); setPreview(null); }} className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1">
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => fileRef.current?.click()}
              className="w-full h-32 border-2 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center text-slate-400 hover:border-slate-400 transition-colors"
            >
              <Camera className="h-8 w-8 mb-1" />
              <span className="text-sm">Tomar foto</span>
            </button>
          )}
        </div>

        <div>
          <label className="text-sm font-medium text-slate-700 block mb-1">Nota (opcional)</label>
          <textarea
            className="w-full border rounded-lg px-3 py-2 text-sm min-h-[60px]"
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="Observaciones..."
          />
        </div>

        <Button onClick={submit} disabled={saving} className="w-full bg-green-600 hover:bg-green-700 text-white">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Confirmar'}
        </Button>
      </div>
    </div>
  );
}

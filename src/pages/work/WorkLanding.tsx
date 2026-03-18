import { Link } from 'react-router-dom';
import { Wrench, Shield, HardHat } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function WorkLanding() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6 text-center">
        <div className="mx-auto w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center">
          <Wrench className="h-8 w-8 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">GaliFibra Work</h1>
          <p className="text-sm text-slate-500 mt-1">Plataforma de gestión de partes</p>
        </div>

        <div className="space-y-3">
          <Link to="/work/login" className="block">
            <Card className="border-slate-200 hover:border-slate-400 transition-colors cursor-pointer">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                  <Shield className="h-5 w-5 text-slate-600" />
                </div>
                <div className="text-left flex-1">
                  <p className="font-medium text-slate-900">Gestión</p>
                  <p className="text-xs text-slate-500">Panel de administración</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to="/work/login" className="block">
            <Card className="border-slate-200 hover:border-slate-400 transition-colors cursor-pointer">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                  <HardHat className="h-5 w-5 text-slate-600" />
                </div>
                <div className="text-left flex-1">
                  <p className="font-medium text-slate-900">Trabajador</p>
                  <p className="text-xs text-slate-500">Partes del día</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        <p className="text-xs text-slate-400">Ambos roles acceden desde el mismo login.<br />El sistema redirige automáticamente según tu rol.</p>
      </div>
    </div>
  );
}

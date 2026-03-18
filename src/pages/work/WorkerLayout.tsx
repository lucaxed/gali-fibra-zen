import { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2, Wrench, LogOut } from 'lucide-react';

export default function WorkerLayout() {
  const { user, profile, loading, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && (!user || !profile)) {
      navigate('/work/login', { replace: true });
    } else if (!loading && profile && profile.role !== 'trabajador') {
      navigate('/gestion', { replace: true });
    }
  }, [loading, user, profile, navigate]);

  if (loading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="h-14 bg-white border-b border-slate-200 flex items-center px-4 justify-between shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
            <Wrench className="h-4 w-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">GaliFibra Work</p>
            <p className="text-[11px] text-slate-500">{profile.full_name}</p>
          </div>
        </div>
        <button onClick={signOut} className="p-2 rounded-lg hover:bg-slate-100">
          <LogOut className="h-5 w-5 text-slate-500" />
        </button>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}

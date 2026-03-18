// @ts-ignore - QueryClient exists in @tanstack/react-query
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import Admin from "./pages/Admin.tsx";
import ExitIntentPopup from "./components/ExitIntentPopup";
import SpeedTestWidget from "./components/SpeedTestWidget";
import WorkLanding from "./pages/work/WorkLanding";
import WorkLogin from "./pages/work/Login";
import GestionLayout from "./pages/work/GestionLayout";
import GestionDashboard from "./pages/work/GestionDashboard";
import GestionPartes from "./pages/work/GestionPartes";
import GestionParteForm from "./pages/work/GestionParteForm";
import GestionParteDetail from "./pages/work/GestionParteDetail";
import GestionPlanificador from "./pages/work/GestionPlanificador";
import GestionTrabajadores from "./pages/work/GestionTrabajadores";
import WorkerLayout from "./pages/work/WorkerLayout";
import WorkerHome from "./pages/work/WorkerHome";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/work" element={<WorkLanding />} />
            <Route path="/work/login" element={<WorkLogin />} />
            <Route path="/gestion" element={<GestionLayout />}>
              <Route index element={<GestionDashboard />} />
              <Route path="partes" element={<GestionPartes />} />
              <Route path="partes/nuevo" element={<GestionParteForm />} />
              <Route path="partes/:id" element={<GestionParteDetail />} />
              <Route path="partes/:id/editar" element={<GestionParteForm />} />
              <Route path="planificador" element={<GestionPlanificador />} />
              <Route path="trabajadores" element={<GestionTrabajadores />} />
            </Route>
            <Route path="/worker" element={<WorkerLayout />}>
              <Route index element={<WorkerHome />} />
            </Route>
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
      <ExitIntentPopup />
      <SpeedTestWidget />
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

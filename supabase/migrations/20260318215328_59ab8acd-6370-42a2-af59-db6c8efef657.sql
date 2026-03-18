
-- Enums
CREATE TYPE public.user_role AS ENUM ('gestion', 'trabajador');
CREATE TYPE public.parte_type AS ENUM ('instalacion', 'averia');
CREATE TYPE public.parte_status AS ENUM ('pendiente', 'contactado', 'programado', 'en_curso', 'completado', 'incidencia');
CREATE TYPE public.parte_priority AS ENUM ('normal', 'urgente');

-- Profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'trabajador',
  phone TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  color TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check role without RLS recursion
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS user_role
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT role FROM public.profiles WHERE id = _user_id $$;

-- Profiles RLS
CREATE POLICY "users_read_own_or_gestion_reads_all" ON public.profiles
  FOR SELECT TO authenticated USING (id = auth.uid() OR public.get_user_role(auth.uid()) = 'gestion');
CREATE POLICY "users_insert_own_profile" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (id = auth.uid());
CREATE POLICY "gestion_update_profiles" ON public.profiles
  FOR UPDATE TO authenticated
  USING (public.get_user_role(auth.uid()) = 'gestion')
  WITH CHECK (public.get_user_role(auth.uid()) = 'gestion');
CREATE POLICY "gestion_delete_profiles" ON public.profiles
  FOR DELETE TO authenticated
  USING (public.get_user_role(auth.uid()) = 'gestion');

-- Partes table
CREATE TABLE public.partes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type parte_type NOT NULL,
  client_name TEXT NOT NULL,
  client_phone TEXT,
  address TEXT NOT NULL,
  assigned_to UUID REFERENCES public.profiles(id),
  visit_order INTEGER,
  scheduled_date DATE NOT NULL,
  scheduled_time TIME,
  status parte_status NOT NULL DEFAULT 'pendiente',
  priority parte_priority NOT NULL DEFAULT 'normal',
  distribuidor_ref TEXT,
  notes TEXT,
  closing_photo TEXT,
  incident_photo TEXT,
  incident_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.partes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "gestion_all_partes" ON public.partes
  FOR ALL TO authenticated
  USING (public.get_user_role(auth.uid()) = 'gestion')
  WITH CHECK (public.get_user_role(auth.uid()) = 'gestion');
CREATE POLICY "worker_select_own_partes" ON public.partes
  FOR SELECT TO authenticated
  USING (assigned_to = auth.uid() AND public.get_user_role(auth.uid()) = 'trabajador');
CREATE POLICY "worker_update_own_partes" ON public.partes
  FOR UPDATE TO authenticated
  USING (assigned_to = auth.uid() AND public.get_user_role(auth.uid()) = 'trabajador')
  WITH CHECK (assigned_to = auth.uid());

-- Contact log table
CREATE TABLE public.contact_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parte_id UUID NOT NULL REFERENCES public.partes(id) ON DELETE CASCADE,
  note TEXT NOT NULL,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.contact_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "gestion_all_contact_log" ON public.contact_log
  FOR ALL TO authenticated
  USING (public.get_user_role(auth.uid()) = 'gestion')
  WITH CHECK (public.get_user_role(auth.uid()) = 'gestion');
CREATE POLICY "worker_select_own_contact_log" ON public.contact_log
  FOR SELECT TO authenticated
  USING (parte_id IN (SELECT id FROM public.partes WHERE assigned_to = auth.uid()));
CREATE POLICY "worker_insert_own_contact_log" ON public.contact_log
  FOR INSERT TO authenticated
  WITH CHECK (parte_id IN (SELECT id FROM public.partes WHERE assigned_to = auth.uid()) AND created_by = auth.uid());

-- Updated_at trigger for partes
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql;
CREATE TRIGGER partes_updated_at BEFORE UPDATE ON public.partes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- Storage bucket for parte photos
INSERT INTO storage.buckets (id, name, public) VALUES ('parte-photos', 'parte-photos', true);

CREATE POLICY "auth_upload_parte_photos" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'parte-photos');
CREATE POLICY "auth_read_parte_photos" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'parte-photos');
CREATE POLICY "public_read_parte_photos" ON storage.objects
  FOR SELECT TO anon USING (bucket_id = 'parte-photos');

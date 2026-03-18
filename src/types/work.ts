export type UserRole = 'gestion' | 'trabajador';
export type ParteType = 'instalacion' | 'averia';
export type ParteStatus = 'pendiente' | 'contactado' | 'programado' | 'en_curso' | 'completado' | 'incidencia';
export type PartePriority = 'normal' | 'urgente';

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  phone: string | null;
  is_active: boolean;
  color: string | null;
  created_at: string;
}

export interface Parte {
  id: string;
  type: ParteType;
  client_name: string;
  client_phone: string | null;
  address: string;
  assigned_to: string | null;
  visit_order: number | null;
  scheduled_date: string;
  scheduled_time: string | null;
  status: ParteStatus;
  priority: PartePriority;
  distribuidor_ref: string | null;
  notes: string | null;
  closing_photo: string | null;
  incident_photo: string | null;
  incident_description: string | null;
  created_at: string;
  updated_at: string;
  worker?: Profile;
}

export interface ContactLogEntry {
  id: string;
  parte_id: string;
  note: string;
  created_by: string | null;
  created_at: string;
  author?: Profile;
}

export const STATUS_COLORS: Record<ParteStatus, string> = {
  pendiente: 'bg-gray-100 text-gray-700 border-gray-300',
  contactado: 'bg-blue-100 text-blue-700 border-blue-300',
  programado: 'bg-amber-100 text-amber-700 border-amber-300',
  en_curso: 'bg-orange-100 text-orange-700 border-orange-300',
  completado: 'bg-green-100 text-green-700 border-green-300',
  incidencia: 'bg-red-100 text-red-700 border-red-300',
};

export const STATUS_LABELS: Record<ParteStatus, string> = {
  pendiente: 'Pendiente',
  contactado: 'Contactado',
  programado: 'Programado',
  en_curso: 'En curso',
  completado: 'Completado',
  incidencia: 'Incidencia',
};

export const TYPE_LABELS: Record<ParteType, string> = {
  instalacion: 'Instalación',
  averia: 'Avería',
};

export const PRIORITY_LABELS: Record<PartePriority, string> = {
  normal: 'Normal',
  urgente: 'Urgente',
};

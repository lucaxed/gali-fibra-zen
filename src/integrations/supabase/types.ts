export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      contact_log: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          note: string
          parte_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          note: string
          parte_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string
          parte_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_log_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_log_parte_id_fkey"
            columns: ["parte_id"]
            isOneToOne: false
            referencedRelation: "partes"
            referencedColumns: ["id"]
          },
        ]
      }
      contracts: {
        Row: {
          apelidos: string
          banco_url: string | null
          concello: string
          cp: string
          created_at: string
          data_nacemento: string
          dni_anverso_url: string | null
          dni_nie: string
          dni_reverso_url: string | null
          email: string
          enderezo: string
          iban: string
          id: string
          nome: string
          plan_seleccionado: string
          precio_total: number
          status: string
          telefono: string
          titular_conta: string
        }
        Insert: {
          apelidos: string
          banco_url?: string | null
          concello: string
          cp: string
          created_at?: string
          data_nacemento: string
          dni_anverso_url?: string | null
          dni_nie: string
          dni_reverso_url?: string | null
          email: string
          enderezo: string
          iban: string
          id?: string
          nome: string
          plan_seleccionado: string
          precio_total: number
          status?: string
          telefono: string
          titular_conta: string
        }
        Update: {
          apelidos?: string
          banco_url?: string | null
          concello?: string
          cp?: string
          created_at?: string
          data_nacemento?: string
          dni_anverso_url?: string | null
          dni_nie?: string
          dni_reverso_url?: string | null
          email?: string
          enderezo?: string
          iban?: string
          id?: string
          nome?: string
          plan_seleccionado?: string
          precio_total?: number
          status?: string
          telefono?: string
          titular_conta?: string
        }
        Relationships: []
      }
      partes: {
        Row: {
          address: string
          assigned_to: string | null
          client_name: string
          client_phone: string | null
          closing_photo: string | null
          created_at: string
          distribuidor_ref: string | null
          id: string
          incident_description: string | null
          incident_photo: string | null
          notes: string | null
          priority: Database["public"]["Enums"]["parte_priority"]
          scheduled_date: string
          scheduled_time: string | null
          status: Database["public"]["Enums"]["parte_status"]
          type: Database["public"]["Enums"]["parte_type"]
          updated_at: string
          visit_order: number | null
        }
        Insert: {
          address: string
          assigned_to?: string | null
          client_name: string
          client_phone?: string | null
          closing_photo?: string | null
          created_at?: string
          distribuidor_ref?: string | null
          id?: string
          incident_description?: string | null
          incident_photo?: string | null
          notes?: string | null
          priority?: Database["public"]["Enums"]["parte_priority"]
          scheduled_date: string
          scheduled_time?: string | null
          status?: Database["public"]["Enums"]["parte_status"]
          type: Database["public"]["Enums"]["parte_type"]
          updated_at?: string
          visit_order?: number | null
        }
        Update: {
          address?: string
          assigned_to?: string | null
          client_name?: string
          client_phone?: string | null
          closing_photo?: string | null
          created_at?: string
          distribuidor_ref?: string | null
          id?: string
          incident_description?: string | null
          incident_photo?: string | null
          notes?: string | null
          priority?: Database["public"]["Enums"]["parte_priority"]
          scheduled_date?: string
          scheduled_time?: string | null
          status?: Database["public"]["Enums"]["parte_status"]
          type?: Database["public"]["Enums"]["parte_type"]
          updated_at?: string
          visit_order?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "partes_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          color: string | null
          created_at: string
          full_name: string
          id: string
          is_active: boolean
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
        }
        Insert: {
          color?: string | null
          created_at?: string
          full_name: string
          id: string
          is_active?: boolean
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
        }
        Update: {
          color?: string | null
          created_at?: string
          full_name?: string
          id?: string
          is_active?: boolean
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["user_role"]
      }
    }
    Enums: {
      parte_priority: "normal" | "urgente"
      parte_status:
        | "pendiente"
        | "contactado"
        | "programado"
        | "en_curso"
        | "completado"
        | "incidencia"
      parte_type: "instalacion" | "averia"
      user_role: "gestion" | "trabajador"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      parte_priority: ["normal", "urgente"],
      parte_status: [
        "pendiente",
        "contactado",
        "programado",
        "en_curso",
        "completado",
        "incidencia",
      ],
      parte_type: ["instalacion", "averia"],
      user_role: ["gestion", "trabajador"],
    },
  },
} as const

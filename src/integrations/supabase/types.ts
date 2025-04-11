export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action_timestamp: string | null
          action_type: string
          details: string | null
          ip_address: string | null
          log_id: number
          record_id: number | null
          table_name: string
          user_agent: string | null
          user_id: number | null
        }
        Insert: {
          action_timestamp?: string | null
          action_type: string
          details?: string | null
          ip_address?: string | null
          log_id?: never
          record_id?: number | null
          table_name: string
          user_agent?: string | null
          user_id?: number | null
        }
        Update: {
          action_timestamp?: string | null
          action_type?: string
          details?: string | null
          ip_address?: string | null
          log_id?: never
          record_id?: number | null
          table_name?: string
          user_agent?: string | null
          user_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
      case_notes: {
        Row: {
          case_id: number
          created_at: string | null
          is_confidential: boolean | null
          note_id: number
          note_text: string
          updated_at: string | null
          user_id: number
        }
        Insert: {
          case_id: number
          created_at?: string | null
          is_confidential?: boolean | null
          note_id?: never
          note_text: string
          updated_at?: string | null
          user_id: number
        }
        Update: {
          case_id?: number
          created_at?: string | null
          is_confidential?: boolean | null
          note_id?: never
          note_text?: string
          updated_at?: string | null
          user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "case_notes_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["case_id"]
          },
          {
            foreignKeyName: "case_notes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
      cases: {
        Row: {
          case_id: number
          case_number: string
          case_title: string
          created_at: string | null
          created_by: number
          department_id: number
          description: string | null
          end_date: string | null
          lead_investigator_id: number | null
          priority: string
          start_date: string
          status: string
          updated_at: string | null
        }
        Insert: {
          case_id?: never
          case_number: string
          case_title: string
          created_at?: string | null
          created_by: number
          department_id: number
          description?: string | null
          end_date?: string | null
          lead_investigator_id?: number | null
          priority?: string
          start_date: string
          status?: string
          updated_at?: string | null
        }
        Update: {
          case_id?: never
          case_number?: string
          case_title?: string
          created_at?: string | null
          created_by?: number
          department_id?: number
          description?: string | null
          end_date?: string | null
          lead_investigator_id?: number | null
          priority?: string
          start_date?: string
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cases_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "cases_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["department_id"]
          },
          {
            foreignKeyName: "cases_lead_investigator_id_fkey"
            columns: ["lead_investigator_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
      crime_criminals: {
        Row: {
          created_at: string | null
          crime_criminal_id: number
          criminal_id: number
          incident_id: number
          notes: string | null
          role: string
        }
        Insert: {
          created_at?: string | null
          crime_criminal_id?: never
          criminal_id: number
          incident_id: number
          notes?: string | null
          role: string
        }
        Update: {
          created_at?: string | null
          crime_criminal_id?: never
          criminal_id?: number
          incident_id?: number
          notes?: string | null
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "crime_criminals_criminal_id_fkey"
            columns: ["criminal_id"]
            isOneToOne: false
            referencedRelation: "criminals"
            referencedColumns: ["criminal_id"]
          },
          {
            foreignKeyName: "crime_criminals_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "crime_incidents"
            referencedColumns: ["incident_id"]
          },
        ]
      }
      crime_incidents: {
        Row: {
          case_id: number
          crime_type_id: number
          description: string
          incident_date: string
          incident_id: number
          location_id: number
          reported_at: string | null
          reported_by: string | null
          reporting_officer_id: number | null
          status: string
          updated_at: string | null
        }
        Insert: {
          case_id: number
          crime_type_id: number
          description: string
          incident_date: string
          incident_id?: never
          location_id: number
          reported_at?: string | null
          reported_by?: string | null
          reporting_officer_id?: number | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          case_id?: number
          crime_type_id?: number
          description?: string
          incident_date?: string
          incident_id?: never
          location_id?: number
          reported_at?: string | null
          reported_by?: string | null
          reporting_officer_id?: number | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crime_incidents_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["case_id"]
          },
          {
            foreignKeyName: "crime_incidents_crime_type_id_fkey"
            columns: ["crime_type_id"]
            isOneToOne: false
            referencedRelation: "crime_types"
            referencedColumns: ["crime_type_id"]
          },
          {
            foreignKeyName: "crime_incidents_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "crime_incidents_reporting_officer_id_fkey"
            columns: ["reporting_officer_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
      crime_types: {
        Row: {
          crime_name: string
          crime_type_id: number
          description: string | null
          is_active: boolean | null
          severity_level: string
          statute_reference: string | null
        }
        Insert: {
          crime_name: string
          crime_type_id?: never
          description?: string | null
          is_active?: boolean | null
          severity_level: string
          statute_reference?: string | null
        }
        Update: {
          crime_name?: string
          crime_type_id?: never
          description?: string | null
          is_active?: boolean | null
          severity_level?: string
          statute_reference?: string | null
        }
        Relationships: []
      }
      criminals: {
        Row: {
          alias: string | null
          created_at: string | null
          criminal_id: number
          date_of_birth: string | null
          first_name: string
          gender: string
          height: number | null
          identifying_marks: string | null
          is_active: boolean | null
          last_known_address_id: number | null
          last_name: string
          nationality: string | null
          updated_at: string | null
          weight: number | null
        }
        Insert: {
          alias?: string | null
          created_at?: string | null
          criminal_id?: never
          date_of_birth?: string | null
          first_name: string
          gender: string
          height?: number | null
          identifying_marks?: string | null
          is_active?: boolean | null
          last_known_address_id?: number | null
          last_name: string
          nationality?: string | null
          updated_at?: string | null
          weight?: number | null
        }
        Update: {
          alias?: string | null
          created_at?: string | null
          criminal_id?: never
          date_of_birth?: string | null
          first_name?: string
          gender?: string
          height?: number | null
          identifying_marks?: string | null
          is_active?: boolean | null
          last_known_address_id?: number | null
          last_name?: string
          nationality?: string | null
          updated_at?: string | null
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "criminals_last_known_address_id_fkey"
            columns: ["last_known_address_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["location_id"]
          },
        ]
      }
      departments: {
        Row: {
          created_at: string | null
          department_id: number
          department_name: string
          head_officer_id: number | null
          location: string
          phone: string | null
        }
        Insert: {
          created_at?: string | null
          department_id?: never
          department_name: string
          head_officer_id?: number | null
          location: string
          phone?: string | null
        }
        Update: {
          created_at?: string | null
          department_id?: never
          department_name?: string
          head_officer_id?: number | null
          location?: string
          phone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "departments_head_officer_id_fkey"
            columns: ["head_officer_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
      evidence: {
        Row: {
          chain_of_custody_status: string
          collected_by: number | null
          collection_date: string
          created_at: string | null
          description: string
          evidence_id: number
          evidence_number: string
          evidence_type: string
          incident_id: number
          is_critical: boolean | null
          location_found: string
          notes: string | null
          storage_location: string | null
          updated_at: string | null
        }
        Insert: {
          chain_of_custody_status?: string
          collected_by?: number | null
          collection_date: string
          created_at?: string | null
          description: string
          evidence_id?: never
          evidence_number: string
          evidence_type: string
          incident_id: number
          is_critical?: boolean | null
          location_found: string
          notes?: string | null
          storage_location?: string | null
          updated_at?: string | null
        }
        Update: {
          chain_of_custody_status?: string
          collected_by?: number | null
          collection_date?: string
          created_at?: string | null
          description?: string
          evidence_id?: never
          evidence_number?: string
          evidence_type?: string
          incident_id?: number
          is_critical?: boolean | null
          location_found?: string
          notes?: string | null
          storage_location?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "evidence_collected_by_fkey"
            columns: ["collected_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "evidence_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "crime_incidents"
            referencedColumns: ["incident_id"]
          },
        ]
      }
      evidence_chain_of_custody: {
        Row: {
          created_at: string | null
          custody_id: number
          evidence_id: number
          notes: string | null
          reason: string
          status: string
          transfer_date: string
          transferred_from: number | null
          transferred_to: number
        }
        Insert: {
          created_at?: string | null
          custody_id?: never
          evidence_id: number
          notes?: string | null
          reason: string
          status?: string
          transfer_date: string
          transferred_from?: number | null
          transferred_to: number
        }
        Update: {
          created_at?: string | null
          custody_id?: never
          evidence_id?: number
          notes?: string | null
          reason?: string
          status?: string
          transfer_date?: string
          transferred_from?: number | null
          transferred_to?: number
        }
        Relationships: [
          {
            foreignKeyName: "evidence_chain_of_custody_evidence_id_fkey"
            columns: ["evidence_id"]
            isOneToOne: false
            referencedRelation: "evidence"
            referencedColumns: ["evidence_id"]
          },
          {
            foreignKeyName: "evidence_chain_of_custody_transferred_from_fkey"
            columns: ["transferred_from"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "evidence_chain_of_custody_transferred_to_fkey"
            columns: ["transferred_to"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
      locations: {
        Row: {
          address: string
          city: string
          latitude: number | null
          location_id: number
          location_type: string
          longitude: number | null
          state: string
          zip_code: string | null
        }
        Insert: {
          address: string
          city: string
          latitude?: number | null
          location_id?: never
          location_type: string
          longitude?: number | null
          state: string
          zip_code?: string | null
        }
        Update: {
          address?: string
          city?: string
          latitude?: number | null
          location_id?: never
          location_type?: string
          longitude?: number | null
          state?: string
          zip_code?: string | null
        }
        Relationships: []
      }
      reports: {
        Row: {
          case_id: number | null
          content: string
          created_by: number
          generated_at: string | null
          incident_id: number | null
          is_confidential: boolean | null
          report_id: number
          report_type: string
          title: string
        }
        Insert: {
          case_id?: number | null
          content: string
          created_by: number
          generated_at?: string | null
          incident_id?: number | null
          is_confidential?: boolean | null
          report_id?: never
          report_type: string
          title: string
        }
        Update: {
          case_id?: number | null
          content?: string
          created_by?: number
          generated_at?: string | null
          incident_id?: number | null
          is_confidential?: boolean | null
          report_id?: never
          report_type?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "cases"
            referencedColumns: ["case_id"]
          },
          {
            foreignKeyName: "reports_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "reports_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "crime_incidents"
            referencedColumns: ["incident_id"]
          },
        ]
      }
      users: {
        Row: {
          badge_number: string | null
          created_at: string | null
          department: string | null
          email: string
          full_name: string
          is_active: boolean | null
          last_login: string | null
          password_hash: string
          role: string
          user_id: number
          username: string
        }
        Insert: {
          badge_number?: string | null
          created_at?: string | null
          department?: string | null
          email: string
          full_name: string
          is_active?: boolean | null
          last_login?: string | null
          password_hash: string
          role?: string
          user_id?: never
          username: string
        }
        Update: {
          badge_number?: string | null
          created_at?: string | null
          department?: string | null
          email?: string
          full_name?: string
          is_active?: boolean | null
          last_login?: string | null
          password_hash?: string
          role?: string
          user_id?: never
          username?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

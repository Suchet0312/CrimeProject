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
      audit_log: {
        Row: {
          changed_at: string | null
          changed_by: string | null
          changed_data: Json | null
          id: number
          operation: string
          table_name: string
        }
        Insert: {
          changed_at?: string | null
          changed_by?: string | null
          changed_data?: Json | null
          id?: number
          operation: string
          table_name: string
        }
        Update: {
          changed_at?: string | null
          changed_by?: string | null
          changed_data?: Json | null
          id?: number
          operation?: string
          table_name?: string
        }
        Relationships: []
      }
      crime_criminal: {
        Row: {
          caseid: number
          criminalid: number
        }
        Insert: {
          caseid: number
          criminalid: number
        }
        Update: {
          caseid?: number
          criminalid?: number
        }
        Relationships: [
          {
            foreignKeyName: "crime_criminal_caseid_fkey"
            columns: ["caseid"]
            isOneToOne: false
            referencedRelation: "crimes"
            referencedColumns: ["caseid"]
          },
          {
            foreignKeyName: "crime_criminal_criminalid_fkey"
            columns: ["criminalid"]
            isOneToOne: false
            referencedRelation: "criminals"
            referencedColumns: ["id"]
          },
        ]
      }
      crimes: {
        Row: {
          actions: string | null
          assignedto: string | null
          caseid: number
          date: string | null
          location: string | null
          status: string | null
          type: string | null
        }
        Insert: {
          actions?: string | null
          assignedto?: string | null
          caseid: number
          date?: string | null
          location?: string | null
          status?: string | null
          type?: string | null
        }
        Update: {
          actions?: string | null
          assignedto?: string | null
          caseid?: number
          date?: string | null
          location?: string | null
          status?: string | null
          type?: string | null
        }
        Relationships: []
      }
      criminals: {
        Row: {
          actions: string | null
          alias: string | null
          dob: string | null
          gender: string | null
          id: number
          name: string | null
          nationality: string | null
        }
        Insert: {
          actions?: string | null
          alias?: string | null
          dob?: string | null
          gender?: string | null
          id: number
          name?: string | null
          nationality?: string | null
        }
        Update: {
          actions?: string | null
          alias?: string | null
          dob?: string | null
          gender?: string | null
          id?: number
          name?: string | null
          nationality?: string | null
        }
        Relationships: []
      }
      firs: {
        Row: {
          actions: string | null
          crimetype: string | null
          firnumber: number
          location: string | null
          reportedby: string | null
          reporteddate: string | null
          status: string | null
        }
        Insert: {
          actions?: string | null
          crimetype?: string | null
          firnumber: number
          location?: string | null
          reportedby?: string | null
          reporteddate?: string | null
          status?: string | null
        }
        Update: {
          actions?: string | null
          crimetype?: string | null
          firnumber?: number
          location?: string | null
          reportedby?: string | null
          reporteddate?: string | null
          status?: string | null
        }
        Relationships: []
      }
      investigations: {
        Row: {
          actions: string | null
          casenumber: number
          notes: string | null
          priority: string | null
          startdate: string | null
          status: string | null
          title: string | null
        }
        Insert: {
          actions?: string | null
          casenumber: number
          notes?: string | null
          priority?: string | null
          startdate?: string | null
          status?: string | null
          title?: string | null
        }
        Update: {
          actions?: string | null
          casenumber?: number
          notes?: string | null
          priority?: string | null
          startdate?: string | null
          status?: string | null
          title?: string | null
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

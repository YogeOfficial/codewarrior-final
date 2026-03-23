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
      badges: {
        Row: {
          created_at: string
          description: string
          icon: string
          id: string
          name: string
          rarity: string
        }
        Insert: {
          created_at?: string
          description?: string
          icon?: string
          id?: string
          name: string
          rarity?: string
        }
        Update: {
          created_at?: string
          description?: string
          icon?: string
          id?: string
          name?: string
          rarity?: string
        }
        Relationships: []
      }
      certification_attempts: {
        Row: {
          answers: Json | null
          completed_at: string | null
          created_at: string
          exam_id: string
          id: string
          passed: boolean
          score: number
          started_at: string
          total_questions: number
          user_id: string
        }
        Insert: {
          answers?: Json | null
          completed_at?: string | null
          created_at?: string
          exam_id: string
          id?: string
          passed?: boolean
          score?: number
          started_at?: string
          total_questions?: number
          user_id: string
        }
        Update: {
          answers?: Json | null
          completed_at?: string | null
          created_at?: string
          exam_id?: string
          id?: string
          passed?: boolean
          score?: number
          started_at?: string
          total_questions?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "certification_attempts_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "certification_exams"
            referencedColumns: ["id"]
          },
        ]
      }
      certification_exams: {
        Row: {
          created_at: string
          description: string
          difficulty: string
          exam_order: number
          id: string
          language: string
          passing_score: number
          question_count: number
          required_lessons_completed: number
          time_limit_minutes: number
          title: string
        }
        Insert: {
          created_at?: string
          description?: string
          difficulty?: string
          exam_order?: number
          id?: string
          language: string
          passing_score?: number
          question_count?: number
          required_lessons_completed?: number
          time_limit_minutes?: number
          title: string
        }
        Update: {
          created_at?: string
          description?: string
          difficulty?: string
          exam_order?: number
          id?: string
          language?: string
          passing_score?: number
          question_count?: number
          required_lessons_completed?: number
          time_limit_minutes?: number
          title?: string
        }
        Relationships: []
      }
      lesson_progress: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          id: string
          lesson_id: string
          user_id: string
          xp_earned: number
        }
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          lesson_id: string
          user_id: string
          xp_earned?: number
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          lesson_id?: string
          user_id?: string
          xp_earned?: number
        }
        Relationships: [
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          coding_challenge: string | null
          content_generated: boolean
          created_at: string
          difficulty: string
          example_program: string | null
          id: string
          language: string
          lesson_order: number
          quiz_questions: Json | null
          syntax_example: string | null
          theory: string | null
          title: string
          topic: string
          updated_at: string
        }
        Insert: {
          coding_challenge?: string | null
          content_generated?: boolean
          created_at?: string
          difficulty?: string
          example_program?: string | null
          id?: string
          language: string
          lesson_order: number
          quiz_questions?: Json | null
          syntax_example?: string | null
          theory?: string | null
          title: string
          topic: string
          updated_at?: string
        }
        Update: {
          coding_challenge?: string | null
          content_generated?: boolean
          created_at?: string
          difficulty?: string
          example_program?: string | null
          id?: string
          language?: string
          lesson_order?: number
          quiz_questions?: Json | null
          syntax_example?: string | null
          theory?: string | null
          title?: string
          topic?: string
          updated_at?: string
        }
        Relationships: []
      }
      matchmaking_queue: {
        Row: {
          created_at: string
          difficulty: string
          id: string
          matched_battle_id: string | null
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          difficulty?: string
          id?: string
          matched_battle_id?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          difficulty?: string
          id?: string
          matched_battle_id?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "matchmaking_queue_matched_battle_id_fkey"
            columns: ["matched_battle_id"]
            isOneToOne: false
            referencedRelation: "pvp_battles"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_projects: {
        Row: {
          created_at: string
          description: string
          id: string
          name: string
          tech: string
          url: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          description?: string
          id?: string
          name: string
          tech?: string
          url?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          name?: string
          tech?: string
          url?: string | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar: string
          created_at: string
          id: string
          level: number
          rank: string
          streak: number
          updated_at: string
          user_id: string
          username: string
          xp: number
        }
        Insert: {
          avatar?: string
          created_at?: string
          id?: string
          level?: number
          rank?: string
          streak?: number
          updated_at?: string
          user_id: string
          username?: string
          xp?: number
        }
        Update: {
          avatar?: string
          created_at?: string
          id?: string
          level?: number
          rank?: string
          streak?: number
          updated_at?: string
          user_id?: string
          username?: string
          xp?: number
        }
        Relationships: []
      }
      pvp_battles: {
        Row: {
          challenge_code: string | null
          challenge_title: string | null
          challenger_id: string
          challenger_solution: string | null
          challenger_submitted_at: string | null
          challenger_xp: number
          completed_at: string | null
          created_at: string
          difficulty: string
          id: string
          opponent_id: string | null
          opponent_solution: string | null
          opponent_submitted_at: string | null
          opponent_xp: number
          status: string
          time_limit_seconds: number | null
          winner_id: string | null
        }
        Insert: {
          challenge_code?: string | null
          challenge_title?: string | null
          challenger_id: string
          challenger_solution?: string | null
          challenger_submitted_at?: string | null
          challenger_xp?: number
          completed_at?: string | null
          created_at?: string
          difficulty?: string
          id?: string
          opponent_id?: string | null
          opponent_solution?: string | null
          opponent_submitted_at?: string | null
          opponent_xp?: number
          status?: string
          time_limit_seconds?: number | null
          winner_id?: string | null
        }
        Update: {
          challenge_code?: string | null
          challenge_title?: string | null
          challenger_id?: string
          challenger_solution?: string | null
          challenger_submitted_at?: string | null
          challenger_xp?: number
          completed_at?: string | null
          created_at?: string
          difficulty?: string
          id?: string
          opponent_id?: string | null
          opponent_solution?: string | null
          opponent_submitted_at?: string | null
          opponent_xp?: number
          status?: string
          time_limit_seconds?: number | null
          winner_id?: string | null
        }
        Relationships: []
      }
      quiz_progress: {
        Row: {
          completed_at: string
          correct: boolean
          id: string
          language: string
          question_id: string
          user_id: string
          xp_earned: number
        }
        Insert: {
          completed_at?: string
          correct?: boolean
          id?: string
          language: string
          question_id: string
          user_id: string
          xp_earned?: number
        }
        Update: {
          completed_at?: string
          correct?: boolean
          id?: string
          language?: string
          question_id?: string
          user_id?: string
          xp_earned?: number
        }
        Relationships: []
      }
      tournament_participants: {
        Row: {
          id: string
          joined_at: string
          score: number
          tournament_id: string
          user_id: string
        }
        Insert: {
          id?: string
          joined_at?: string
          score?: number
          tournament_id: string
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string
          score?: number
          tournament_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tournament_participants_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      tournaments: {
        Row: {
          created_at: string
          description: string
          difficulty: string
          ends_at: string | null
          id: string
          max_participants: number
          prize: string
          starts_at: string
          status: string
          title: string
        }
        Insert: {
          created_at?: string
          description?: string
          difficulty?: string
          ends_at?: string | null
          id?: string
          max_participants?: number
          prize?: string
          starts_at?: string
          status?: string
          title: string
        }
        Update: {
          created_at?: string
          description?: string
          difficulty?: string
          ends_at?: string | null
          id?: string
          max_participants?: number
          prize?: string
          starts_at?: string
          status?: string
          title?: string
        }
        Relationships: []
      }
      user_badges: {
        Row: {
          badge_id: string
          earned_at: string
          id: string
          user_id: string
        }
        Insert: {
          badge_id: string
          earned_at?: string
          id?: string
          user_id: string
        }
        Update: {
          badge_id?: string
          earned_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_badges_badge_id_fkey"
            columns: ["badge_id"]
            isOneToOne: false
            referencedRelation: "badges"
            referencedColumns: ["id"]
          },
        ]
      }
      user_progress: {
        Row: {
          completed_lessons: number
          created_at: string
          id: string
          language: string
          total_lessons: number
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_lessons?: number
          created_at?: string
          id?: string
          language: string
          total_lessons?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_lessons?: number
          created_at?: string
          id?: string
          language?: string
          total_lessons?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      increment_user_progress: {
        Args: { p_language: string; p_user_id: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const

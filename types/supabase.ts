export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          wake_time: string;
          sleep_time: string;
          main_goal: string;
          daily_available_hours: number;
          tone_preference: string;
          nightly_review_time: string;
          strictness_level: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          wake_time: string;
          sleep_time: string;
          main_goal: string;
          daily_available_hours: number;
          tone_preference: string;
          nightly_review_time?: string;
          strictness_level?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          wake_time?: string;
          sleep_time?: string;
          main_goal?: string;
          daily_available_hours?: number;
          tone_preference?: string;
          nightly_review_time?: string;
          strictness_level?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      tasks: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          notes: string | null;
          planned_date: string | null;
          planned_time: string | null;
          estimated_duration_minutes: number;
          priority: string;
          category: string;
          repeat_type: string;
          is_frog_task: boolean;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          notes?: string | null;
          planned_date?: string | null;
          planned_time?: string | null;
          estimated_duration_minutes: number;
          priority: string;
          category: string;
          repeat_type: string;
          is_frog_task?: boolean;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          notes?: string | null;
          planned_date?: string | null;
          planned_time?: string | null;
          estimated_duration_minutes?: number;
          priority?: string;
          category?: string;
          repeat_type?: string;
          is_frog_task?: boolean;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      task_logs: {
        Row: {
          id: string;
          task_id: string;
          user_id: string;
          action_type: string;
          action_time: string;
          metadata: Json;
        };
        Insert: {
          id?: string;
          task_id: string;
          user_id: string;
          action_type: string;
          action_time?: string;
          metadata?: Json;
        };
        Update: {
          id?: string;
          task_id?: string;
          user_id?: string;
          action_type?: string;
          action_time?: string;
          metadata?: Json;
        };
        Relationships: [];
      };
      daily_reviews: {
        Row: {
          id: string;
          user_id: string;
          review_date: string;
          planned_count: number;
          completed_count: number;
          skipped_count: number;
          postponed_count: number;
          completion_rate: number;
          summary_text: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          review_date: string;
          planned_count: number;
          completed_count: number;
          skipped_count: number;
          postponed_count: number;
          completion_rate: number;
          summary_text: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          review_date?: string;
          planned_count?: number;
          completed_count?: number;
          skipped_count?: number;
          postponed_count?: number;
          completion_rate?: number;
          summary_text?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      missed_task_reasons: {
        Row: {
          id: string;
          user_id: string;
          task_id: string;
          review_date: string;
          reason: string;
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          task_id: string;
          review_date: string;
          reason: string;
          note?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          task_id?: string;
          review_date?: string;
          reason?: string;
          note?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      main_goal_enum: "study" | "work" | "fitness" | "routine" | "personal";
      tone_preference_enum: "soft" | "balanced" | "strict";
      task_priority_enum: "low" | "medium" | "high" | "critical";
      task_category_enum: "study" | "work" | "health" | "life" | "custom";
      repeat_type_enum: "none" | "daily" | "weekly";
      task_status_enum: "pending" | "in_progress" | "completed" | "skipped" | "postponed";
      miss_reason_enum:
        | "no_time"
        | "low_energy"
        | "forgot"
        | "task_too_big"
        | "procrastinated"
        | "wrong_timing"
        | "other";
    };
    CompositeTypes: Record<string, never>;
  };
}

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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      automation_dispatch_logs: {
        Row: {
          contact_id: string | null
          created_at: string
          dispatch_key: string
          error: string | null
          funnel_id: string | null
          id: string
          metadata: Json
          rule_id: string
          rule_type: string
          stage_id: string | null
          status: string
          updated_at: string
        }
        Insert: {
          contact_id?: string | null
          created_at?: string
          dispatch_key: string
          error?: string | null
          funnel_id?: string | null
          id?: string
          metadata?: Json
          rule_id: string
          rule_type: string
          stage_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          contact_id?: string | null
          created_at?: string
          dispatch_key?: string
          error?: string | null
          funnel_id?: string | null
          id?: string
          metadata?: Json
          rule_id?: string
          rule_type?: string
          stage_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "automation_dispatch_logs_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "automation_dispatch_logs_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "automation_dispatch_logs_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "funnel_columns"
            referencedColumns: ["id"]
          },
        ]
      }
      automation_event_dispatches: {
        Row: {
          contact_id: string
          created_at: string
          dispatch_date: string
          event: string
          id: string
          metadata: Json
        }
        Insert: {
          contact_id: string
          created_at?: string
          dispatch_date: string
          event: string
          id?: string
          metadata?: Json
        }
        Update: {
          contact_id?: string
          created_at?: string
          dispatch_date?: string
          event?: string
          id?: string
          metadata?: Json
        }
        Relationships: [
          {
            foreignKeyName: "automation_event_dispatches_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      automation_rules: {
        Row: {
          active: boolean
          channel: string
          created_at: string
          event: string
          funnel_id: string | null
          id: string
          name: string
          project_id: string | null
          recipient_type: string
          stage_id: string | null
          template_id: string | null
          updated_at: string
          whatsapp_template_id: string | null
        }
        Insert: {
          active?: boolean
          channel?: string
          created_at?: string
          event?: string
          funnel_id?: string | null
          id?: string
          name: string
          project_id?: string | null
          recipient_type?: string
          stage_id?: string | null
          template_id?: string | null
          updated_at?: string
          whatsapp_template_id?: string | null
        }
        Update: {
          active?: boolean
          channel?: string
          created_at?: string
          event?: string
          funnel_id?: string | null
          id?: string
          name?: string
          project_id?: string | null
          recipient_type?: string
          stage_id?: string | null
          template_id?: string | null
          updated_at?: string
          whatsapp_template_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "automation_rules_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "automation_rules_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "automation_rules_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "funnel_columns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "automation_rules_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "email_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "automation_rules_whatsapp_template_id_fkey"
            columns: ["whatsapp_template_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      automation_tag_rule_items: {
        Row: {
          rule_id: string
          tag_id: string
        }
        Insert: {
          rule_id: string
          tag_id: string
        }
        Update: {
          rule_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "automation_tag_rule_items_rule_id_fkey"
            columns: ["rule_id"]
            isOneToOne: false
            referencedRelation: "automation_tag_rules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "automation_tag_rule_items_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      automation_tag_rules: {
        Row: {
          active: boolean
          created_at: string
          funnel_id: string
          id: string
          name: string
          stage_id: string | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          funnel_id: string
          id?: string
          name: string
          stage_id?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          funnel_id?: string
          id?: string
          name?: string
          stage_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "automation_tag_rules_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "automation_tag_rules_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "funnel_columns"
            referencedColumns: ["id"]
          },
        ]
      }
      bulk_whatsapp_campaign_jobs: {
        Row: {
          attempts: number
          campaign_id: string
          contact_email: string | null
          contact_funnel_id: string | null
          contact_id: string | null
          contact_name: string | null
          created_at: string
          failed_at: string | null
          id: string
          last_error: string | null
          locked_at: string | null
          locked_by: string | null
          metadata: Json
          next_run_at: string
          provider_message_id: string | null
          recipient_phone: string | null
          sent_at: string | null
          skipped_at: string | null
          stage_id: string | null
          status: string
          updated_at: string
        }
        Insert: {
          attempts?: number
          campaign_id: string
          contact_email?: string | null
          contact_funnel_id?: string | null
          contact_id?: string | null
          contact_name?: string | null
          created_at?: string
          failed_at?: string | null
          id?: string
          last_error?: string | null
          locked_at?: string | null
          locked_by?: string | null
          metadata?: Json
          next_run_at?: string
          provider_message_id?: string | null
          recipient_phone?: string | null
          sent_at?: string | null
          skipped_at?: string | null
          stage_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          campaign_id?: string
          contact_email?: string | null
          contact_funnel_id?: string | null
          contact_id?: string | null
          contact_name?: string | null
          created_at?: string
          failed_at?: string | null
          id?: string
          last_error?: string | null
          locked_at?: string | null
          locked_by?: string | null
          metadata?: Json
          next_run_at?: string
          provider_message_id?: string | null
          recipient_phone?: string | null
          sent_at?: string | null
          skipped_at?: string | null
          stage_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bulk_whatsapp_campaign_jobs_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "bulk_whatsapp_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bulk_whatsapp_campaign_jobs_contact_funnel_id_fkey"
            columns: ["contact_funnel_id"]
            isOneToOne: false
            referencedRelation: "contact_funnel"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bulk_whatsapp_campaign_jobs_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bulk_whatsapp_campaign_jobs_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "funnel_columns"
            referencedColumns: ["id"]
          },
        ]
      }
      bulk_whatsapp_campaign_logs: {
        Row: {
          campaign_id: string | null
          created_at: string
          details: Json
          event_type: string
          id: string
          job_id: string | null
          level: string
          message: string
        }
        Insert: {
          campaign_id?: string | null
          created_at?: string
          details?: Json
          event_type: string
          id?: string
          job_id?: string | null
          level?: string
          message: string
        }
        Update: {
          campaign_id?: string | null
          created_at?: string
          details?: Json
          event_type?: string
          id?: string
          job_id?: string | null
          level?: string
          message?: string
        }
        Relationships: [
          {
            foreignKeyName: "bulk_whatsapp_campaign_logs_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "bulk_whatsapp_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bulk_whatsapp_campaign_logs_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "bulk_whatsapp_campaign_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      bulk_whatsapp_campaign_messages: {
        Row: {
          campaign_id: string
          contact_id: string | null
          created_at: string
          error: string | null
          id: string
          job_id: string
          provider_message_id: string | null
          recipient_phone: string | null
          rendered_text: string
          sent_at: string | null
          status: string
          template_index: number
        }
        Insert: {
          campaign_id: string
          contact_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          job_id: string
          provider_message_id?: string | null
          recipient_phone?: string | null
          rendered_text: string
          sent_at?: string | null
          status?: string
          template_index: number
        }
        Update: {
          campaign_id?: string
          contact_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          job_id?: string
          provider_message_id?: string | null
          recipient_phone?: string | null
          rendered_text?: string
          sent_at?: string | null
          status?: string
          template_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "bulk_whatsapp_campaign_messages_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "bulk_whatsapp_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bulk_whatsapp_campaign_messages_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bulk_whatsapp_campaign_messages_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "bulk_whatsapp_campaign_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      bulk_whatsapp_campaigns: {
        Row: {
          circuit_breaker_failure_threshold: number
          completed_at: string | null
          consecutive_failures: number
          created_at: string
          created_by: string | null
          failed_at: string | null
          failed_jobs: number
          funnel_id: string
          id: string
          last_error: string | null
          metadata: Json
          next_run_at: string
          pause_after_messages: number
          pause_duration_seconds: number
          paused_at: string | null
          pending_jobs: number
          rate_limit_per_minute: number
          sent_jobs: number
          sent_since_pause: number
          skipped_jobs: number
          started_at: string | null
          status: string
          templates: Json
          total_jobs: number
          updated_at: string
        }
        Insert: {
          circuit_breaker_failure_threshold?: number
          completed_at?: string | null
          consecutive_failures?: number
          created_at?: string
          created_by?: string | null
          failed_at?: string | null
          failed_jobs?: number
          funnel_id: string
          id?: string
          last_error?: string | null
          metadata?: Json
          next_run_at?: string
          pause_after_messages?: number
          pause_duration_seconds?: number
          paused_at?: string | null
          pending_jobs?: number
          rate_limit_per_minute?: number
          sent_jobs?: number
          sent_since_pause?: number
          skipped_jobs?: number
          started_at?: string | null
          status?: string
          templates: Json
          total_jobs?: number
          updated_at?: string
        }
        Update: {
          circuit_breaker_failure_threshold?: number
          completed_at?: string | null
          consecutive_failures?: number
          created_at?: string
          created_by?: string | null
          failed_at?: string | null
          failed_jobs?: number
          funnel_id?: string
          id?: string
          last_error?: string | null
          metadata?: Json
          next_run_at?: string
          pause_after_messages?: number
          pause_duration_seconds?: number
          paused_at?: string | null
          pending_jobs?: number
          rate_limit_per_minute?: number
          sent_jobs?: number
          sent_since_pause?: number
          skipped_jobs?: number
          started_at?: string | null
          status?: string
          templates?: Json
          total_jobs?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bulk_whatsapp_campaigns_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_events: {
        Row: {
          all_day: boolean
          contact_id: string | null
          created_at: string
          created_by: string | null
          description: string | null
          ends_at: string
          funnel_id: string | null
          id: string
          institution_id: string | null
          linked_task_id: string | null
          location: string | null
          metadata: Json
          origin: string
          project_id: string | null
          recurrence_rule_id: string | null
          reminder_minutes_before: number[]
          responsible_user_id: string | null
          source_contact_funnel_id: string | null
          source_rule_id: string | null
          source_run_key: string | null
          stage_id: string | null
          starts_at: string
          status: string
          title: string
          updated_at: string
          whatsapp_created_trigger_at: string | null
          whatsapp_enabled: boolean
          whatsapp_last_error: string | null
          whatsapp_sent_before_end_at: string | null
          whatsapp_sent_created_at: string | null
        }
        Insert: {
          all_day?: boolean
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          ends_at: string
          funnel_id?: string | null
          id?: string
          institution_id?: string | null
          linked_task_id?: string | null
          location?: string | null
          metadata?: Json
          origin?: string
          project_id?: string | null
          recurrence_rule_id?: string | null
          reminder_minutes_before?: number[]
          responsible_user_id?: string | null
          source_contact_funnel_id?: string | null
          source_rule_id?: string | null
          source_run_key?: string | null
          stage_id?: string | null
          starts_at: string
          status?: string
          title: string
          updated_at?: string
          whatsapp_created_trigger_at?: string | null
          whatsapp_enabled?: boolean
          whatsapp_last_error?: string | null
          whatsapp_sent_before_end_at?: string | null
          whatsapp_sent_created_at?: string | null
        }
        Update: {
          all_day?: boolean
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          ends_at?: string
          funnel_id?: string | null
          id?: string
          institution_id?: string | null
          linked_task_id?: string | null
          location?: string | null
          metadata?: Json
          origin?: string
          project_id?: string | null
          recurrence_rule_id?: string | null
          reminder_minutes_before?: number[]
          responsible_user_id?: string | null
          source_contact_funnel_id?: string | null
          source_rule_id?: string | null
          source_run_key?: string | null
          stage_id?: string | null
          starts_at?: string
          status?: string
          title?: string
          updated_at?: string
          whatsapp_created_trigger_at?: string | null
          whatsapp_enabled?: boolean
          whatsapp_last_error?: string | null
          whatsapp_sent_before_end_at?: string | null
          whatsapp_sent_created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "calendar_events_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_linked_task_id_fkey"
            columns: ["linked_task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_recurrence_rule_id_fkey"
            columns: ["recurrence_rule_id"]
            isOneToOne: false
            referencedRelation: "recurrence_rules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_source_contact_funnel_id_fkey"
            columns: ["source_contact_funnel_id"]
            isOneToOne: false
            referencedRelation: "contact_funnel"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_source_rule_id_fkey"
            columns: ["source_rule_id"]
            isOneToOne: false
            referencedRelation: "funnel_stage_automation_rules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "funnel_columns"
            referencedColumns: ["id"]
          },
        ]
      }
      checkin_logs: {
        Row: {
          checkin_at: string
          contact_id: string | null
          funnel_id: string
          id: string
          lgpd_acceptance_text: string | null
          lgpd_accepted: boolean
          lgpd_accepted_at: string | null
          lgpd_form_url: string | null
          lgpd_ip_address: string | null
          lgpd_policy_url: string | null
          lgpd_policy_version: string | null
          lgpd_user_agent: string | null
          metadata: Json
          normalized_phone: string | null
          phone_input: string
          source: string
          status: string
          user_agent: string | null
        }
        Insert: {
          checkin_at?: string
          contact_id?: string | null
          funnel_id: string
          id?: string
          lgpd_acceptance_text?: string | null
          lgpd_accepted?: boolean
          lgpd_accepted_at?: string | null
          lgpd_form_url?: string | null
          lgpd_ip_address?: string | null
          lgpd_policy_url?: string | null
          lgpd_policy_version?: string | null
          lgpd_user_agent?: string | null
          metadata?: Json
          normalized_phone?: string | null
          phone_input: string
          source?: string
          status: string
          user_agent?: string | null
        }
        Update: {
          checkin_at?: string
          contact_id?: string | null
          funnel_id?: string
          id?: string
          lgpd_acceptance_text?: string | null
          lgpd_accepted?: boolean
          lgpd_accepted_at?: string | null
          lgpd_form_url?: string | null
          lgpd_ip_address?: string | null
          lgpd_policy_url?: string | null
          lgpd_policy_version?: string | null
          lgpd_user_agent?: string | null
          metadata?: Json
          normalized_phone?: string | null
          phone_input?: string
          source?: string
          status?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "checkin_logs_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checkin_logs_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_funnel: {
        Row: {
          column_id: string
          contact_id: string
          created_at: string
          funnel_id: string
          id: string
          position: number
          updated_at: string
        }
        Insert: {
          column_id: string
          contact_id: string
          created_at?: string
          funnel_id: string
          id?: string
          position?: number
          updated_at?: string
        }
        Update: {
          column_id?: string
          contact_id?: string
          created_at?: string
          funnel_id?: string
          id?: string
          position?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_funnel_column_id_fkey"
            columns: ["column_id"]
            isOneToOne: false
            referencedRelation: "funnel_columns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_funnel_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_funnel_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_movements: {
        Row: {
          contact_id: string
          created_at: string
          from_column_id: string | null
          funnel_id: string
          id: string
          metadata: Json
          moved_by: string | null
          reason: string | null
          source: string | null
          to_column_id: string
        }
        Insert: {
          contact_id: string
          created_at?: string
          from_column_id?: string | null
          funnel_id: string
          id?: string
          metadata?: Json
          moved_by?: string | null
          reason?: string | null
          source?: string | null
          to_column_id: string
        }
        Update: {
          contact_id?: string
          created_at?: string
          from_column_id?: string | null
          funnel_id?: string
          id?: string
          metadata?: Json
          moved_by?: string | null
          reason?: string | null
          source?: string | null
          to_column_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_movements_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_movements_from_column_id_fkey"
            columns: ["from_column_id"]
            isOneToOne: false
            referencedRelation: "funnel_columns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_movements_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_movements_to_column_id_fkey"
            columns: ["to_column_id"]
            isOneToOne: false
            referencedRelation: "funnel_columns"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_tags: {
        Row: {
          contact_id: string
          tag_id: string
        }
        Insert: {
          contact_id: string
          tag_id: string
        }
        Update: {
          contact_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_tags_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      contacts: {
        Row: {
          address: string | null
          area_of_work: string | null
          birthday: string | null
          church: string | null
          church_members_count: number | null
          church_role: string | null
          city: string | null
          classification: string | null
          created_at: string
          email: string | null
          first_contact_date: string | null
          id: string
          instagram: string | null
          institution_address: string | null
          institution_city: string | null
          institution_id: string | null
          institution_neighborhood: string | null
          institution_state: string | null
          institution_zip_code: string | null
          last_contact_at: string | null
          lgpd_acceptance_text: string | null
          lgpd_accepted: boolean
          lgpd_accepted_at: string | null
          lgpd_form_url: string | null
          lgpd_ip_address: string | null
          lgpd_policy_url: string | null
          lgpd_policy_version: string | null
          lgpd_user_agent: string | null
          name: string
          neighborhood: string | null
          notes: string | null
          phone: string
          referred_by: string | null
          score: number
          spouse_name: string | null
          state: string | null
          status: string | null
          updated_at: string
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
          zip_code: string | null
        }
        Insert: {
          address?: string | null
          area_of_work?: string | null
          birthday?: string | null
          church?: string | null
          church_members_count?: number | null
          church_role?: string | null
          city?: string | null
          classification?: string | null
          created_at?: string
          email?: string | null
          first_contact_date?: string | null
          id?: string
          instagram?: string | null
          institution_address?: string | null
          institution_city?: string | null
          institution_id?: string | null
          institution_neighborhood?: string | null
          institution_state?: string | null
          institution_zip_code?: string | null
          last_contact_at?: string | null
          lgpd_acceptance_text?: string | null
          lgpd_accepted?: boolean
          lgpd_accepted_at?: string | null
          lgpd_form_url?: string | null
          lgpd_ip_address?: string | null
          lgpd_policy_url?: string | null
          lgpd_policy_version?: string | null
          lgpd_user_agent?: string | null
          name: string
          neighborhood?: string | null
          notes?: string | null
          phone: string
          referred_by?: string | null
          score?: number
          spouse_name?: string | null
          state?: string | null
          status?: string | null
          updated_at?: string
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          zip_code?: string | null
        }
        Update: {
          address?: string | null
          area_of_work?: string | null
          birthday?: string | null
          church?: string | null
          church_members_count?: number | null
          church_role?: string | null
          city?: string | null
          classification?: string | null
          created_at?: string
          email?: string | null
          first_contact_date?: string | null
          id?: string
          instagram?: string | null
          institution_address?: string | null
          institution_city?: string | null
          institution_id?: string | null
          institution_neighborhood?: string | null
          institution_state?: string | null
          institution_zip_code?: string | null
          last_contact_at?: string | null
          lgpd_acceptance_text?: string | null
          lgpd_accepted?: boolean
          lgpd_accepted_at?: string | null
          lgpd_form_url?: string | null
          lgpd_ip_address?: string | null
          lgpd_policy_url?: string | null
          lgpd_policy_version?: string | null
          lgpd_user_agent?: string | null
          name?: string
          neighborhood?: string | null
          notes?: string | null
          phone?: string
          referred_by?: string | null
          score?: number
          spouse_name?: string | null
          state?: string | null
          status?: string | null
          updated_at?: string
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          zip_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contacts_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contacts_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      control_user_assignments: {
        Row: {
          control_user_id: string
          created_at: string
          funnel_id: string | null
          id: string
          project_id: string | null
        }
        Insert: {
          control_user_id: string
          created_at?: string
          funnel_id?: string | null
          id?: string
          project_id?: string | null
        }
        Update: {
          control_user_id?: string
          created_at?: string
          funnel_id?: string | null
          id?: string
          project_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "control_user_assignments_control_user_id_fkey"
            columns: ["control_user_id"]
            isOneToOne: false
            referencedRelation: "control_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "control_user_assignments_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "control_user_assignments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      control_users: {
        Row: {
          active: boolean
          created_at: string
          email: string
          id: string
          name: string
          updated_at: string
          whatsapp_number: string | null
        }
        Insert: {
          active?: boolean
          created_at?: string
          email: string
          id?: string
          name: string
          updated_at?: string
          whatsapp_number?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          email?: string
          id?: string
          name?: string
          updated_at?: string
          whatsapp_number?: string | null
        }
        Relationships: []
      }
      daily_summary_runs: {
        Row: {
          channel: string
          created_at: string
          dispatch_key: string
          error: string | null
          id: string
          metadata: Json
          status: string
          summary_date: string
          summary_type: string
          target_user_id: string | null
          updated_at: string
        }
        Insert: {
          channel: string
          created_at?: string
          dispatch_key: string
          error?: string | null
          id?: string
          metadata?: Json
          status?: string
          summary_date: string
          summary_type: string
          target_user_id?: string | null
          updated_at?: string
        }
        Update: {
          channel?: string
          created_at?: string
          dispatch_key?: string
          error?: string | null
          id?: string
          metadata?: Json
          status?: string
          summary_date?: string
          summary_type?: string
          target_user_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      email_function_rate_limits: {
        Row: {
          contact_id: string
          created_at: string
          event: string
          id: string
          ip_hash: string
        }
        Insert: {
          contact_id: string
          created_at?: string
          event: string
          id?: string
          ip_hash: string
        }
        Update: {
          contact_id?: string
          created_at?: string
          event?: string
          id?: string
          ip_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_function_rate_limits_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      email_logs: {
        Row: {
          contact_id: string | null
          created_at: string
          error: string | null
          id: string
          recipient_email: string
          sent_at: string | null
          status: string
          subject: string | null
          template_id: string | null
        }
        Insert: {
          contact_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          recipient_email: string
          sent_at?: string | null
          status?: string
          subject?: string | null
          template_id?: string | null
        }
        Update: {
          contact_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          recipient_email?: string
          sent_at?: string | null
          status?: string
          subject?: string | null
          template_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_logs_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_logs_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "email_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      email_templates: {
        Row: {
          body_html: string
          created_at: string
          funnel_id: string | null
          id: string
          is_default: boolean
          name: string
          project_id: string | null
          stage_id: string | null
          subject: string
          updated_at: string
        }
        Insert: {
          body_html: string
          created_at?: string
          funnel_id?: string | null
          id?: string
          is_default?: boolean
          name: string
          project_id?: string | null
          stage_id?: string | null
          subject: string
          updated_at?: string
        }
        Update: {
          body_html?: string
          created_at?: string
          funnel_id?: string | null
          id?: string
          is_default?: boolean
          name?: string
          project_id?: string | null
          stage_id?: string | null
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_templates_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_templates_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_templates_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "funnel_columns"
            referencedColumns: ["id"]
          },
        ]
      }
      event_attendees: {
        Row: {
          contact_id: string | null
          created_at: string
          event_id: string
          id: string
          response_status: string
          user_id: string | null
        }
        Insert: {
          contact_id?: string | null
          created_at?: string
          event_id: string
          id?: string
          response_status?: string
          user_id?: string | null
        }
        Update: {
          contact_id?: string | null
          created_at?: string
          event_id?: string
          id?: string
          response_status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_attendees_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_attendees_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "calendar_events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_feedbacks: {
        Row: {
          comment: string | null
          contact_id: string | null
          created_at: string
          event_id: string
          id: string
          lgpd_acceptance_text: string | null
          lgpd_accepted: boolean
          lgpd_accepted_at: string | null
          lgpd_form_url: string | null
          lgpd_ip_address: string | null
          lgpd_policy_url: string | null
          lgpd_policy_version: string | null
          lgpd_user_agent: string | null
          normalized_phone: string
          phone_input: string
          rating: number
          updated_at: string
          user_agent: string | null
        }
        Insert: {
          comment?: string | null
          contact_id?: string | null
          created_at?: string
          event_id: string
          id?: string
          lgpd_acceptance_text?: string | null
          lgpd_accepted?: boolean
          lgpd_accepted_at?: string | null
          lgpd_form_url?: string | null
          lgpd_ip_address?: string | null
          lgpd_policy_url?: string | null
          lgpd_policy_version?: string | null
          lgpd_user_agent?: string | null
          normalized_phone: string
          phone_input?: string
          rating: number
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          comment?: string | null
          contact_id?: string | null
          created_at?: string
          event_id?: string
          id?: string
          lgpd_acceptance_text?: string | null
          lgpd_accepted?: boolean
          lgpd_accepted_at?: string | null
          lgpd_form_url?: string | null
          lgpd_ip_address?: string | null
          lgpd_policy_url?: string | null
          lgpd_policy_version?: string | null
          lgpd_user_agent?: string | null
          normalized_phone?: string
          phone_input?: string
          rating?: number
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_feedbacks_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_feedbacks_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
        ]
      }
      file_server_audit_logs: {
        Row: {
          action: string
          actor_user_id: string | null
          created_at: string
          details: Json
          drive_item_id: string | null
          id: string
          item_name: string | null
          item_type: string | null
        }
        Insert: {
          action: string
          actor_user_id?: string | null
          created_at?: string
          details?: Json
          drive_item_id?: string | null
          id?: string
          item_name?: string | null
          item_type?: string | null
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          created_at?: string
          details?: Json
          drive_item_id?: string | null
          id?: string
          item_name?: string | null
          item_type?: string | null
        }
        Relationships: []
      }
      file_server_items: {
        Row: {
          created_at: string
          created_by: string | null
          drive_item_id: string
          id: string
          item_path: string | null
          item_type: string
          metadata: Json
          mime_type: string | null
          name: string
          parent_drive_item_id: string | null
          size_bytes: number | null
          trashed_at: string | null
          trashed_by: string | null
          trashed_from_parent_id: string | null
          trashed_from_path: string | null
          updated_at: string
          web_url: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          drive_item_id: string
          id?: string
          item_path?: string | null
          item_type: string
          metadata?: Json
          mime_type?: string | null
          name: string
          parent_drive_item_id?: string | null
          size_bytes?: number | null
          trashed_at?: string | null
          trashed_by?: string | null
          trashed_from_parent_id?: string | null
          trashed_from_path?: string | null
          updated_at?: string
          web_url?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          drive_item_id?: string
          id?: string
          item_path?: string | null
          item_type?: string
          metadata?: Json
          mime_type?: string | null
          name?: string
          parent_drive_item_id?: string | null
          size_bytes?: number | null
          trashed_at?: string | null
          trashed_by?: string | null
          trashed_from_parent_id?: string | null
          trashed_from_path?: string | null
          updated_at?: string
          web_url?: string | null
        }
        Relationships: []
      }
      file_server_links: {
        Row: {
          created_at: string
          created_by: string | null
          drive_item_id: string
          entity_id: string
          entity_type: string
          id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          drive_item_id: string
          entity_id: string
          entity_type: string
          id?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          drive_item_id?: string
          entity_id?: string
          entity_type?: string
          id?: string
        }
        Relationships: []
      }
      file_server_permissions: {
        Row: {
          access_level: string
          created_at: string
          created_by: string | null
          drive_item_id: string
          id: string
          user_id: string
        }
        Insert: {
          access_level: string
          created_at?: string
          created_by?: string | null
          drive_item_id: string
          id?: string
          user_id: string
        }
        Update: {
          access_level?: string
          created_at?: string
          created_by?: string | null
          drive_item_id?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      funnel_checkin_config: {
        Row: {
          allow_quick_signup: boolean
          background_color: string | null
          created_at: string
          funnel_id: string
          headline: string
          id: string
          instruction_text: string
          logo_url: string | null
          not_found_message: string
          success_message: string
          target_column_id: string | null
          updated_at: string
          whatsapp_enabled: boolean
          whatsapp_media_enabled: boolean
          whatsapp_media_file_name: string | null
          whatsapp_media_mime_type: string | null
          whatsapp_media_type: string | null
          whatsapp_media_url: string | null
          whatsapp_message: string | null
        }
        Insert: {
          allow_quick_signup?: boolean
          background_color?: string | null
          created_at?: string
          funnel_id: string
          headline?: string
          id?: string
          instruction_text?: string
          logo_url?: string | null
          not_found_message?: string
          success_message?: string
          target_column_id?: string | null
          updated_at?: string
          whatsapp_enabled?: boolean
          whatsapp_media_enabled?: boolean
          whatsapp_media_file_name?: string | null
          whatsapp_media_mime_type?: string | null
          whatsapp_media_type?: string | null
          whatsapp_media_url?: string | null
          whatsapp_message?: string | null
        }
        Update: {
          allow_quick_signup?: boolean
          background_color?: string | null
          created_at?: string
          funnel_id?: string
          headline?: string
          id?: string
          instruction_text?: string
          logo_url?: string | null
          not_found_message?: string
          success_message?: string
          target_column_id?: string | null
          updated_at?: string
          whatsapp_enabled?: boolean
          whatsapp_media_enabled?: boolean
          whatsapp_media_file_name?: string | null
          whatsapp_media_mime_type?: string | null
          whatsapp_media_type?: string | null
          whatsapp_media_url?: string | null
          whatsapp_message?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "funnel_checkin_config_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: true
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funnel_checkin_config_target_column_id_fkey"
            columns: ["target_column_id"]
            isOneToOne: false
            referencedRelation: "funnel_columns"
            referencedColumns: ["id"]
          },
        ]
      }
      funnel_columns: {
        Row: {
          created_at: string
          funnel_id: string
          id: string
          name: string
          position: number
        }
        Insert: {
          created_at?: string
          funnel_id: string
          id?: string
          name: string
          position?: number
        }
        Update: {
          created_at?: string
          funnel_id?: string
          id?: string
          name?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "funnel_columns_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
        ]
      }
      funnel_event_config: {
        Row: {
          created_at: string
          event_signup_column_id: string | null
          funnel_id: string
          id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          event_signup_column_id?: string | null
          funnel_id: string
          id?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          event_signup_column_id?: string | null
          funnel_id?: string
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "funnel_event_config_event_signup_column_id_fkey"
            columns: ["event_signup_column_id"]
            isOneToOne: false
            referencedRelation: "funnel_columns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funnel_event_config_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: true
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
        ]
      }
      funnel_stage_automation_rules: {
        Row: {
          active: boolean
          add_tag_id: string | null
          allowed_end_time: string | null
          allowed_start_time: string | null
          assigned_user_id: string | null
          contact_email_template_id: string | null
          contact_whatsapp_template_id: string | null
          create_event: boolean
          create_internal_note: boolean
          create_task: boolean
          created_at: string
          created_by: string | null
          description: string | null
          event_description_template: string | null
          event_duration_minutes: number
          event_start_offset_minutes: number
          event_title_template: string | null
          funnel_id: string
          id: string
          move_to_column_id: string | null
          name: string
          note_template: string | null
          project_id: string | null
          responsible_email_template_id: string | null
          responsible_whatsapp_template_id: string | null
          send_email_to_contact: boolean
          send_email_to_responsibles: boolean
          send_whatsapp_to_contact: boolean
          send_whatsapp_to_responsibles: boolean
          stage_id: string
          stagnation_days: number | null
          task_description_template: string | null
          task_due_days: number
          task_priority: string
          task_title_template: string | null
          timezone: string
          trigger_type: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          add_tag_id?: string | null
          allowed_end_time?: string | null
          allowed_start_time?: string | null
          assigned_user_id?: string | null
          contact_email_template_id?: string | null
          contact_whatsapp_template_id?: string | null
          create_event?: boolean
          create_internal_note?: boolean
          create_task?: boolean
          created_at?: string
          created_by?: string | null
          description?: string | null
          event_description_template?: string | null
          event_duration_minutes?: number
          event_start_offset_minutes?: number
          event_title_template?: string | null
          funnel_id: string
          id?: string
          move_to_column_id?: string | null
          name: string
          note_template?: string | null
          project_id?: string | null
          responsible_email_template_id?: string | null
          responsible_whatsapp_template_id?: string | null
          send_email_to_contact?: boolean
          send_email_to_responsibles?: boolean
          send_whatsapp_to_contact?: boolean
          send_whatsapp_to_responsibles?: boolean
          stage_id: string
          stagnation_days?: number | null
          task_description_template?: string | null
          task_due_days?: number
          task_priority?: string
          task_title_template?: string | null
          timezone?: string
          trigger_type: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          add_tag_id?: string | null
          allowed_end_time?: string | null
          allowed_start_time?: string | null
          assigned_user_id?: string | null
          contact_email_template_id?: string | null
          contact_whatsapp_template_id?: string | null
          create_event?: boolean
          create_internal_note?: boolean
          create_task?: boolean
          created_at?: string
          created_by?: string | null
          description?: string | null
          event_description_template?: string | null
          event_duration_minutes?: number
          event_start_offset_minutes?: number
          event_title_template?: string | null
          funnel_id?: string
          id?: string
          move_to_column_id?: string | null
          name?: string
          note_template?: string | null
          project_id?: string | null
          responsible_email_template_id?: string | null
          responsible_whatsapp_template_id?: string | null
          send_email_to_contact?: boolean
          send_email_to_responsibles?: boolean
          send_whatsapp_to_contact?: boolean
          send_whatsapp_to_responsibles?: boolean
          stage_id?: string
          stagnation_days?: number | null
          task_description_template?: string | null
          task_due_days?: number
          task_priority?: string
          task_title_template?: string | null
          timezone?: string
          trigger_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "funnel_stage_automation_rules_add_tag_id_fkey"
            columns: ["add_tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funnel_stage_automation_rules_contact_email_template_id_fkey"
            columns: ["contact_email_template_id"]
            isOneToOne: false
            referencedRelation: "email_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funnel_stage_automation_rules_contact_whatsapp_template_id_fkey"
            columns: ["contact_whatsapp_template_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funnel_stage_automation_rules_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funnel_stage_automation_rules_move_to_column_id_fkey"
            columns: ["move_to_column_id"]
            isOneToOne: false
            referencedRelation: "funnel_columns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funnel_stage_automation_rules_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funnel_stage_automation_rules_responsible_email_template_i_fkey"
            columns: ["responsible_email_template_id"]
            isOneToOne: false
            referencedRelation: "email_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funnel_stage_automation_rules_responsible_whatsapp_templat_fkey"
            columns: ["responsible_whatsapp_template_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funnel_stage_automation_rules_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "funnel_columns"
            referencedColumns: ["id"]
          },
        ]
      }
      funnels: {
        Row: {
          alert_preferences: Json
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          meta_pixel_code: string | null
          name: string
          optional_fields: Json
          project_id: string | null
          public_background_color: string | null
          public_button_color: string | null
          public_button_text: string | null
          public_headline: string | null
          public_institutional_text: string | null
          public_logo_url: string | null
          public_subtitle: string | null
          public_success_button_text: string | null
          public_success_message: string | null
          public_success_redirect_url: string | null
          required_fields: Json
          slug: string
          updated_at: string
        }
        Insert: {
          alert_preferences?: Json
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          meta_pixel_code?: string | null
          name: string
          optional_fields?: Json
          project_id?: string | null
          public_background_color?: string | null
          public_button_color?: string | null
          public_button_text?: string | null
          public_headline?: string | null
          public_institutional_text?: string | null
          public_logo_url?: string | null
          public_subtitle?: string | null
          public_success_button_text?: string | null
          public_success_message?: string | null
          public_success_redirect_url?: string | null
          required_fields?: Json
          slug: string
          updated_at?: string
        }
        Update: {
          alert_preferences?: Json
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          meta_pixel_code?: string | null
          name?: string
          optional_fields?: Json
          project_id?: string | null
          public_background_color?: string | null
          public_button_color?: string | null
          public_button_text?: string | null
          public_headline?: string | null
          public_institutional_text?: string | null
          public_logo_url?: string | null
          public_subtitle?: string | null
          public_success_button_text?: string | null
          public_success_message?: string | null
          public_success_redirect_url?: string | null
          required_fields?: Json
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "funnels_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      institutions: {
        Row: {
          address: string | null
          city: string | null
          created_at: string
          email: string | null
          id: string
          members_count: number | null
          name: string
          neighborhood: string | null
          notes: string | null
          phone: string | null
          state: string | null
          type: string
          updated_at: string
          zip_code: string | null
        }
        Insert: {
          address?: string | null
          city?: string | null
          created_at?: string
          email?: string | null
          id?: string
          members_count?: number | null
          name: string
          neighborhood?: string | null
          notes?: string | null
          phone?: string | null
          state?: string | null
          type?: string
          updated_at?: string
          zip_code?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          created_at?: string
          email?: string | null
          id?: string
          members_count?: number | null
          name?: string
          neighborhood?: string | null
          notes?: string | null
          phone?: string | null
          state?: string | null
          type?: string
          updated_at?: string
          zip_code?: string | null
        }
        Relationships: []
      }
      interactions: {
        Row: {
          contact_id: string
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          type: Database["public"]["Enums"]["interaction_type"]
        }
        Insert: {
          contact_id: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          type: Database["public"]["Enums"]["interaction_type"]
        }
        Update: {
          contact_id?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          type?: Database["public"]["Enums"]["interaction_type"]
        }
        Relationships: [
          {
            foreignKeyName: "interactions_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      lgpd_consents: {
        Row: {
          acceptance_text: string
          accepted_at: string
          contact_id: string | null
          created_at: string
          entity_id: string
          entity_type: string
          form_url: string | null
          id: string
          ip_address: string | null
          policy_url: string
          policy_version: string
          source: string
          user_agent: string | null
        }
        Insert: {
          acceptance_text: string
          accepted_at: string
          contact_id?: string | null
          created_at?: string
          entity_id: string
          entity_type: string
          form_url?: string | null
          id?: string
          ip_address?: string | null
          policy_url: string
          policy_version: string
          source: string
          user_agent?: string | null
        }
        Update: {
          acceptance_text?: string
          accepted_at?: string
          contact_id?: string | null
          created_at?: string
          entity_id?: string
          entity_type?: string
          form_url?: string | null
          id?: string
          ip_address?: string | null
          policy_url?: string
          policy_version?: string
          source?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lgpd_consents_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      linkbio_button_clicks: {
        Row: {
          button_id: string
          clicked_at: string
          id: string
          linkbio_page_id: string
        }
        Insert: {
          button_id: string
          clicked_at?: string
          id?: string
          linkbio_page_id: string
        }
        Update: {
          button_id?: string
          clicked_at?: string
          id?: string
          linkbio_page_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "linkbio_button_clicks_button_id_fkey"
            columns: ["button_id"]
            isOneToOne: false
            referencedRelation: "linkbio_buttons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "linkbio_button_clicks_linkbio_page_id_fkey"
            columns: ["linkbio_page_id"]
            isOneToOne: false
            referencedRelation: "linkbio_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      linkbio_buttons: {
        Row: {
          button_type: string
          created_at: string
          form_slug: string | null
          id: string
          is_active: boolean
          label: string
          linkbio_page_id: string
          material_id: string | null
          position: number
          target_url: string | null
          updated_at: string
          whatsapp_message: string | null
        }
        Insert: {
          button_type: string
          created_at?: string
          form_slug?: string | null
          id?: string
          is_active?: boolean
          label: string
          linkbio_page_id: string
          material_id?: string | null
          position?: number
          target_url?: string | null
          updated_at?: string
          whatsapp_message?: string | null
        }
        Update: {
          button_type?: string
          created_at?: string
          form_slug?: string | null
          id?: string
          is_active?: boolean
          label?: string
          linkbio_page_id?: string
          material_id?: string | null
          position?: number
          target_url?: string | null
          updated_at?: string
          whatsapp_message?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "linkbio_buttons_linkbio_page_id_fkey"
            columns: ["linkbio_page_id"]
            isOneToOne: false
            referencedRelation: "linkbio_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "linkbio_buttons_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "linkbio_materials"
            referencedColumns: ["id"]
          },
        ]
      }
      linkbio_material_downloads: {
        Row: {
          contact_id: string
          created_at: string
          downloaded_at: string
          id: string
          linkbio_page_id: string
          material_id: string
          source: string
        }
        Insert: {
          contact_id: string
          created_at?: string
          downloaded_at?: string
          id?: string
          linkbio_page_id: string
          material_id: string
          source?: string
        }
        Update: {
          contact_id?: string
          created_at?: string
          downloaded_at?: string
          id?: string
          linkbio_page_id?: string
          material_id?: string
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "linkbio_material_downloads_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "linkbio_material_downloads_linkbio_page_id_fkey"
            columns: ["linkbio_page_id"]
            isOneToOne: false
            referencedRelation: "linkbio_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "linkbio_material_downloads_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "linkbio_materials"
            referencedColumns: ["id"]
          },
        ]
      }
      linkbio_materials: {
        Row: {
          category: string | null
          cover_image_url: string | null
          created_at: string
          description: string | null
          file_type: string | null
          file_url: string
          form_slug: string
          funnel_id: string | null
          id: string
          is_archived: boolean
          linkbio_page_id: string
          position: number
          tag: string | null
          title: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          file_type?: string | null
          file_url: string
          form_slug: string
          funnel_id?: string | null
          id?: string
          is_archived?: boolean
          linkbio_page_id: string
          position?: number
          tag?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          file_type?: string | null
          file_url?: string
          form_slug?: string
          funnel_id?: string | null
          id?: string
          is_archived?: boolean
          linkbio_page_id?: string
          position?: number
          tag?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "linkbio_materials_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "linkbio_materials_linkbio_page_id_fkey"
            columns: ["linkbio_page_id"]
            isOneToOne: false
            referencedRelation: "linkbio_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      linkbio_pages: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          image_url: string | null
          is_published: boolean
          name: string
          slug: string
          subtitle: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          name: string
          slug: string
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          name?: string
          slug?: string
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      projects: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      public_event_registrations: {
        Row: {
          contact_id: string
          created_at: string
          event_id: string
          id: string
          lgpd_acceptance_text: string | null
          lgpd_accepted: boolean
          lgpd_accepted_at: string | null
          lgpd_form_url: string | null
          lgpd_ip_address: string | null
          lgpd_policy_url: string | null
          lgpd_policy_version: string | null
          lgpd_user_agent: string | null
          normalized_phone: string | null
          phone_input: string | null
          status: string
        }
        Insert: {
          contact_id: string
          created_at?: string
          event_id: string
          id?: string
          lgpd_acceptance_text?: string | null
          lgpd_accepted?: boolean
          lgpd_accepted_at?: string | null
          lgpd_form_url?: string | null
          lgpd_ip_address?: string | null
          lgpd_policy_url?: string | null
          lgpd_policy_version?: string | null
          lgpd_user_agent?: string | null
          normalized_phone?: string | null
          phone_input?: string | null
          status?: string
        }
        Update: {
          contact_id?: string
          created_at?: string
          event_id?: string
          id?: string
          lgpd_acceptance_text?: string | null
          lgpd_accepted?: boolean
          lgpd_accepted_at?: string | null
          lgpd_form_url?: string | null
          lgpd_ip_address?: string | null
          lgpd_policy_url?: string | null
          lgpd_policy_version?: string | null
          lgpd_user_agent?: string | null
          normalized_phone?: string | null
          phone_input?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "public_event_registrations_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "public_event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
        ]
      }
      public_events: {
        Row: {
          active: boolean
          already_registered_message: string | null
          background_color: string | null
          banner_url: string | null
          closed_at: string | null
          closed_by: string | null
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          event_date: string | null
          event_description: string | null
          event_subtitle: string | null
          event_time: string | null
          event_title: string | null
          funnel_id: string
          id: string
          location_address: string | null
          location_name: string | null
          name: string
          not_found_message: string | null
          reminder_1d_enabled: boolean
          reminder_1d_media_enabled: boolean
          reminder_1d_media_file_name: string | null
          reminder_1d_media_mime_type: string | null
          reminder_1d_media_type: string | null
          reminder_1d_media_url: string | null
          reminder_1d_message: string | null
          reminder_1h_enabled: boolean
          reminder_1h_media_enabled: boolean
          reminder_1h_media_file_name: string | null
          reminder_1h_media_mime_type: string | null
          reminder_1h_media_type: string | null
          reminder_1h_media_url: string | null
          reminder_1h_message: string | null
          slug: string
          status: string
          success_message: string | null
          tag_id: string
          updated_at: string
          whatsapp_enabled: boolean
          whatsapp_media_enabled: boolean
          whatsapp_media_file_name: string | null
          whatsapp_media_mime_type: string | null
          whatsapp_media_type: string | null
          whatsapp_media_url: string | null
          whatsapp_message: string | null
        }
        Insert: {
          active?: boolean
          already_registered_message?: string | null
          background_color?: string | null
          banner_url?: string | null
          closed_at?: string | null
          closed_by?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          event_date?: string | null
          event_description?: string | null
          event_subtitle?: string | null
          event_time?: string | null
          event_title?: string | null
          funnel_id: string
          id?: string
          location_address?: string | null
          location_name?: string | null
          name: string
          not_found_message?: string | null
          reminder_1d_enabled?: boolean
          reminder_1d_media_enabled?: boolean
          reminder_1d_media_file_name?: string | null
          reminder_1d_media_mime_type?: string | null
          reminder_1d_media_type?: string | null
          reminder_1d_media_url?: string | null
          reminder_1d_message?: string | null
          reminder_1h_enabled?: boolean
          reminder_1h_media_enabled?: boolean
          reminder_1h_media_file_name?: string | null
          reminder_1h_media_mime_type?: string | null
          reminder_1h_media_type?: string | null
          reminder_1h_media_url?: string | null
          reminder_1h_message?: string | null
          slug: string
          status?: string
          success_message?: string | null
          tag_id: string
          updated_at?: string
          whatsapp_enabled?: boolean
          whatsapp_media_enabled?: boolean
          whatsapp_media_file_name?: string | null
          whatsapp_media_mime_type?: string | null
          whatsapp_media_type?: string | null
          whatsapp_media_url?: string | null
          whatsapp_message?: string | null
        }
        Update: {
          active?: boolean
          already_registered_message?: string | null
          background_color?: string | null
          banner_url?: string | null
          closed_at?: string | null
          closed_by?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          event_date?: string | null
          event_description?: string | null
          event_subtitle?: string | null
          event_time?: string | null
          event_title?: string | null
          funnel_id?: string
          id?: string
          location_address?: string | null
          location_name?: string | null
          name?: string
          not_found_message?: string | null
          reminder_1d_enabled?: boolean
          reminder_1d_media_enabled?: boolean
          reminder_1d_media_file_name?: string | null
          reminder_1d_media_mime_type?: string | null
          reminder_1d_media_type?: string | null
          reminder_1d_media_url?: string | null
          reminder_1d_message?: string | null
          reminder_1h_enabled?: boolean
          reminder_1h_media_enabled?: boolean
          reminder_1h_media_file_name?: string | null
          reminder_1h_media_mime_type?: string | null
          reminder_1h_media_type?: string | null
          reminder_1h_media_url?: string | null
          reminder_1h_message?: string | null
          slug?: string
          status?: string
          success_message?: string | null
          tag_id?: string
          updated_at?: string
          whatsapp_enabled?: boolean
          whatsapp_media_enabled?: boolean
          whatsapp_media_file_name?: string | null
          whatsapp_media_mime_type?: string | null
          whatsapp_media_type?: string | null
          whatsapp_media_url?: string | null
          whatsapp_message?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "public_events_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "public_events_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      recurrence_rules: {
        Row: {
          by_monthday: number[]
          by_weekday: number[]
          count_limit: number | null
          created_at: string
          created_by: string | null
          ends_at: string | null
          frequency: string
          id: string
          interval_value: number
          starts_at: string | null
          timezone: string
          updated_at: string
        }
        Insert: {
          by_monthday?: number[]
          by_weekday?: number[]
          count_limit?: number | null
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          frequency: string
          id?: string
          interval_value?: number
          starts_at?: string | null
          timezone?: string
          updated_at?: string
        }
        Update: {
          by_monthday?: number[]
          by_weekday?: number[]
          count_limit?: number | null
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          frequency?: string
          id?: string
          interval_value?: number
          starts_at?: string | null
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
      tags: {
        Row: {
          color: string | null
          created_at: string
          id: string
          name: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          color?: string | null
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      task_activity_logs: {
        Row: {
          action: string
          actor_user_id: string | null
          created_at: string
          details: Json
          id: string
          task_id: string
        }
        Insert: {
          action: string
          actor_user_id?: string | null
          created_at?: string
          details?: Json
          id?: string
          task_id: string
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          created_at?: string
          details?: Json
          id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_activity_logs_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      task_assignees: {
        Row: {
          created_at: string
          id: string
          task_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          task_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          task_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_assignees_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      task_checklists: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          created_by: string | null
          id: string
          position: number
          task_id: string
          title: string
          updated_at: string
        }
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          position?: number
          task_id: string
          title: string
          updated_at?: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          position?: number
          task_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_checklists_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      task_comments: {
        Row: {
          author_id: string | null
          body: string
          created_at: string
          id: string
          task_id: string
        }
        Insert: {
          author_id?: string | null
          body: string
          created_at?: string
          id?: string
          task_id: string
        }
        Update: {
          author_id?: string | null
          body?: string
          created_at?: string
          id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_comments_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      task_kanban_columns: {
        Row: {
          color: string
          created_at: string
          created_by: string | null
          id: string
          name: string
          position: number
          system_key: string
          updated_at: string
        }
        Insert: {
          color?: string
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          position?: number
          system_key: string
          updated_at?: string
        }
        Update: {
          color?: string
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          position?: number
          system_key?: string
          updated_at?: string
        }
        Relationships: []
      }
      task_notification_dispatches: {
        Row: {
          created_at: string
          dispatch_key: string
          error: string | null
          id: string
          metadata: Json
          recipient_email: string | null
          recipient_whatsapp: string | null
          rule_id: string
          status: string
          task_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          dispatch_key: string
          error?: string | null
          id?: string
          metadata?: Json
          recipient_email?: string | null
          recipient_whatsapp?: string | null
          rule_id: string
          status?: string
          task_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          dispatch_key?: string
          error?: string | null
          id?: string
          metadata?: Json
          recipient_email?: string | null
          recipient_whatsapp?: string | null
          rule_id?: string
          status?: string
          task_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_notification_dispatches_rule_id_fkey"
            columns: ["rule_id"]
            isOneToOne: false
            referencedRelation: "task_notification_rules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_notification_dispatches_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      task_notification_rules: {
        Row: {
          active: boolean
          created_at: string
          created_by: string | null
          description: string | null
          email_template_id: string | null
          hours_before_due: number
          id: string
          name: string
          send_email: boolean
          send_whatsapp: boolean
          target_type: string
          trigger_type: string
          updated_at: string
          whatsapp_template_id: string | null
        }
        Insert: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          description?: string | null
          email_template_id?: string | null
          hours_before_due?: number
          id?: string
          name: string
          send_email?: boolean
          send_whatsapp?: boolean
          target_type?: string
          trigger_type: string
          updated_at?: string
          whatsapp_template_id?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          description?: string | null
          email_template_id?: string | null
          hours_before_due?: number
          id?: string
          name?: string
          send_email?: boolean
          send_whatsapp?: boolean
          target_type?: string
          trigger_type?: string
          updated_at?: string
          whatsapp_template_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "task_notification_rules_email_template_id_fkey"
            columns: ["email_template_id"]
            isOneToOne: false
            referencedRelation: "email_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "task_notification_rules_whatsapp_template_id_fkey"
            columns: ["whatsapp_template_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          calendar_event_id: string | null
          completed_at: string | null
          completed_by: string | null
          contact_id: string | null
          created_at: string
          created_by: string | null
          description: string | null
          due_at: string | null
          funnel_id: string | null
          id: string
          institution_id: string | null
          kanban_column_id: string | null
          metadata: Json
          origin: string
          priority: string
          project_id: string | null
          recurrence_rule_id: string | null
          reminder_at: string | null
          responsible_user_id: string | null
          source_contact_funnel_id: string | null
          source_rule_id: string | null
          source_run_key: string | null
          stage_id: string | null
          starts_at: string | null
          status: string
          title: string
          updated_at: string
          whatsapp_created_trigger_at: string | null
          whatsapp_enabled: boolean
          whatsapp_error: string | null
          whatsapp_last_error: string | null
          whatsapp_sent: boolean
          whatsapp_sent_at: string | null
          whatsapp_sent_before_end_at: string | null
          whatsapp_sent_created_at: string | null
        }
        Insert: {
          calendar_event_id?: string | null
          completed_at?: string | null
          completed_by?: string | null
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_at?: string | null
          funnel_id?: string | null
          id?: string
          institution_id?: string | null
          kanban_column_id?: string | null
          metadata?: Json
          origin?: string
          priority?: string
          project_id?: string | null
          recurrence_rule_id?: string | null
          reminder_at?: string | null
          responsible_user_id?: string | null
          source_contact_funnel_id?: string | null
          source_rule_id?: string | null
          source_run_key?: string | null
          stage_id?: string | null
          starts_at?: string | null
          status?: string
          title: string
          updated_at?: string
          whatsapp_created_trigger_at?: string | null
          whatsapp_enabled?: boolean
          whatsapp_error?: string | null
          whatsapp_last_error?: string | null
          whatsapp_sent?: boolean
          whatsapp_sent_at?: string | null
          whatsapp_sent_before_end_at?: string | null
          whatsapp_sent_created_at?: string | null
        }
        Update: {
          calendar_event_id?: string | null
          completed_at?: string | null
          completed_by?: string | null
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_at?: string | null
          funnel_id?: string | null
          id?: string
          institution_id?: string | null
          kanban_column_id?: string | null
          metadata?: Json
          origin?: string
          priority?: string
          project_id?: string | null
          recurrence_rule_id?: string | null
          reminder_at?: string | null
          responsible_user_id?: string | null
          source_contact_funnel_id?: string | null
          source_rule_id?: string | null
          source_run_key?: string | null
          stage_id?: string | null
          starts_at?: string | null
          status?: string
          title?: string
          updated_at?: string
          whatsapp_created_trigger_at?: string | null
          whatsapp_enabled?: boolean
          whatsapp_error?: string | null
          whatsapp_last_error?: string | null
          whatsapp_sent?: boolean
          whatsapp_sent_at?: string | null
          whatsapp_sent_before_end_at?: string | null
          whatsapp_sent_created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tasks_calendar_event_id_fkey"
            columns: ["calendar_event_id"]
            isOneToOne: false
            referencedRelation: "calendar_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_kanban_column_id_fkey"
            columns: ["kanban_column_id"]
            isOneToOne: false
            referencedRelation: "task_kanban_columns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_recurrence_rule_id_fkey"
            columns: ["recurrence_rule_id"]
            isOneToOne: false
            referencedRelation: "recurrence_rules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_source_contact_funnel_id_fkey"
            columns: ["source_contact_funnel_id"]
            isOneToOne: false
            referencedRelation: "contact_funnel"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_source_rule_id_fkey"
            columns: ["source_rule_id"]
            isOneToOne: false
            referencedRelation: "funnel_stage_automation_rules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "funnel_columns"
            referencedColumns: ["id"]
          },
        ]
      }
      user_access_overrides: {
        Row: {
          allowed_areas: string[]
          can_manage_users: boolean
          created_at: string
          id: string
          updated_at: string
          user_id: string
          visible_contact_fields: string[]
          visible_institution_fields: string[]
        }
        Insert: {
          allowed_areas?: string[]
          can_manage_users?: boolean
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
          visible_contact_fields?: string[]
          visible_institution_fields?: string[]
        }
        Update: {
          allowed_areas?: string[]
          can_manage_users?: boolean
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
          visible_contact_fields?: string[]
          visible_institution_fields?: string[]
        }
        Relationships: []
      }
      user_alerts: {
        Row: {
          contact_id: string | null
          created_at: string
          event_type: string
          funnel_id: string | null
          id: string
          message: string
          read_at: string | null
          recipient_user_id: string
          stage_id: string | null
          title: string
        }
        Insert: {
          contact_id?: string | null
          created_at?: string
          event_type: string
          funnel_id?: string | null
          id?: string
          message: string
          read_at?: string | null
          recipient_user_id: string
          stage_id?: string | null
          title: string
        }
        Update: {
          contact_id?: string | null
          created_at?: string
          event_type?: string
          funnel_id?: string | null
          id?: string
          message?: string
          read_at?: string | null
          recipient_user_id?: string
          stage_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_alerts_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_alerts_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_alerts_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "funnel_columns"
            referencedColumns: ["id"]
          },
        ]
      }
      user_calendar_preferences: {
        Row: {
          created_at: string
          daily_summary_enabled: boolean
          daily_summary_time: string | null
          default_view: string
          id: string
          summary_channel: string | null
          timezone: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          daily_summary_enabled?: boolean
          daily_summary_time?: string | null
          default_view?: string
          id?: string
          summary_channel?: string | null
          timezone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          daily_summary_enabled?: boolean
          daily_summary_time?: string | null
          default_view?: string
          id?: string
          summary_channel?: string | null
          timezone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      whatsapp_logs: {
        Row: {
          contact_id: string | null
          created_at: string
          error: string | null
          event_id: string | null
          id: string
          message_text: string | null
          recipient_phone: string
          sent_at: string | null
          status: string
          template_id: string | null
        }
        Insert: {
          contact_id?: string | null
          created_at?: string
          error?: string | null
          event_id?: string | null
          id?: string
          message_text?: string | null
          recipient_phone: string
          sent_at?: string | null
          status?: string
          template_id?: string | null
        }
        Update: {
          contact_id?: string | null
          created_at?: string
          error?: string | null
          event_id?: string | null
          id?: string
          message_text?: string | null
          recipient_phone?: string
          sent_at?: string | null
          status?: string
          template_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_logs_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_logs_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "public_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_logs_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_templates: {
        Row: {
          active: boolean
          body_text: string
          buttons: Json
          created_at: string
          delivery_type: string
          funnel_id: string | null
          id: string
          interactive_footer: string | null
          interactive_title: string | null
          is_default: boolean
          media_file_name: string | null
          media_mime_type: string | null
          media_type: string
          media_url: string | null
          name: string
          official_contact_company: string | null
          official_contact_email: string | null
          official_contact_name: string | null
          official_contact_phone: string | null
          official_contact_url: string | null
          project_id: string | null
          send_media_attachment: boolean
          send_official_contact: boolean
          stage_id: string | null
          updated_at: string
        }
        Insert: {
          active?: boolean
          body_text: string
          buttons?: Json
          created_at?: string
          delivery_type?: string
          funnel_id?: string | null
          id?: string
          interactive_footer?: string | null
          interactive_title?: string | null
          is_default?: boolean
          media_file_name?: string | null
          media_mime_type?: string | null
          media_type?: string
          media_url?: string | null
          name: string
          official_contact_company?: string | null
          official_contact_email?: string | null
          official_contact_name?: string | null
          official_contact_phone?: string | null
          official_contact_url?: string | null
          project_id?: string | null
          send_media_attachment?: boolean
          send_official_contact?: boolean
          stage_id?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          body_text?: string
          buttons?: Json
          created_at?: string
          delivery_type?: string
          funnel_id?: string | null
          id?: string
          interactive_footer?: string | null
          interactive_title?: string | null
          is_default?: boolean
          media_file_name?: string | null
          media_mime_type?: string | null
          media_type?: string
          media_url?: string | null
          name?: string
          official_contact_company?: string | null
          official_contact_email?: string | null
          official_contact_name?: string | null
          official_contact_phone?: string | null
          official_contact_url?: string | null
          project_id?: string | null
          send_media_attachment?: boolean
          send_official_contact?: boolean
          stage_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_templates_funnel_id_fkey"
            columns: ["funnel_id"]
            isOneToOne: false
            referencedRelation: "funnels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_templates_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_templates_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "funnel_columns"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_automation_tag_rules: {
        Args: {
          p_contact_id: string
          p_funnel_id: string
          p_is_new_entry: boolean
          p_stage_id: string
        }
        Returns: undefined
      }
      build_unique_public_event_slug: {
        Args: { p_event_id?: string; p_name: string }
        Returns: string
      }
      bulk_whatsapp_apply_job_result: {
        Args: {
          p_campaign_id: string
          p_error?: string
          p_job_id: string
          p_next_run_at?: string
          p_provider_message_id?: string
          p_rendered_text?: string
          p_status: string
          p_template_index?: number
        }
        Returns: {
          circuit_breaker_failure_threshold: number
          completed_at: string | null
          consecutive_failures: number
          created_at: string
          created_by: string | null
          failed_at: string | null
          failed_jobs: number
          funnel_id: string
          id: string
          last_error: string | null
          metadata: Json
          next_run_at: string
          pause_after_messages: number
          pause_duration_seconds: number
          paused_at: string | null
          pending_jobs: number
          rate_limit_per_minute: number
          sent_jobs: number
          sent_since_pause: number
          skipped_jobs: number
          started_at: string | null
          status: string
          templates: Json
          total_jobs: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "bulk_whatsapp_campaigns"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      bulk_whatsapp_claim_jobs: {
        Args: { p_limit?: number; p_worker_id: string }
        Returns: {
          attempts: number
          campaign_id: string
          campaign_sent_since_pause: number
          circuit_breaker_failure_threshold: number
          contact_email: string
          contact_funnel_id: string
          contact_id: string
          contact_name: string
          funnel_id: string
          funnel_name: string
          job_id: string
          pause_after_messages: number
          pause_duration_seconds: number
          rate_limit_per_minute: number
          recipient_phone: string
          stage_id: string
          stage_name: string
          templates: Json
        }[]
      }
      bulk_whatsapp_refresh_campaign_stats: {
        Args: { p_campaign_id: string }
        Returns: {
          circuit_breaker_failure_threshold: number
          completed_at: string | null
          consecutive_failures: number
          created_at: string
          created_by: string | null
          failed_at: string | null
          failed_jobs: number
          funnel_id: string
          id: string
          last_error: string | null
          metadata: Json
          next_run_at: string
          pause_after_messages: number
          pause_duration_seconds: number
          paused_at: string | null
          pending_jobs: number
          rate_limit_per_minute: number
          sent_jobs: number
          sent_since_pause: number
          skipped_jobs: number
          started_at: string | null
          status: string
          templates: Json
          total_jobs: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "bulk_whatsapp_campaigns"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      can_manage_users: { Args: { _user_id: string }; Returns: boolean }
      close_public_event: {
        Args: { p_event_id: string }
        Returns: {
          active: boolean
          already_registered_message: string | null
          background_color: string | null
          banner_url: string | null
          closed_at: string | null
          closed_by: string | null
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          event_date: string | null
          event_description: string | null
          event_subtitle: string | null
          event_time: string | null
          event_title: string | null
          funnel_id: string
          id: string
          location_address: string | null
          location_name: string | null
          name: string
          not_found_message: string | null
          reminder_1d_enabled: boolean
          reminder_1d_media_enabled: boolean
          reminder_1d_media_file_name: string | null
          reminder_1d_media_mime_type: string | null
          reminder_1d_media_type: string | null
          reminder_1d_media_url: string | null
          reminder_1d_message: string | null
          reminder_1h_enabled: boolean
          reminder_1h_media_enabled: boolean
          reminder_1h_media_file_name: string | null
          reminder_1h_media_mime_type: string | null
          reminder_1h_media_type: string | null
          reminder_1h_media_url: string | null
          reminder_1h_message: string | null
          slug: string
          status: string
          success_message: string | null
          tag_id: string
          updated_at: string
          whatsapp_enabled: boolean
          whatsapp_media_enabled: boolean
          whatsapp_media_file_name: string | null
          whatsapp_media_mime_type: string | null
          whatsapp_media_type: string | null
          whatsapp_media_url: string | null
          whatsapp_message: string | null
        }
        SetofOptions: {
          from: "*"
          to: "public_events"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_funnel_alerts: {
        Args: {
          p_contact_id: string
          p_contact_name: string
          p_event_type: string
          p_from_stage_name?: string
          p_funnel_id: string
          p_stage_id: string
          p_stage_name: string
        }
        Returns: undefined
      }
      find_or_create_public_institution: {
        Args: {
          p_address?: string
          p_city?: string
          p_members_count?: number
          p_name: string
          p_neighborhood?: string
          p_state?: string
          p_type?: string
          p_zip_code?: string
        }
        Returns: {
          city: string
          id: string
          name: string
          neighborhood: string
          type: string
        }[]
      }
      get_public_checkin_config: {
        Args: { p_slug: string }
        Returns: {
          allow_quick_signup: boolean
          background_color: string
          funnel_id: string
          funnel_name: string
          headline: string
          instruction_text: string
          logo_url: string
          not_found_message: string
          slug: string
          success_message: string
          target_column_id: string
        }[]
      }
      get_public_dashboard_metrics: { Args: never; Returns: Json }
      get_public_event_config: {
        Args: { p_slug: string }
        Returns: {
          active: boolean
          already_registered_message: string
          background_color: string
          banner_url: string
          button_color: string
          event_date: string
          event_description: string
          event_id: string
          event_name: string
          event_slug: string
          event_subtitle: string
          event_time: string
          event_title: string
          funnel_id: string
          funnel_name: string
          funnel_slug: string
          headline: string
          location_address: string
          location_name: string
          logo_url: string
          not_found_message: string
          status: string
          subtitle: string
          success_message: string
        }[]
      }
      get_public_execution_today_metrics: { Args: never; Returns: Json }
      get_public_execution_today_summary: { Args: never; Returns: Json }
      get_public_funnel_columns: {
        Args: { p_funnel_id: string }
        Returns: {
          id: string
          name: string
          position: number
        }[]
      }
      get_public_funnel_config: {
        Args: { p_slug: string }
        Returns: {
          id: string
          meta_pixel_code: string
          name: string
          optional_fields: Json
          public_background_color: string
          public_button_color: string
          public_button_text: string
          public_headline: string
          public_institutional_text: string
          public_logo_url: string
          public_subtitle: string
          public_success_button_text: string
          public_success_message: string
          public_success_redirect_url: string
          required_fields: Json
          slug: string
        }[]
      }
      get_public_tasks_board: { Args: never; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: { _user_id?: string }; Returns: boolean }
      perform_event_checkin: {
        Args: {
          p_allow_signup_link?: boolean
          p_normalized_phone: string
          p_phone_input: string
          p_signup_contact_id?: string
          p_slug: string
          p_source?: string
          p_user_agent?: string
        }
        Returns: {
          allow_quick_signup: boolean
          checkin_log_id: string
          contact_email: string
          contact_funnel_id: string
          contact_id: string
          contact_name: string
          contact_phone: string
          from_column_id: string
          funnel_id: string
          funnel_name: string
          message: string
          movement_id: string
          not_found_message: string
          project_id: string
          project_name: string
          status: string
          success_message: string
          target_column_id: string
          target_stage_name: string
        }[]
      }
      perform_public_event_registration: {
        Args: {
          p_allow_signup_link?: boolean
          p_event_slug: string
          p_normalized_phone: string
          p_phone_input: string
          p_signup_contact_id?: string
          p_source?: string
          p_user_agent?: string
        }
        Returns: {
          contact_id: string
          event_id: string
          event_name: string
          event_slug: string
          funnel_id: string
          funnel_slug: string
          message: string
          moved: boolean
          movement_reason: string
          registration_id: string
          status: string
        }[]
      }
      permanently_delete_public_event: {
        Args: { p_event_id: string }
        Returns: undefined
      }
      purge_automation_logs: { Args: { p_log_type: string }; Returns: number }
      record_lgpd_consent: {
        Args: {
          p_acceptance_text: string
          p_contact_id: string
          p_entity_id: string
          p_entity_type: string
          p_form_url: string
          p_ip_address: string
          p_policy_url: string
          p_policy_version: string
          p_source: string
          p_user_agent: string
        }
        Returns: string
      }
      reopen_public_event: {
        Args: { p_event_id: string }
        Returns: {
          active: boolean
          already_registered_message: string | null
          background_color: string | null
          banner_url: string | null
          closed_at: string | null
          closed_by: string | null
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          event_date: string | null
          event_description: string | null
          event_subtitle: string | null
          event_time: string | null
          event_title: string | null
          funnel_id: string
          id: string
          location_address: string | null
          location_name: string | null
          name: string
          not_found_message: string | null
          reminder_1d_enabled: boolean
          reminder_1d_media_enabled: boolean
          reminder_1d_media_file_name: string | null
          reminder_1d_media_mime_type: string | null
          reminder_1d_media_type: string | null
          reminder_1d_media_url: string | null
          reminder_1d_message: string | null
          reminder_1h_enabled: boolean
          reminder_1h_media_enabled: boolean
          reminder_1h_media_file_name: string | null
          reminder_1h_media_mime_type: string | null
          reminder_1h_media_type: string | null
          reminder_1h_media_url: string | null
          reminder_1h_message: string | null
          slug: string
          status: string
          success_message: string | null
          tag_id: string
          updated_at: string
          whatsapp_enabled: boolean
          whatsapp_media_enabled: boolean
          whatsapp_media_file_name: string | null
          whatsapp_media_mime_type: string | null
          whatsapp_media_type: string | null
          whatsapp_media_url: string | null
          whatsapp_message: string | null
        }
        SetofOptions: {
          from: "*"
          to: "public_events"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      restore_public_event: {
        Args: { p_event_id: string }
        Returns: {
          active: boolean
          already_registered_message: string | null
          background_color: string | null
          banner_url: string | null
          closed_at: string | null
          closed_by: string | null
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          event_date: string | null
          event_description: string | null
          event_subtitle: string | null
          event_time: string | null
          event_title: string | null
          funnel_id: string
          id: string
          location_address: string | null
          location_name: string | null
          name: string
          not_found_message: string | null
          reminder_1d_enabled: boolean
          reminder_1d_media_enabled: boolean
          reminder_1d_media_file_name: string | null
          reminder_1d_media_mime_type: string | null
          reminder_1d_media_type: string | null
          reminder_1d_media_url: string | null
          reminder_1d_message: string | null
          reminder_1h_enabled: boolean
          reminder_1h_media_enabled: boolean
          reminder_1h_media_file_name: string | null
          reminder_1h_media_mime_type: string | null
          reminder_1h_media_type: string | null
          reminder_1h_media_url: string | null
          reminder_1h_message: string | null
          slug: string
          status: string
          success_message: string | null
          tag_id: string
          updated_at: string
          whatsapp_enabled: boolean
          whatsapp_media_enabled: boolean
          whatsapp_media_file_name: string | null
          whatsapp_media_mime_type: string | null
          whatsapp_media_type: string | null
          whatsapp_media_url: string | null
          whatsapp_message: string | null
        }
        SetofOptions: {
          from: "*"
          to: "public_events"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      slugify_public_event_name: { Args: { p_value: string }; Returns: string }
      soft_delete_public_event: {
        Args: { p_event_id: string }
        Returns: {
          active: boolean
          already_registered_message: string | null
          background_color: string | null
          banner_url: string | null
          closed_at: string | null
          closed_by: string | null
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          event_date: string | null
          event_description: string | null
          event_subtitle: string | null
          event_time: string | null
          event_title: string | null
          funnel_id: string
          id: string
          location_address: string | null
          location_name: string | null
          name: string
          not_found_message: string | null
          reminder_1d_enabled: boolean
          reminder_1d_media_enabled: boolean
          reminder_1d_media_file_name: string | null
          reminder_1d_media_mime_type: string | null
          reminder_1d_media_type: string | null
          reminder_1d_media_url: string | null
          reminder_1d_message: string | null
          reminder_1h_enabled: boolean
          reminder_1h_media_enabled: boolean
          reminder_1h_media_file_name: string | null
          reminder_1h_media_mime_type: string | null
          reminder_1h_media_type: string | null
          reminder_1h_media_url: string | null
          reminder_1h_message: string | null
          slug: string
          status: string
          success_message: string | null
          tag_id: string
          updated_at: string
          whatsapp_enabled: boolean
          whatsapp_media_enabled: boolean
          whatsapp_media_file_name: string | null
          whatsapp_media_mime_type: string | null
          whatsapp_media_type: string | null
          whatsapp_media_url: string | null
          whatsapp_message: string | null
        }
        SetofOptions: {
          from: "*"
          to: "public_events"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      submit_public_event_feedback: {
        Args: {
          p_comment?: string
          p_event_slug: string
          p_normalized_phone: string
          p_phone_input: string
          p_rating: number
          p_user_agent?: string
        }
        Returns: {
          event_id: string
          feedback_id: string
          message: string
          status: string
        }[]
      }
      upsert_public_event: {
        Args: {
          p_active?: boolean
          p_already_registered_message?: string
          p_background_color?: string
          p_banner_url?: string
          p_event_date?: string
          p_event_description?: string
          p_event_id?: string
          p_event_subtitle?: string
          p_event_time?: string
          p_event_title?: string
          p_funnel_id: string
          p_location_address?: string
          p_location_name?: string
          p_name: string
          p_not_found_message?: string
          p_reminder_1d_enabled?: boolean
          p_reminder_1d_media_enabled?: boolean
          p_reminder_1d_media_file_name?: string
          p_reminder_1d_media_mime_type?: string
          p_reminder_1d_media_type?: string
          p_reminder_1d_media_url?: string
          p_reminder_1d_message?: string
          p_reminder_1h_enabled?: boolean
          p_reminder_1h_media_enabled?: boolean
          p_reminder_1h_media_file_name?: string
          p_reminder_1h_media_mime_type?: string
          p_reminder_1h_media_type?: string
          p_reminder_1h_media_url?: string
          p_reminder_1h_message?: string
          p_success_message?: string
          p_whatsapp_enabled?: boolean
          p_whatsapp_media_enabled?: boolean
          p_whatsapp_media_file_name?: string
          p_whatsapp_media_mime_type?: string
          p_whatsapp_media_type?: string
          p_whatsapp_media_url?: string
          p_whatsapp_message?: string
        }
        Returns: {
          id: string
          slug: string
          tag_id: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
      interaction_type: "ligacao" | "visita" | "evento" | "reuniao" | "mensagem"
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
      app_role: ["admin", "user"],
      interaction_type: ["ligacao", "visita", "evento", "reuniao", "mensagem"],
    },
  },
} as const

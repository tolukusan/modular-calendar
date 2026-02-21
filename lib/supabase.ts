import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      events: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          color: string
          recurrence_type: 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly'
          recurrence_end_date: string | null
          duration_minutes: number
          tags: string[]
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['events']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['events']['Insert']>
      }
      event_instances: {
        Row: {
          id: string
          event_id: string
          user_id: string
          scheduled_date: string
          scheduled_time: string
          status: 'active' | 'stashed' | 'completed'
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['event_instances']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['event_instances']['Insert']>
      }
      reservoir_items: {
        Row: {
          id: string
          event_instance_id: string
          user_id: string
          original_date: string
          notes: string | null
          stashed_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['reservoir_items']['Row'], 'id' | 'stashed_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['reservoir_items']['Insert']>
      }
    }
  }
}

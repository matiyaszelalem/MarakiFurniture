/**
 * Lightweight Database type describing the tables the app uses.
 *
 * This is a hand-maintained subset (rather than auto-generated) to avoid adding
 * the Supabase CLI as a build dependency. Keep it in sync with the migrations
 * in /supabase/migrations.
 */
export type Json = string | number | boolean | null | Json[] | { [key: string]: Json }

export interface Database {
  public: {
    Tables: {
      products: {
        Row: {
          id: number
          product_key: string | null
          name_en: string | null
          name_am: string | null
          category: string | null
          material: string | null
          price_val: number | null
          price_display: string | null
          rating: number | null
          in_stock: boolean | null
          gradient: string | null
          sku: string | null
          cost_val: number | null
          stock_quantity: number | null
          low_stock_threshold: number | null
          image_url: string | null
          description_en: string | null
          description_am: string | null
        }
        Insert: {
          id?: number
          product_key?: string | null
          name_en?: string | null
          name_am?: string | null
          category?: string | null
          material?: string | null
          price_val?: number | null
          price_display?: string | null
          rating?: number | null
          in_stock?: boolean | null
          gradient?: string | null
          sku?: string | null
          cost_val?: number | null
          stock_quantity?: number | null
          low_stock_threshold?: number | null
          image_url?: string | null
          description_en?: string | null
          description_am?: string | null
        }
        Update: Partial<Database['public']['Tables']['products']['Insert']>
      }
      testimonials: {
        Row: {
          id: number
          name_en: string | null
          name_am: string | null
          role_key: string | null
          quote_key: string | null
          initials: string | null
        }
        Insert: {
          id?: number
          name_en?: string | null
          name_am?: string | null
          role_key?: string | null
          quote_key?: string | null
          initials?: string | null
        }
        Update: Partial<Database['public']['Tables']['testimonials']['Insert']>
      }
      companies: {
        Row: { id: number; name: string | null }
        Insert: { id?: number; name?: string | null }
        Update: Partial<Database['public']['Tables']['companies']['Insert']>
      }
      categories: {
        Row: {
          id: number
          name_en: string
          name_am: string | null
          sort_order: number
        }
        Insert: {
          id?: number
          name_en: string
          name_am?: string | null
          sort_order?: number
        }
        Update: Partial<Database['public']['Tables']['categories']['Insert']>
      }
      materials: {
        Row: {
          id: number
          name_en: string
          name_am: string | null
          sort_order: number
        }
        Insert: {
          id?: number
          name_en: string
          name_am?: string | null
          sort_order?: number
        }
        Update: Partial<Database['public']['Tables']['materials']['Insert']>
      }
      orders: {
        Row: {
          id: number
          order_number: string
          customer_name: string
          customer_email: string
          customer_phone: string | null
          shipping_address: string
          notes: string | null
          status:
            | 'pending'
            | 'confirmed'
            | 'processing'
            | 'shipped'
            | 'delivered'
            | 'cancelled'
          payment_status: 'unpaid' | 'paid' | 'refunded'
          subtotal: number
          created_at: string
        }
        Insert: {
          id?: number
          order_number: string
          customer_name: string
          customer_email: string
          customer_phone?: string | null
          shipping_address: string
          notes?: string | null
          status?:
            | 'pending'
            | 'confirmed'
            | 'processing'
            | 'shipped'
            | 'delivered'
            | 'cancelled'
          payment_status?: 'unpaid' | 'paid' | 'refunded'
          subtotal?: number
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['orders']['Insert']>
      }
      order_items: {
        Row: {
          id: number
          order_id: number
          product_id: number | null
          product_name: string
          unit_price: number
          quantity: number
        }
        Insert: {
          id?: number
          order_id: number
          product_id?: number | null
          product_name: string
          unit_price?: number
          quantity?: number
        }
        Update: Partial<Database['public']['Tables']['order_items']['Insert']>
      }
      expenses: {
        Row: {
          id: number
          title: string
          amount: number
          category: string
          expense_date: string
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: number
          title: string
          amount?: number
          category?: string
          expense_date?: string
          notes?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['expenses']['Insert']>
      }
      messages: {
        Row: {
          id: number
          name: string
          email: string
          phone: string | null
          subject: string
          message: string
          is_read: boolean
          created_at: string
        }
        Insert: {
          id?: number
          name: string
          email: string
          phone?: string | null
          subject: string
          message: string
          is_read?: boolean
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['messages']['Insert']>
      }
      profiles: {
        Row: {
          id: string
          email: string | null
          role: 'admin' | 'member'
          created_at: string
        }
        Insert: {
          id: string
          email?: string | null
          role?: 'admin' | 'member'
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
      }
    }
    Views: Record<string, never>
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean }
    }
    Enums: { user_role: 'admin' | 'member' }
  }
}

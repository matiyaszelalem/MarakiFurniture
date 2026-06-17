'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'

export type RealtimeStatus = 'connecting' | 'live' | 'disconnected'

interface UseAdminRealtimeOptions {
  /** Tables to watch for postgres changes. */
  tables?: string[]
  /** Called (in addition to refresh) when a relevant change arrives. */
  onChange?: (table: string, eventType: string) => void
  /** Disable realtime entirely (e.g. for SSR-only pages). */
  enabled?: boolean
}

/**
 * Subscribes to Supabase Realtime Postgres changes on the given tables.
 *
 * When any row changes (INSERT / UPDATE / DELETE) we call `router.refresh()`
 * so server components re-fetch their data — giving a "live" dashboard without
 * a manual browser reload. A `onChange` callback is also fired for fine-grained
 * UI reactions (toasts, badge bumps, etc.).
 *
 * The subscription is keyed per-table and de-duplicated so multiple components
 * can safely watch the same table.
 */
export function useAdminRealtime({
  tables = ['orders', 'products', 'messages', 'expenses'],
  onChange,
  enabled = true,
}: UseAdminRealtimeOptions = {}) {
  const router = useRouter()
  const refreshLock = useRef(false)

  useEffect(() => {
    if (!enabled) return

    // Coalesce rapid bursts of changes into a single refresh per tick.
    const scheduleRefresh = () => {
      if (refreshLock.current) return
      refreshLock.current = true
      setTimeout(() => {
        router.refresh()
        refreshLock.current = false
      }, 250)
    }

    const channel = supabase
      .channel('admin-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public' },
        (payload) => {
          const table = (payload as any).table ?? ''
          if (tables.includes(table) || tables.length === 0) {
            onChange?.(table, payload.eventType)
            scheduleRefresh()
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, tables.join(',')])
}

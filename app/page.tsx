'use client'

import React, { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { CalendarProvider } from '@/lib/calendar-context'
import { CalendarLayout } from '@/components/calendar/calendar-layout'
import { AuthPage } from '@/components/auth/auth-page'

export default function Home() {
  const [isLoading, setIsLoading] = useState(true)
  const [session, setSession] = useState(null)

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setSession(session)
      setIsLoading(false)
    }

    checkAuth()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => {
      subscription?.unsubscribe()
    }
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    )
  }

  if (!session) {
    return <AuthPage />
  }

  return (
    <CalendarProvider>
      <CalendarLayout />
    </CalendarProvider>
  )
}

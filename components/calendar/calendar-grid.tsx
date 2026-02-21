'use client'

import React from 'react'
import { useCalendar } from '@/lib/calendar-context'
import { CalendarMonthView } from './calendar-month-view'
import { CalendarWeekView } from './calendar-week-view'

export function CalendarGrid() {
  const { viewMode } = useCalendar()

  return (
    <div className="h-full w-full">
      {viewMode === 'month' && <CalendarMonthView />}
      {viewMode === 'week' && <CalendarWeekView />}
    </div>
  )
}

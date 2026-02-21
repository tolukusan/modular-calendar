'use client'

import React from 'react'
import { useCalendar } from '@/lib/calendar-context'
import { addDays, format } from 'date-fns'
import { formatDateForDB, getWeekRange } from '@/lib/date-utils'
import { EventCard } from './event-card'
import { cn } from '@/lib/utils'

export function CalendarWeekView() {
  const { selectedDate, instances, events, getInstancesForDateRange } = useCalendar()

  const { start: weekStart, end: weekEnd } = getWeekRange(new Date(selectedDate))
  const weekInstances = getInstancesForDateRange(weekStart, weekEnd)

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  return (
    <div className="h-full flex flex-col">
      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1 bg-background p-4 border-b border-border">
        {days.map((day) => {
          const dateStr = formatDateForDB(day)
          const isToday = dateStr === formatDateForDB(new Date())

          return (
            <div
              key={day.toISOString()}
              className={cn(
                'text-center py-2 rounded-lg',
                isToday ? 'bg-primary/10 border border-primary' : 'border border-transparent'
              )}
            >
              <div className="text-xs font-semibold text-muted-foreground">
                {format(day, 'EEE')}
              </div>
              <div className={cn(
                'text-lg font-bold mt-1',
                isToday && 'text-primary'
              )}>
                {format(day, 'd')}
              </div>
            </div>
          )
        })}
      </div>

      {/* Week grid */}
      <div className="flex-1 grid grid-cols-7 gap-1 bg-background p-4 overflow-hidden">
        {days.map((day) => {
          const dateStr = formatDateForDB(day)
          const dayInstances = weekInstances.filter((i) => i.scheduled_date === dateStr)
          const isToday = dateStr === formatDateForDB(new Date())

          return (
            <div
              key={day.toISOString()}
              className={cn(
                'rounded-lg border border-border p-2 overflow-y-auto',
                isToday ? 'bg-primary/10 border-primary' : 'bg-card hover:bg-muted/50'
              )}
            >
              <div className="space-y-1">
                {dayInstances.map((instance) => {
                  const event = events.find((e) => e.id === instance.event_id)
                  if (!event) return null

                  return (
                    <EventCard
                      key={instance.id}
                      instance={instance}
                      event={event}
                    />
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

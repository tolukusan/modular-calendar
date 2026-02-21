'use client'

import React from 'react'
import { useCalendar } from '@/lib/calendar-context'
import { getDaysInMonth, format, startOfMonth, getDay } from 'date-fns'
import { formatDateForDB, getMonthRange } from '@/lib/date-utils'
import { EventCard } from './event-card'
import { cn } from '@/lib/utils'

export function CalendarMonthView() {
  const { selectedDate, instances, events, getInstancesForDateRange } = useCalendar()

  const daysInMonth = getDaysInMonth(selectedDate)
  const firstDay = getDay(startOfMonth(selectedDate))
  const { start: rangeStart, end: rangeEnd } = getMonthRange(selectedDate)

  // Get all instances for this month
  const monthInstances = getInstancesForDateRange(rangeStart, rangeEnd)

  // Create array of days (including empty slots for previous month)
  const days = Array.from({ length: 42 }, (_, i) => {
    const dayNumber = i - firstDay + 1
    if (dayNumber < 1 || dayNumber > daysInMonth) {
      return null
    }
    return dayNumber
  })

  return (
    <div className="h-full flex flex-col">
      {/* Day headers */}
      <div className="grid grid-cols-7 gap-0.5 sm:gap-1 bg-background p-2 sm:p-4 border-b border-border">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div
            key={day}
            className="text-center font-semibold text-xs sm:text-sm text-muted-foreground py-1 sm:py-2"
          >
            <span className="hidden sm:inline">{day}</span>
            <span className="sm:hidden">{day.substring(0, 1)}</span>
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="flex-1 grid grid-cols-7 gap-0.5 sm:gap-1 bg-background p-2 sm:p-4 overflow-hidden">
        {days.map((dayNumber, idx) => {
          if (!dayNumber) {
            return (
              <div
                key={`empty-${idx}`}
                className="bg-muted/30 rounded-lg"
              />
            )
          }

          const date = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), dayNumber)
          const dateStr = formatDateForDB(date)
          const dayInstances = monthInstances.filter((i) => i.scheduled_date === dateStr)

          const isToday =
            dateStr ===
            formatDateForDB(new Date())

          return (
            <div
              key={dayNumber}
              className={cn(
                'rounded border border-border p-1 sm:p-2 overflow-y-auto text-xs sm:text-sm h-20 sm:h-32',
                isToday ? 'bg-primary/10 border-primary' : 'bg-card hover:bg-muted/50'
              )}
            >
              <div className="font-semibold mb-1 text-xs sm:text-sm">{dayNumber}</div>
              <div className="space-y-0.5 sm:space-y-1 text-xs">
                {dayInstances.slice(0, 3).map((instance) => {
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
                {dayInstances.length > 3 && (
                  <div className="text-xs text-muted-foreground px-1">
                    +{dayInstances.length - 3} more
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

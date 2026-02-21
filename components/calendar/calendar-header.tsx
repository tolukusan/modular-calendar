'use client'

import React from 'react'
import { useCalendar } from '@/lib/calendar-context'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Plus, Menu } from 'lucide-react'
import { format, addMonths, subMonths } from 'date-fns'

interface CalendarHeaderProps {
  onAddEvent: () => void
  onToggleReservoir: () => void
}

export function CalendarHeader({ onAddEvent, onToggleReservoir }: CalendarHeaderProps) {
  const { selectedDate, setSelectedDate, viewMode, setViewMode } = useCalendar()

  return (
    <header className="border-b border-border bg-background px-6 py-4">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Navigation */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedDate(subMonths(selectedDate, 1))}
            className="h-9 w-9 p-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-lg font-semibold min-w-48 text-center">
            {format(selectedDate, 'MMMM yyyy')}
          </h1>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedDate(addMonths(selectedDate, 1))}
            className="h-9 w-9 p-0"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex gap-1 bg-muted p-1 rounded-md">
            <Button
              variant={viewMode === 'month' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('month')}
            >
              Month
            </Button>
            <Button
              variant={viewMode === 'week' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('week')}
            >
              Week
            </Button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={onAddEvent}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Event</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onToggleReservoir}
            className="lg:hidden gap-2"
          >
            <Menu className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  )
}

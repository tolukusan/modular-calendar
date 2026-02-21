'use client'

import React, { useState } from 'react'
import { useCalendar } from '@/lib/calendar-context'
import { CalendarHeader } from './calendar-header'
import { CalendarGrid } from './calendar-grid'
import { Reservoir } from './reservoir'
import { EventModal } from './event-modal'

export function CalendarLayout() {
  const { viewMode } = useCalendar()
  const [showEventModal, setShowEventModal] = useState(false)
  const [showReservoir, setShowReservoir] = useState(false)

  return (
    <div className="flex h-screen bg-background">
      {/* Main Calendar */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <CalendarHeader
          onAddEvent={() => setShowEventModal(true)}
          onToggleReservoir={() => setShowReservoir(!showReservoir)}
        />
        <div className="flex-1 overflow-auto">
          <CalendarGrid />
        </div>
      </div>

      {/* Reservoir Sidebar (Desktop) */}
      {!showReservoir && (
        <div className="hidden lg:flex lg:w-80 lg:border-l lg:border-border lg:flex-col lg:bg-muted">
          <Reservoir />
        </div>
      )}

      {/* Modals */}
      {showEventModal && <EventModal onClose={() => setShowEventModal(false)} />}

      {/* Reservoir Drawer (Mobile) */}
      {showReservoir && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowReservoir(false)} />
          <div className="absolute bottom-0 left-0 right-0 max-h-[80vh] bg-background rounded-t-lg shadow-lg overflow-y-auto">
            <Reservoir onClose={() => setShowReservoir(false)} />
          </div>
        </div>
      )}
    </div>
  )
}

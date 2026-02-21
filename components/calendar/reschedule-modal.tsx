'use client'

import React, { useState } from 'react'
import { useCalendar } from '@/lib/calendar-context'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { X } from 'lucide-react'
import { format, addDays } from 'date-fns'

interface RescheduleModalProps {
  reservoirId: string
  onClose: () => void
}

export function RescheduleModal({ reservoirId, onClose }: RescheduleModalProps) {
  const { unstashItem, reservoirItems } = useCalendar()
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedTime, setSelectedTime] = useState('09:00')
  const [isLoading, setIsLoading] = useState(false)

  const reservoirItem = reservoirItems.find((r) => r.id === reservoirId)

  const handleReschedule = async () => {
    if (!selectedDate) return

    setIsLoading(true)
    try {
      await unstashItem(reservoirId, selectedDate, selectedTime)
      onClose()
    } finally {
      setIsLoading(false)
    }
  }

  // Generate next 30 days for quick selection
  const nextDays = Array.from({ length: 30 }, (_, i) => addDays(new Date(), i))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <Card className="w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-background">
          <h2 className="text-lg font-semibold">Reschedule Task</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-muted rounded-md transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Time Selection */}
          <div>
            <label className="block text-sm font-medium mb-2">Time</label>
            <input
              type="time"
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Date Selection */}
          <div>
            <label className="block text-sm font-medium mb-3">Select Date</label>
            <div className="grid grid-cols-7 gap-2 max-h-64 overflow-y-auto">
              {nextDays.map((date) => {
                const isSelected =
                  selectedDate &&
                  date.toDateString() === selectedDate.toDateString()

                return (
                  <button
                    key={date.toISOString()}
                    onClick={() => setSelectedDate(date)}
                    className={`
                      p-2 rounded text-sm font-medium transition-all
                      ${
                        isSelected
                          ? 'bg-primary text-primary-foreground'
                          : 'border border-border hover:bg-muted'
                      }
                    `}
                  >
                    <div className="text-xs text-muted-foreground">
                      {format(date, 'EEE')}
                    </div>
                    <div>{format(date, 'd')}</div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleReschedule}
              disabled={!selectedDate || isLoading}
              className="flex-1"
            >
              {isLoading ? 'Rescheduling...' : 'Reschedule'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}

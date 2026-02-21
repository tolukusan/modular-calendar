'use client'

import React, { useState } from 'react'
import { useCalendar } from '@/lib/calendar-context'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronUp, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { RescheduleModal } from './reschedule-modal'

interface ReservoirProps {
  onClose?: () => void
}

export function Reservoir({ onClose }: ReservoirProps) {
  const { reservoirItems, events, instances } = useCalendar()
  const [expandedItems, setExpandedItems] = useState<string[]>([])
  const [reschedulingId, setReschedulingId] = useState<string | null>(null)

  const toggleExpanded = (id: string) => {
    setExpandedItems((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  if (reservoirItems.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-4 text-center text-muted-foreground">
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4"
          >
            <ChevronUp className="h-5 w-5" />
          </button>
        )}
        <div>
          <p className="font-medium">Reservoir Empty</p>
          <p className="text-sm mt-1">Unplug events to store them here</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {onClose && (
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="font-semibold">Reservoir</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-muted rounded"
          >
            <ChevronUp className="h-5 w-5" />
          </button>
        </div>
      )}

      {!onClose && (
        <div className="p-4 border-b border-border">
          <h2 className="font-semibold">Reservoir ({reservoirItems.length})</h2>
        </div>
      )}

      <div className="flex-1 overflow-y-auto space-y-2 p-4">
        {reservoirItems.map((item) => {
          const instance = instances.find((i) => i.id === item.event_instance_id)
          const event = instance ? events.find((e) => e.id === instance.event_id) : null
          const isExpanded = expandedItems.includes(item.id)

          if (!event || !instance) return null

          return (
            <Card
              key={item.id}
              className="overflow-hidden"
            >
              <button
                onClick={() => toggleExpanded(item.id)}
                className="w-full p-3 text-left hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{event.title}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Originally: {new Date(item.original_date).toLocaleDateString()}
                    </div>
                  </div>
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0 mt-1"
                    style={{ backgroundColor: event.color || '#3b82f6' }}
                  />
                </div>
              </button>

              {isExpanded && (
                <div className="border-t border-border bg-muted/30 p-3 space-y-3">
                  {item.notes && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Notes</p>
                      <p className="text-sm">{item.notes}</p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 text-xs"
                      onClick={() => setReschedulingId(item.id)}
                    >
                      Reschedule
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="flex-shrink-0"
                      onClick={() => console.log('Delete:', item.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          )
        })}
      </div>

      {/* Reschedule Modal */}
      {reschedulingId && (
        <RescheduleModal
          reservoirId={reschedulingId}
          onClose={() => setReschedulingId(null)}
        />
      )}
    </div>
  )
}

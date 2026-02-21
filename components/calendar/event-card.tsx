'use client'

import React, { useState } from 'react'
import { useCalendar, type Event, type EventInstance } from '@/lib/calendar-context'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface EventCardProps {
  event: Event
  instance: EventInstance
}

export function EventCard({ event, instance }: EventCardProps) {
  const { stashInstance } = useCalendar()
  const [isHovering, setIsHovering] = useState(false)
  const [isStashing, setIsStashing] = useState(false)

  const handleUnplug = async () => {
    setIsStashing(true)
    await stashInstance(instance.id)
    setIsStashing(false)
  }

  const isCompleted = instance.status === 'completed'

  return (
    <div
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      className={cn(
        'relative p-2 rounded bg-opacity-90 text-white text-xs truncate cursor-pointer',
        'hover:bg-opacity-100 transition-all group',
        'select-none border-l-2',
        isCompleted && 'opacity-60 line-through'
      )}
      style={{
        backgroundColor: event.color || '#3b82f6',
        borderLeftColor: isCompleted ? '#888' : event.color || '#3b82f6',
      }}
    >
      <div className="flex items-start justify-between gap-1">
        <div className="flex-1 truncate">
          <div className="font-medium truncate">{event.title}</div>
          {instance.scheduled_time && (
            <div className="text-xs opacity-75 truncate">{instance.scheduled_time}</div>
          )}
        </div>

        {isHovering && !isCompleted && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              handleUnplug()
            }}
            disabled={isStashing}
            className={cn(
              'flex-shrink-0 p-1 rounded hover:bg-black/20 transition-colors',
              isStashing && 'opacity-50 cursor-not-allowed'
            )}
            title="Unplug and move to reservoir"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>
    </div>
  )
}

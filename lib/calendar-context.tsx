'use client'

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { supabase, type Database } from './supabase'
import { generateRecurrenceInstances, formatDateForDB } from './date-utils'

export type Event = Database['public']['Tables']['events']['Row']
export type EventInstance = Database['public']['Tables']['event_instances']['Row']
export type ReservoirItem = Database['public']['Tables']['reservoir_items']['Row']

export interface CalendarContextType {
  // Events
  events: Event[]
  createEvent: (event: Database['public']['Tables']['events']['Insert']) => Promise<Event | null>
  updateEvent: (id: string, updates: Database['public']['Tables']['events']['Update']) => Promise<void>
  deleteEvent: (id: string) => Promise<void>

  // Event Instances
  instances: EventInstance[]
  getInstancesForDateRange: (start: Date, end: Date) => EventInstance[]

  // Reservoir
  reservoirItems: ReservoirItem[]
  stashInstance: (instanceId: string, notes?: string) => Promise<void>
  unstashItem: (reservoirId: string, newDate: Date, newTime: string) => Promise<void>
  completeInstance: (instanceId: string) => Promise<void>

  // UI State
  selectedDate: Date
  setSelectedDate: (date: Date) => void
  viewMode: 'month' | 'week'
  setViewMode: (mode: 'month' | 'week') => void
  isLoading: boolean
}

const CalendarContext = createContext<CalendarContextType | undefined>(undefined)

export function CalendarProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<Event[]>([])
  const [instances, setInstances] = useState<EventInstance[]>([])
  const [reservoirItems, setReservoirItems] = useState<ReservoirItem[]>([])
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month')
  const [isLoading, setIsLoading] = useState(true)

  // Load initial data and setup auth listener
  useEffect(() => {
    const initializeData = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        console.log('No user logged in')
        setIsLoading(false)
        return
      }
      await loadData()
    }

    initializeData()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      loadData()
    })

    return () => {
      subscription?.unsubscribe()
    }
  }, [])

  const loadData = async () => {
    try {
      setIsLoading(true)
      const { data: eventsData } = await supabase.from('events').select('*')
      const { data: instancesData } = await supabase.from('event_instances').select('*')
      const { data: reservoirData } = await supabase.from('reservoir_items').select('*')

      setEvents(eventsData || [])
      setInstances(instancesData || [])
      setReservoirItems(reservoirData || [])
    } finally {
      setIsLoading(false)
    }
  }

  const createEvent = useCallback(
    async (eventData: Database['public']['Tables']['events']['Insert']) => {
      const { data: userData } = await supabase.auth.getUser()
      if (!userData.user) return null

      const insertData = {
        ...eventData,
        user_id: userData.user.id,
      }

      const { data, error } = await supabase
        .from('events')
        .insert([insertData])
        .select()
        .single()

      if (error) {
        console.error('Error creating event:', error)
        return null
      }

      // Generate instances for the next 3 months
      const today = new Date()
      const threeMonthsLater = new Date(today.getFullYear(), today.getMonth() + 3, today.getDate())

      const instanceDates = generateRecurrenceInstances(
        today,
        eventData.recurrence_type as any,
        eventData.recurrence_end_date ? new Date(eventData.recurrence_end_date) : null,
        today,
        threeMonthsLater
      )

      // Insert instances
      const instanceInserts = instanceDates.map((date) => ({
        event_id: data.id,
        user_id: userData.user.id,
        scheduled_date: formatDateForDB(date),
        scheduled_time: '09:00',
        status: 'active' as const,
      }))

      await supabase.from('event_instances').insert(instanceInserts)

      setEvents([...events, data])
      return data
    },
    [events]
  )

  const updateEvent = useCallback(
    async (id: string, updates: Database['public']['Tables']['events']['Update']) => {
      const { error } = await supabase.from('events').update(updates).eq('id', id)

      if (error) {
        console.error('Error updating event:', error)
        return
      }

      setEvents(events.map((e) => (e.id === id ? { ...e, ...updates } : e)))
    },
    [events]
  )

  const deleteEvent = useCallback(
    async (id: string) => {
      const { error } = await supabase.from('events').delete().eq('id', id)

      if (error) {
        console.error('Error deleting event:', error)
        return
      }

      setEvents(events.filter((e) => e.id !== id))
    },
    [events]
  )

  const getInstancesForDateRange = useCallback(
    (start: Date, end: Date) => {
      const startStr = formatDateForDB(start)
      const endStr = formatDateForDB(end)
      return instances.filter((i) => i.scheduled_date >= startStr && i.scheduled_date <= endStr)
    },
    [instances]
  )

  const stashInstance = useCallback(
    async (instanceId: string, notes?: string) => {
      const instance = instances.find((i) => i.id === instanceId)
      if (!instance) return

      // Update instance status
      await supabase
        .from('event_instances')
        .update({ status: 'stashed' })
        .eq('id', instanceId)

      // Create reservoir item
      const { error } = await supabase.from('reservoir_items').insert([
        {
          event_instance_id: instanceId,
          user_id: instance.user_id,
          original_date: instance.scheduled_date,
          notes,
        },
      ])

      if (!error) {
        setInstances(instances.map((i) => (i.id === instanceId ? { ...i, status: 'stashed' } : i)))
        await loadData()
      }
    },
    [instances]
  )

  const unstashItem = useCallback(
    async (reservoirId: string, newDate: Date, newTime: string) => {
      const reservoirItem = reservoirItems.find((r) => r.id === reservoirId)
      if (!reservoirItem) return

      try {
        // Update instance with new date and time
        const { error: updateError } = await supabase
          .from('event_instances')
          .update({
            scheduled_date: formatDateForDB(newDate),
            scheduled_time: newTime,
            status: 'active',
          })
          .eq('id', reservoirItem.event_instance_id)

        if (updateError) {
          console.error('Error updating instance:', updateError)
          return
        }

        // Delete reservoir item
        const { error: deleteError } = await supabase
          .from('reservoir_items')
          .delete()
          .eq('id', reservoirId)

        if (deleteError) {
          console.error('Error deleting reservoir item:', deleteError)
          return
        }

        await loadData()
      } catch (error) {
        console.error('Error unstashing item:', error)
      }
    },
    [reservoirItems]
  )

  const completeInstance = useCallback(
    async (instanceId: string) => {
      await supabase
        .from('event_instances')
        .update({ status: 'completed' })
        .eq('id', instanceId)

      setInstances(instances.map((i) => (i.id === instanceId ? { ...i, status: 'completed' } : i)))
    },
    [instances]
  )

  return (
    <CalendarContext.Provider
      value={{
        events,
        createEvent,
        updateEvent,
        deleteEvent,
        instances,
        getInstancesForDateRange,
        reservoirItems,
        stashInstance,
        unstashItem,
        completeInstance,
        selectedDate,
        setSelectedDate,
        viewMode,
        setViewMode,
        isLoading,
      }}
    >
      {children}
    </CalendarContext.Provider>
  )
}

export function useCalendar() {
  const context = useContext(CalendarContext)
  if (!context) {
    throw new Error('useCalendar must be used within CalendarProvider')
  }
  return context
}

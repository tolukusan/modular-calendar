import { addDays, addWeeks, addMonths, addYears, isAfter, format, parse } from 'date-fns'

export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly'

/**
 * Generates instances of a recurring event for a given date range
 */
export function generateRecurrenceInstances(
  startDate: Date,
  recurrenceType: RecurrenceType,
  recurrenceEndDate: Date | null,
  rangeStart: Date,
  rangeEnd: Date
): Date[] {
  if (recurrenceType === 'none') {
    return [startDate]
  }

  const instances: Date[] = []
  let currentDate = new Date(startDate)
  const endDate = recurrenceEndDate || addYears(rangeEnd, 1)

  while (currentDate <= endDate && currentDate <= rangeEnd) {
    if (currentDate >= rangeStart) {
      instances.push(new Date(currentDate))
    }

    // Increment based on recurrence type
    switch (recurrenceType) {
      case 'daily':
        currentDate = addDays(currentDate, 1)
        break
      case 'weekly':
        currentDate = addWeeks(currentDate, 1)
        break
      case 'monthly':
        currentDate = addMonths(currentDate, 1)
        break
      case 'yearly':
        currentDate = addYears(currentDate, 1)
        break
    }
  }

  return instances
}

/**
 * Formats a date to YYYY-MM-DD
 */
export function formatDateForDB(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

/**
 * Formats a time to HH:mm
 */
export function formatTimeForDB(date: Date): string {
  return format(date, 'HH:mm')
}

/**
 * Parses YYYY-MM-DD string to Date
 */
export function parseDateFromDB(dateStr: string): Date {
  return parse(dateStr, 'yyyy-MM-dd', new Date())
}

/**
 * Parses HH:mm string to Date (time only, date is today)
 */
export function parseTimeFromDB(timeStr: string): Date {
  return parse(timeStr, 'HH:mm', new Date())
}

/**
 * Creates a datetime from date and time components
 */
export function createDateTime(dateStr: string, timeStr: string): Date {
  const date = parseDateFromDB(dateStr)
  const time = parseTimeFromDB(timeStr)
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    time.getHours(),
    time.getMinutes()
  )
}

/**
 * Get start and end of month for date
 */
export function getMonthRange(date: Date) {
  const year = date.getFullYear()
  const month = date.getMonth()
  return {
    start: new Date(year, month, 1),
    end: new Date(year, month + 1, 0, 23, 59, 59),
  }
}

/**
 * Get start and end of week for date (Sunday to Saturday)
 */
export function getWeekRange(date: Date) {
  const day = date.getDay()
  const diff = date.getDate() - day
  const start = new Date(date.setDate(diff))
  const end = new Date(start)
  end.setDate(end.getDate() + 6)
  return { start, end }
}

// Config de horario de atención (debe reflejar `availability_rules` en la BD).
// day: 0 = domingo ... 6 = sábado
// null = día cerrado (no se puede agendar ese día).
export const WORKING_DAYS: Record<number, boolean> = {
  0: false, // domingo cerrado
  1: true,
  2: true,
  3: true,
  4: true,
  5: true,
  6: true,
}

// Únicos horarios disponibles para agendar cada día: 11:00 am, 2:00 pm y 4:00 pm.
export const FIXED_SLOT_TIMES = ['11:00', '14:00', '16:00']

export const SLOT_DURATION_MINUTES = 60
export const BOOKING_WINDOW_DAYS = 30 // cuántos días a futuro se pueden agendar

export interface TimeSlot {
  startAt: Date
  endAt: Date
  isPast: boolean
}

function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/** Genera los slots teóricos de un día: solo los horarios fijos definidos en FIXED_SLOT_TIMES. */
export function generateDaySlots(date: Date): TimeSlot[] {
  const dow = date.getDay()
  if (!WORKING_DAYS[dow]) return []

  const now = new Date()
  const slots: TimeSlot[] = []

  for (const time of FIXED_SLOT_TIMES) {
    const startAt = new Date(date)
    startAt.setHours(0, 0, 0, 0)
    startAt.setMinutes(toMinutes(time))
    const endAt = new Date(startAt)
    endAt.setMinutes(startAt.getMinutes() + SLOT_DURATION_MINUTES)

    slots.push({ startAt, endAt, isPast: startAt < now })
  }

  return slots
}

/** Filtra los slots teóricos removiendo los que se cruzan con horarios ocupados. */
export function filterBusySlots(
  slots: TimeSlot[],
  busyRanges: { start_at: string; end_at: string }[]
): TimeSlot[] {
  return slots.filter((slot) => {
    return !busyRanges.some((busy) => {
      const busyStart = new Date(busy.start_at)
      const busyEnd = new Date(busy.end_at)
      return slot.startAt < busyEnd && slot.endAt > busyStart
    })
  })
}

export function isDayBookable(date: Date): boolean {
  const dow = date.getDay()
  if (!WORKING_DAYS[dow]) return false

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const max = new Date(today)
  max.setDate(max.getDate() + BOOKING_WINDOW_DAYS)

  return date >= today && date <= max
}

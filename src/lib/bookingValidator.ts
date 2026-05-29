import { Appointment } from '../types';

export interface BookingValidationResult {
  hasConflict: boolean;
  status: 'free' | 'limited' | 'blocked' | 'user_duplicate';
  message: string;
}

/**
 * Validates a booking slot selection against existing appointments to prevent conflicts.
 * Checks for general capacity limit (2 schedules per slot) and duplicate user reservations.
 */
export function validateBookingSlot(
  date: string,
  time: string,
  userId: string | null | undefined,
  appointments: Appointment[],
  maxCapacity: number = 2
): BookingValidationResult {
  if (!date || !time) {
    return {
      hasConflict: false,
      status: 'free',
      message: ''
    };
  }

  // Filter active (non-cancelled) appointments for the targeted date and time
  const activeSchedules = appointments.filter(
    (a) => a.date === date && a.time === time && a.status !== 'cancelled'
  );

  // 1. Check if user already booked this exact slot to prevent duplicates
  if (userId && !userId.startsWith('guest_')) {
    const userHasDup = activeSchedules.some((a) => a.userId === userId);
    if (userHasDup) {
      return {
        hasConflict: true,
        status: 'user_duplicate',
        message: 'Você já possui um agendamento confirmado neste mesmo dia e horário. Venha conferir na sua Área VIP!'
      };
    }
  }

  // 2. Check total slot occupancy limits
  if (activeSchedules.length >= maxCapacity) {
    return {
      hasConflict: true,
      status: 'blocked',
      message: `Este horário já está totalmente preenchido para este dia (limite máximo de ${maxCapacity} atendimentos simultâneos alcançado).`
    };
  }

  if (activeSchedules.length === maxCapacity - 1) {
    return {
      hasConflict: false,
      status: 'limited',
      message: 'Apenas mais 1 vaga disponível! Garanta seu agendamento antes que a agenda feche totalmente.'
    };
  }

  return {
    hasConflict: false,
    status: 'free',
    message: 'Horário totalmente disponível! Ficaremos felizes em lhe atender no Studio Larissa.'
  };
}

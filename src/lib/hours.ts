import { CAFE_INFO } from '../data/cafe';
import { type TimeOfDay } from '../data/menu';

export interface LiveOpenStatus {
  isOpen: boolean;
  label: string;
  detail: string;
}

export interface TimeAwareState {
  isOpen: boolean;
  dayPart: TimeOfDay | 'closed';
  menuWindow: TimeOfDay;
  greeting: string;
  badgeText: string;
}

export function getLiveOpenStatus(now = new Date()): LiveOpenStatus {
  const state = getTimeAwareState(now);
  return {
    isOpen: state.isOpen,
    label: state.isOpen ? 'Open now' : 'Closed now',
    detail: state.isOpen ? 'closes at 11:00 PM' : 'We open at 8:00 AM',
  };
}

/**
 * Computes Asia/Kolkata (IST) day part and live opening status:
 * - Morning: 8:00–11:59
 * - Afternoon: 12:00–16:59
 * - Evening: 17:00–23:00
 * - Closed: 23:01–07:59 ("We open at 8:00 AM")
 */
export function getTimeAwareState(now = new Date()): TimeAwareState {
  const formatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const hour = Number.parseInt(
    parts.find((p) => p.type === 'hour')?.value ?? '0',
    10
  ) % 24;
  const minute = Number.parseInt(
    parts.find((p) => p.type === 'minute')?.value ?? '0',
    10
  );

  const totalMinutes = hour * 60 + minute;
  const openMinutes = CAFE_INFO.openHour * 60 + CAFE_INFO.openMinute;
  const closeMinutes = CAFE_INFO.closeHour * 60 + CAFE_INFO.closeMinute;

  const isOpen = totalMinutes >= openMinutes && totalMinutes < closeMinutes;

  if (!isOpen) {
    return {
      isOpen: false,
      dayPart: 'closed',
      menuWindow: 'morning',
      greeting: 'We open at 8:00 AM',
      badgeText: 'Opens at 8:00 AM',
    };
  }

  if (hour < 12) {
    return {
      isOpen: true,
      dayPart: 'morning',
      menuWindow: 'morning',
      greeting: 'Good morning',
      badgeText: 'Open now · closes at 11:00 PM',
    };
  }

  if (hour < 17) {
    return {
      isOpen: true,
      dayPart: 'afternoon',
      menuWindow: 'afternoon',
      greeting: 'Good afternoon',
      badgeText: 'Open now · closes at 11:00 PM',
    };
  }

  return {
    isOpen: true,
    dayPart: 'evening',
    menuWindow: 'evening',
    greeting: 'Evening Glimmer',
    badgeText: 'Open now · closes at 11:00 PM',
  };
}

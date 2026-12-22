import { CAFE_INFO } from '../data/cafe';

export interface LiveOpenStatus {
  isOpen: boolean;
  label: string;
  detail: string;
}

/**
 * Computes live Open/Closed status in Asia/Kolkata (IST) against 8:00 AM – 11:00 PM.
 */
export function getLiveOpenStatus(now = new Date()): LiveOpenStatus {
  const formatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const hourPart = parts.find((p) => p.type === 'hour')?.value ?? '0';
  const minutePart = parts.find((p) => p.type === 'minute')?.value ?? '0';

  const currentMinutes =
    (Number.parseInt(hourPart, 10) % 24) * 60 + Number.parseInt(minutePart, 10);
  const openMinutes = CAFE_INFO.openHour * 60 + CAFE_INFO.openMinute;
  const closeMinutes = CAFE_INFO.closeHour * 60 + CAFE_INFO.closeMinute;

  const isOpen = currentMinutes >= openMinutes && currentMinutes < closeMinutes;

  return isOpen
    ? {
        isOpen: true,
        label: 'Open now',
        detail: 'Closes at 11:00 PM IST',
      }
    : {
        isOpen: false,
        label: 'Closed now',
        detail: 'Opens at 8:00 AM IST',
      };
}

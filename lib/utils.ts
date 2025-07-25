import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}


export interface FormatTimestampOptions {
  locale?: string;
  options?: Intl.DateTimeFormatOptions;
}

export function formatTimestamp(timestamp: string | number | Date | null | undefined, opts?: FormatTimestampOptions): string {
  if (!timestamp) return '';

  try {
    const date = new Date(timestamp);
    return date
      .toLocaleString(opts?.locale ?? 'en-US', opts?.options ?? {
        month: 'short',  // Jul
        day: 'numeric',  // 7
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
      .replace(',', '');
  } catch (error) {
    console.error('Invalid date:', timestamp);
    return '';
  }
}

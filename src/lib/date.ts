import { format } from "date-fns";

// Required header format: SATURDAY, 28 MAR
export function formatHeaderDate(d: Date): string {
  return format(d, "EEEE, dd MMM").toUpperCase();
}


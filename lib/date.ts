// utils/date.ts
import { parse, format, isValid } from "date-fns";

export const formatDate = (dateString: string) => {
  if (!dateString) return "N/A";

  // Try DD-MM-YYYY HH:mm:ss
  let d = parse(dateString, "dd-MM-yyyy HH:mm:ss", new Date());
  if (isValid(d)) return format(d, "MMM d, yyyy");

  // Try YYYY-MM-DD HH:mm:ss
  d = parse(dateString, "yyyy-MM-dd HH:mm:ss", new Date());
  if (isValid(d)) return format(d, "MMM d, yyyy");

  return "Invalid Date";
};

export const formatTime = (dateString: string) => {
  if (!dateString) return "N/A";

  let d = parse(dateString, "dd-MM-yyyy HH:mm:ss", new Date());
  if (!isValid(d)) {
    d = parse(dateString, "yyyy-MM-dd HH:mm:ss", new Date());
  }
  if (isValid(d)) return format(d, "hh:mm a");

  return "Invalid Time";
};

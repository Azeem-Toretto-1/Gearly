import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind CSS class names with conditional class support.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function isColorLight(hslColor: string): boolean {
  const lightness = parseInt(hslColor.split(' ')[2].replace('%', ''));
  return lightness > 60;
}

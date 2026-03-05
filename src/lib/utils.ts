import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function scoreColor(score: number): string {
  if (score >= 96) return "text-purple-700"
  if (score >= 90) return "text-emerald-700"
  if (score >= 85) return "text-blue-700"
  if (score >= 80) return "text-yellow-700"
  return "text-gray-600"
}

export function scoreBg(score: number): string {
  if (score >= 96) return "bg-purple-100 text-purple-800 border-purple-200"
  if (score >= 90) return "bg-emerald-100 text-emerald-800 border-emerald-200"
  if (score >= 85) return "bg-blue-100 text-blue-800 border-blue-200"
  if (score >= 80) return "bg-yellow-100 text-yellow-800 border-yellow-200"
  return "bg-gray-100 text-gray-700 border-gray-200"
}

export function scoreLabel(score: number): string {
  if (score >= 98) return "Classic"
  if (score >= 96) return "Extraordinary"
  if (score >= 94) return "Superb"
  if (score >= 90) return "Outstanding"
  if (score >= 87) return "Very Good+"
  if (score >= 85) return "Very Good"
  if (score >= 80) return "Good"
  return "Average"
}

export function drinkWindowStatus(drinkFrom?: number | null, drinkUntil?: number | null) {
  const year = new Date().getFullYear()
  if (!drinkFrom && !drinkUntil) return { label: "Unknown", color: "text-gray-500", bg: "bg-gray-100" }
  if (drinkUntil && year > drinkUntil) return { label: "Past Peak", color: "text-red-600", bg: "bg-red-100" }
  if (drinkFrom && year < drinkFrom) return { label: "Hold", color: "text-blue-600", bg: "bg-blue-100" }
  return { label: "Drink Now", color: "text-emerald-600", bg: "bg-emerald-100" }
}

export function formatCurrency(amount?: number | null): string {
  if (!amount) return "—"
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount)
}

export const WINE_TYPES = ["RED", "WHITE", "ROSE", "SPARKLING", "DESSERT", "FORTIFIED"] as const
export type WineType = (typeof WINE_TYPES)[number]

export const WINE_TYPE_LABELS: Record<WineType, string> = {
  RED: "Red",
  WHITE: "White",
  ROSE: "Rosé",
  SPARKLING: "Sparkling",
  DESSERT: "Dessert",
  FORTIFIED: "Fortified",
}

export const BOTTLE_SIZES = [
  "375ml (Half)",
  "750ml",
  "1.5L (Magnum)",
  "3L (Double Magnum)",
  "6L (Imperial)",
]

export const CRITIC_SOURCES = [
  "Wine Spectator",
  "Robert Parker / Wine Advocate",
  "James Suckling",
  "Jeb Dunnuck",
  "Antonio Galloni / Vinous",
  "Wine & Spirits",
  "Decanter",
  "CellarTracker Community",
]

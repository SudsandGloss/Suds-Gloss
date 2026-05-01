import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

export function formatTime(time: string) {
  const [hours, minutes] = time.split(":");
  const h = parseInt(hours);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${minutes} ${ampm}`;
}

const HOURLY_RATE = 35;

export function calculateServiceHours(
  vehicleType: "CAR" | "SUV" | "TRUCK",
  serviceType: "INTERIOR" | "EXTERIOR" | "FULL_DETAIL"
): { min: number; max: number } {
  const baseSUVTruckExtra = vehicleType === "CAR" ? 0 : 1;

  if (serviceType === "INTERIOR" || serviceType === "EXTERIOR") {
    return { min: 2 + baseSUVTruckExtra, max: 3 + baseSUVTruckExtra };
  }
  return { min: 3 + baseSUVTruckExtra, max: 5 + baseSUVTruckExtra };
}

export function calculateBookingEstimate(
  vehicles: Array<{ type: "CAR" | "SUV" | "TRUCK"; service: "INTERIOR" | "EXTERIOR" | "FULL_DETAIL" }>
): { minHours: number; maxHours: number; minPrice: number; maxPrice: number; estimatedHours: number; estimatedPrice: number } {
  let minHours = 0;
  let maxHours = 0;

  for (const v of vehicles) {
    const { min, max } = calculateServiceHours(v.type, v.service);
    minHours += min;
    maxHours += max;
  }

  const estimatedHours = (minHours + maxHours) / 2;
  return {
    minHours,
    maxHours,
    minPrice: minHours * HOURLY_RATE,
    maxPrice: maxHours * HOURLY_RATE,
    estimatedHours,
    estimatedPrice: estimatedHours * HOURLY_RATE,
  };
}

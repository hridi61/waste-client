import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const getDashboardPath = (role?: string) =>
  role === "admin"
    ? "/admin/dashboard"
    : role === "operator"
    ? "/operator/dashboard"
    : "/dashboard";
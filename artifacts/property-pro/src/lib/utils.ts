import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatLakhs(lakhs: number): string {
  if (lakhs === 0) return '₹0';
  if (lakhs >= 100) {
    const crores = lakhs / 100;
    return `₹${crores.toFixed(crores % 1 === 0 ? 0 : 2)} Cr`;
  }
  return `₹${lakhs.toLocaleString('en-IN', { maximumFractionDigits: 2 })}L`;
}

export function formatMoneyRupees(rupees: number): string {
  if (rupees === 0) return '₹0';
  if (rupees >= 100000) {
    const lakhs = rupees / 100000;
    return `₹${lakhs.toFixed(lakhs % 1 === 0 ? 0 : 2)}L`;
  }
  return `₹${rupees.toLocaleString('en-IN')}`;
}
